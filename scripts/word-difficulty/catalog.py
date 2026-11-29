"""Read owned game catalogs without changing their vocabulary."""

import hashlib
import json
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "output/word-difficulty"
MODEL_REVISION = "9d82fc729f1aff64475e12c4921d0e577868d05e"
MODEL_SHA256 = "fc3b038cecf911749fdaa23c068968b0e28f0f3d1693cc07123ce2544e33e380"


def normalize(word):
    return " ".join(unicodedata.normalize("NFC", word).lower().split()).replace("ё", "е")


def read_catalogs():
    packs = []
    for game in ("alias", "hat", "spy"):
        directory = ROOT / "public/games" / game / "themes"
        manifest = json.loads((directory / "manifest.json").read_text())
        for entry in manifest["themes"]:
            raw = (directory / entry["file"]).read_bytes()
            theme = json.loads(raw)
            words = theme.get("words")
            if words is None:
                words = [word for group in theme["groups"] for word in group["items"]]
            packs.append({
                "game": game, "id": theme["id"], "name": theme["name"],
                "words": words, "sha256": hashlib.sha256(raw).hexdigest(),
            })
    return packs


def vocabulary(packs):
    words = {}
    for pack in packs:
        for word in pack["words"]:
            words.setdefault(normalize(word), word)
    return dict(sorted(words.items()))


def save_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
