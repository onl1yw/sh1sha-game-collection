"""Cache public Sombrero ratings for exact matches in our own vocabulary.

The dictionary's `diff` is a percentile bucket, NOT the E rating predicted by
RuBERT. Read E from each word's statistics page; never mix the two scales.
"""

import concurrent.futures
import gzip
import hashlib
import html
import json
import re
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone

from catalog import OUTPUT, normalize, read_catalogs, save_json, vocabulary

ORIGIN = "https://the-hat.appspot.com"
SOURCE = OUTPUT / "source"


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "WordPackDifficultyAudit/1.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                raw = response.read()
            return gzip.decompress(raw) if raw[:2] == b"\x1f\x8b" else raw
        except Exception:
            if attempt == 2:
                raise
            time.sleep(1 + attempt)


def read_rating(entry):
    word = entry["word"]
    key = hashlib.sha256(word.encode()).hexdigest()
    path = SOURCE / "word-pages" / (key + ".html")
    url = ORIGIN + "/statistics/word_statistics?" + urllib.parse.urlencode({"word": word})
    if not path.exists():
        path.write_bytes(download(url))
    source = path.read_text()
    values = re.findall(r'<span class="figure__value">([\d.]+)</span>', source)
    uncertainty = re.search(r'сложность, ± ([\d.]+)', source)
    heading = re.search(r'<h1[^>]*>(.*?)</h1>', source, re.S)
    if len(values) < 2 or not uncertainty or not heading:
        raise ValueError(f"Cannot parse published rating for {word}: {url}")
    if normalize(html.unescape(heading[1]).strip()) != normalize(word):
        raise ValueError(f"Mismatched statistics page for {word}")
    return {
        "word": word, "score": float(values[0]), "uncertainty": float(uncertainty[1]),
        "attempts": int(values[1]), "bucket": entry["diff"], "url": url,
        "pageSha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    }


def main():
    SOURCE.mkdir(parents=True, exist_ok=True)
    (SOURCE / "word-pages").mkdir(exist_ok=True)
    dictionary_path = SOURCE / "dictionary.json"
    if not dictionary_path.exists():
        dictionary_path.write_bytes(download(ORIGIN + "/api/v2/dictionary/ru"))
    dictionary = json.loads(dictionary_path.read_text())
    index = {}
    for entry in dictionary:
        if entry["tags"] == "-deleted" or entry["used"] <= 0:
            continue
        index.setdefault(normalize(entry["word"]), []).append(entry)
    words = vocabulary(read_catalogs())
    matches = {}
    for key, word in words.items():
        options = index.get(key, [])
        exact = [entry for entry in options if entry["word"] == word.lower()]
        if exact or len(options) == 1:
            matches[key] = (exact or options)[0]
        elif options:
            raise ValueError(f"Ambiguous normalized dictionary match: {word}")
    print(f"{len(words)} distinct terms: {len(matches)} dictionary matches, "
          f"{len(words) - len(matches)} need model estimates", flush=True)
    results = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        pending = {pool.submit(read_rating, value): key for key, value in matches.items()}
        for future in concurrent.futures.as_completed(pending):
            key = pending[future]
            results[key] = future.result()
            if len(results) % 100 == 0:
                print(f"Fetched {len(results)}/{len(matches)} ratings", flush=True)
    save_json(OUTPUT / "ratings.json", {
        "retrievedAt": datetime.now(timezone.utc).isoformat(),
        "dictionaryUrl": ORIGIN + "/api/v2/dictionary/ru",
        "dictionarySha256": hashlib.sha256(dictionary_path.read_bytes()).hexdigest(),
        "ratings": dict(sorted(results.items())),
    })
    print("Saved ratings.json", flush=True)


if __name__ == "__main__":
    main()
