"""Run the pinned, pretrained RuBERT regressor locally; do not retrain it.

Architecture and preprocessing follow nzinov/thehat-word-difficulty (MIT).
Instantiate BERT from local config because every trained weight is already in
the checkpoint. This avoids downloading the unused base-model weights again.
"""

import hashlib
import json

import numpy as np
import torch
from transformers import BertConfig, BertModel, BertTokenizerFast

from catalog import MODEL_REVISION, MODEL_SHA256, OUTPUT, read_catalogs, save_json, vocabulary


class DifficultyRegressor(torch.nn.Module):
    def __init__(self, config):
        super().__init__()
        self.bert = BertModel(config)
        self.head = torch.nn.Sequential(
            torch.nn.Linear(config.hidden_size + 2, 128),
            torch.nn.GELU(), torch.nn.Dropout(0.1), torch.nn.Linear(128, 1),
        )

    def forward(self, ids, mask, extra):
        hidden = self.bert(input_ids=ids, attention_mask=mask).last_hidden_state
        expanded = mask.unsqueeze(-1).float()
        pooled = (hidden * expanded).sum(1) / expanded.sum(1).clamp(min=1)
        return self.head(torch.cat([pooled, extra], dim=-1)).squeeze(-1)


def main():
    directory = OUTPUT / "model"
    checkpoint_path = directory / "model.pt"
    with checkpoint_path.open("rb") as stream:
        checksum = hashlib.file_digest(stream, "sha256").hexdigest()
    if checksum != MODEL_SHA256:
        raise ValueError("Checkpoint does not match the pinned upstream weights")
    checkpoint = torch.load(checkpoint_path, map_location="cpu", weights_only=True)
    print("Checkpoint metadata:", {k: v for k, v in checkpoint.items() if k != "state_dict"}, flush=True)
    model = DifficultyRegressor(BertConfig.from_json_file(str(directory / "config.json")))
    model.load_state_dict(checkpoint["state_dict"], strict=True)
    device = torch.device("mps" if torch.backends.mps.is_available() else "cpu")
    model.to(device).eval()
    tokenizer = BertTokenizerFast.from_pretrained(directory, local_files_only=True)
    frequencies = json.loads((directory / "word_frequency.json").read_text())
    words = vocabulary(read_catalogs())
    keys = list(words)
    predictions = {}
    print(f"Scoring {len(keys)} distinct terms on {device}", flush=True)
    with torch.inference_mode():
        for start in range(0, len(keys), 32):
            batch_keys = keys[start:start + 32]
            batch = [words[key].strip().lower() for key in batch_keys]
            lengths = [len(tokenizer.encode(word)) for word in batch]
            encoded = tokenizer(batch, truncation=True, max_length=16,
                                padding="max_length", return_tensors="pt")
            features = []
            for word in batch:
                frequency = frequencies.get(word)
                log_frequency = ((np.log1p(frequency) - checkpoint["lf_mean"])
                                 / checkpoint["lf_std"]) if frequency is not None else 0.0
                features.append([log_frequency, float(frequency is not None)])
            extra = torch.tensor(features, dtype=torch.float32, device=device)
            raw = model(encoded["input_ids"].to(device),
                        encoded["attention_mask"].to(device), extra)
            scores = raw.cpu().numpy() * checkpoint["std"] + checkpoint["mean"]
            for key, word, length, score in zip(batch_keys, batch, lengths, scores):
                if not np.isfinite(score):
                    raise ValueError(f"Non-finite model prediction: {word}")
                predictions[key] = {
                    "input": word, "score": round(float(score), 5),
                    "tokenCount": length, "truncated": length > 16,
                    "hasFrequency": word in frequencies,
                }
            if start % 256 == 0:
                print(f"Scored {min(start + 32, len(keys))}/{len(keys)}", flush=True)
    save_json(OUTPUT / "predictions.json", {
        "model": "nzinov/thehat-word-difficulty", "revision": MODEL_REVISION,
        "checkpointSha256": checksum, "device": str(device),
        "torch": torch.__version__, "predictions": predictions,
    })
    print("Saved predictions.json", flush=True)


if __name__ == "__main__":
    main()
