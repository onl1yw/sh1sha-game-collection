"""Download the pinned MIT model into ignored local output, never into the app."""

import hashlib
import urllib.request

from catalog import MODEL_REVISION, MODEL_SHA256, OUTPUT

FILES = [
    "README.md", "config.json", "modeling.py", "special_tokens_map.json",
    "tokenizer_config.json", "vocab.txt", "word_frequency.json", "model.pt",
]


def main():
    directory = OUTPUT / "model"
    directory.mkdir(parents=True, exist_ok=True)
    base = f"https://huggingface.co/nzinov/thehat-word-difficulty/resolve/{MODEL_REVISION}/"
    for name in FILES:
        path = directory / name
        if not path.exists():
            partial = path.with_suffix(path.suffix + ".part")
            with urllib.request.urlopen(base + name, timeout=60) as response, partial.open("wb") as file:
                while chunk := response.read(4 * 1024 * 1024):
                    file.write(chunk)
            partial.rename(path)
        if name == "model.pt":
            with path.open("rb") as file:
                if hashlib.file_digest(file, "sha256").hexdigest() != MODEL_SHA256:
                    raise ValueError("Checkpoint checksum mismatch")
        print("Ready:", name, flush=True)


if __name__ == "__main__":
    main()
