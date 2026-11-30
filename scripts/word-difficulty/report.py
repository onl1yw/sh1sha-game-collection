"""Publish auditable per-word evidence and aggregate catalog metadata locally."""

import argparse
import csv
import json
import re
import statistics
from pathlib import Path

from catalog import MODEL_REVISION, OUTPUT, ROOT, normalize, read_catalogs, save_json, vocabulary

DATA = ROOT / "scripts/word-difficulty/data"
ENTITY_PACKS = {"famous-characters", "disney", "minecraft", "phone-apps", "politicians", "countries"}
EDITORIAL = json.loads((ROOT / "scripts/word-difficulty/editorial.json").read_text())


def level(score, editorial_level=None):
    if editorial_level is not None:
        return {1: "Лёгкая", 2: "Средняя", 3: "Сложная", 4: "Безумие"}[editorial_level]
    if score < 48:
        return "Лёгкая"
    if score <= 50:
        return "Средняя"
    return "Сложная" if score < 60 else "Безумие"


def limited(word, pack_id):
    return pack_id in ENTITY_PACKS or not re.fullmatch(r"[а-яё]+(?:-[а-яё]+)?", word.lower())


def publish_evidence():
    ratings = json.loads((OUTPUT / "ratings.json").read_text())
    predictions = json.loads((OUTPUT / "predictions.json").read_text())
    records = []
    excluded_ratings = {normalize(word) for rule in EDITORIAL.values()
                        for word in rule.get("excludedGameplayWords", [])}
    for key, word in vocabulary(read_catalogs()).items():
        measured = None if key in excluded_ratings else ratings["ratings"].get(key)
        predicted = predictions["predictions"][key]
        records.append({
            "key": key, "word": word,
            "score": measured["score"] if measured else predicted["score"],
            "source": "gameplay" if measured else "rubert",
            "modelScore": predicted["score"],
            **({"attempts": measured["attempts"], "uncertainty": measured["uncertainty"],
                "referenceWord": measured["word"]} if measured else {}),
            "truncated": predicted["truncated"],
        })
    DATA.mkdir(parents=True, exist_ok=True)
    for part, start in enumerate(range(0, len(records), 250), 1):
        rows = [json.dumps(record, ensure_ascii=False, separators=(",", ":"))
                for record in records[start:start + 250]]
        (DATA / f"words-{part:02}.json").write_text("[\n" + ",\n".join(rows) + "\n]\n")
    save_json(DATA / "method.json", {
        "id": "sombrero-rubert-v1", "retrievedAt": ratings["retrievedAt"],
        "ratingSource": "https://the-hat.appspot.com/statistics/word_statistics",
        "dictionaryUrl": ratings["dictionaryUrl"],
        "dictionarySha256": ratings["dictionarySha256"],
        "model": predictions["model"], "modelRevision": MODEL_REVISION,
        "checkpointSha256": predictions["checkpointSha256"],
        "aggregation": "arithmetic mean over unique normalized entries",
        "levelBoundaries": [48, 50, 60],
        "levelBoundaryRules": ["score < 48", "48 <= score <= 50", "50 < score < 60", "score >= 60"],
        "provisionalRule": "more than half predicted, or more than a quarter outside common-noun scope",
        "entityPacks": sorted(ENTITY_PACKS),
        "torch": predictions["torch"], "device": predictions["device"],
        "uniqueWords": len(records),
        "ratedWords": sum(record["source"] == "gameplay" for record in records),
        "estimatedWords": sum(record["source"] == "rubert" for record in records),
        "notes": [
            "Editorial display labels and homograph exclusions are recorded in editorial.json; model scores remain unchanged.",
            "Published E ratings and model outputs share a scale; dictionary diff buckets do not.",
            "No model was trained or fine-tuned in this project.",
            "In-sample overlap diagnostics are not a held-out evaluation.",
            "Names, brands and phrases are outside the model's documented Russian-noun scope.",
            "Scores estimate explanation difficulty, not gesture difficulty or Spy win probability.",
        ],
    })


def aggregate(write_manifests):
    records = {}
    for path in sorted(DATA.glob("words-*.json")):
        for record in json.loads(path.read_text()):
            if record["key"] in records:
                raise ValueError("Duplicate evidence key: " + record["key"])
            records[record["key"]] = record
    packs = []
    for pack in read_catalogs():
        keys = list(dict.fromkeys(normalize(word) for word in pack["words"]))
        evidence = [records[key] for key in keys]
        scores = [item["score"] for item in evidence]
        rated = sum(item["source"] == "gameplay" for item in evidence)
        out_of_scope = sum(limited(key, pack["id"]) for key in keys)
        provisional = rated < len(keys) / 2 or out_of_scope > len(keys) / 4
        score = round(statistics.mean(scores), 1)
        editorial_level = EDITORIAL.get(pack["id"], {}).get("level")
        difficulty = {
            "method": "sombrero-rubert-v1", "score": score,
            "ratedWords": rated, "estimatedWords": len(keys) - rated,
            "provisional": provisional, "contentHash": pack["sha256"],
            **({"editorialLevel": editorial_level} if editorial_level is not None else {}),
        }
        packs.append({
            "game": pack["game"], "id": pack["id"], "name": pack["name"],
            "words": len(keys), "score": score, "level": level(score, editorial_level),
            "scoreLevel": level(score),
            "median": round(statistics.median(scores), 1),
            "min": round(min(scores), 1), "max": round(max(scores), 1),
            "ratedWords": rated, "estimatedWords": len(keys) - rated,
            "limitedWords": out_of_scope, "provisional": provisional,
            "difficulty": difficulty,
        })
    OUTPUT.mkdir(parents=True, exist_ok=True)
    save_json(OUTPUT / "pack-report.json", packs)
    fields = [key for key in packs[0] if key != "difficulty"]
    with (OUTPUT / "pack-report.csv").open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(packs)
    with (OUTPUT / "word-scores.csv").open("w", encoding="utf-8-sig", newline="") as file:
        fields = ["word", "score", "source", "modelScore", "attempts", "uncertainty", "referenceWord"]
        writer = csv.DictWriter(file, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(records.values())
    if write_manifests:
        for game in ("alias", "hat", "spy"):
            path = ROOT / "public/games" / game / "themes/manifest.json"
            manifest = json.loads(path.read_text())
            for entry in manifest["themes"]:
                report = next(pack for pack in packs if pack["game"] == game and pack["id"] == entry["id"])
                entry["difficulty"] = report["difficulty"]
            rows = ["    " + json.dumps(entry, ensure_ascii=False) for entry in manifest["themes"]]
            path.write_text('{\n  "schemaVersion": 1,\n  "themes": [\n' + ",\n".join(rows) + "\n  ]\n}\n")
    for pack in packs:
        print(f"{pack['game']:5} {pack['id']:20} {pack['score']:4.1f} "
              f"{pack['ratedWords']:3}/{pack['words']:3} measured "
              f"{pack['level']}{' ≈' if pack['provisional'] else ''}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--publish-evidence", action="store_true")
    parser.add_argument("--write-manifests", action="store_true")
    args = parser.parse_args()
    if args.publish_evidence:
        publish_evidence()
    aggregate(args.write_manifests)
