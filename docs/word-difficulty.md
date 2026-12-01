# Word pack difficulty

All 63 catalogs in Alias, Hat, and Spy have offline difficulty estimates.
The November 30, 2026 snapshot covers 2,337 distinct normalized entries: 1,003
matched published gameplay ratings and 1,334 use a pretrained RuBERT estimate.
The original vocabulary and Spy groups are preserved; the separately added
`insane` pack contributes 100 new words to each game, and `slang` adds 87.

## Sources and method

1. Enumerate every catalog, including disabled and sensitive packs. Normalize
   Unicode, surrounding/repeated whitespace, case, and `е`/`ё` for matching.
   Do not remove qualifiers, translate brands, stem words, or match substrings.
2. Match our existing words against the public
   [Sombrero dictionary](https://the-hat.appspot.com/api/v2/dictionary/ru).
   Skip retired words and entries with no recorded use.
3. Read the **E rating** and uncertainty from each matched word's
   [statistics page](https://the-hat.appspot.com/statistics/word_statistics).
   The dictionary's `diff` field is a percentile bucket, not E; combining it
   directly with a model prediction would mix two different scales.
4. For unmatched words, run
   [nzinov/thehat-word-difficulty](https://huggingface.co/nzinov/thehat-word-difficulty),
   pinned to revision `9d82fc729f1aff64475e12c4921d0e577868d05e`.
   This is an existing RuBERT regressor using word embeddings and corpus
   frequency. We did not train or fine-tune it. The weights are verified by
   SHA-256 and loaded with `weights_only=True`.
5. Average the word scores within each pack, counting normalized duplicates
   once. Store the result to one decimal place. These are comparison scores,
   not percentages, predicted seconds, or probabilities.

Sombrero derives ratings from the order of explanation times within each
game. This reduces the influence of different teams' absolute speed. Its
[anonymized game dataset](https://huggingface.co/datasets/nzinov/the-hat-games)
documents the underlying gameplay source. We use published word ratings;
we do not replay that raw dataset or train a model from it.

The inference code follows the upstream architecture and preprocessing.
Local BERT config replaces the redundant base-weight download; all trained
weights are loaded strictly from the pinned checkpoint. Token IDs matched
the upstream tokenizer for all 2,150 entries; checked predictions matched
the reference implementation within 0.0001 E in the initial audit. The same
pipeline scored the 100 insane words and later 87 slang entries; no entry in
these batches was truncated.

## Labels and limitations

The following fixed **product labels** apply to the rounded pack mean. These
cutoffs are our display convention, not labels supplied by the dataset:

| Pack mean E | Badge |
| --- | --- |
| Below 48 | Лёгкая |
| 48 through 50, inclusive | Средняя |
| Above 50 and below 60 | Сложная |
| 60 or more | Безумие |

An optional `editorialLevel` (1–4) overrides only the visible badge and its
sorting group. The audited `score`, word-level evidence, and counts remain
unchanged. Decisions and rationales live in `scripts/word-difficulty/editorial.json`;
the aggregate generator retains them, and catalog validation checks them.

Sorting uses the displayed level first and the audit score within each level,
so packs sharing a badge still have a meaningful order. Ties preserve catalog
order. Unrated future packs appear last in either
direction. The compact icon control offers “Сначала сложнее” and “Сначала
легче”. Sorting is local to the mounted selector and never changes selections
or theme files. Badge bars use green, yellow, and red for the first three
levels. “Безумие” uses a red Lucide `Skull` instead of bars.

The internal `provisional` flag is set when more than half the words are model
estimates, or more than a quarter are outside common-noun scope. Neither this
flag nor a qualification symbol is displayed in the game interface.
The latter is a conservative heuristic: phrases/non-Cyrillic entries and packs
of people, characters, brands, Minecraft items, or countries. It is not a
statistical confidence interval or a claim of model validation for those topics.

The model was trained on Russian nouns. Names, brands and phrases may have
misleading predictions; identical spellings may also refer to different senses.
Familiarity with a topic can dominate actual gameplay. Even the plain badge is
an estimate, and nearby scores should not be read as precise differences.

Scores concern **explaining words**. They are relevant to Alias and the first
Hat stage, but are not calibrated for gestures, the one-word stage, or Spy's
deduction/alternative-word mechanics. Badges describe the words themselves;
no win probability is implied.

## Findings from the current audit

The approved **На сленге** pack has 87 entries with a model-only mean of 55.2 E
(the score-derived label would be hard). Its owner-approved editorial label is
easy. This is a product decision for a slang-familiar audience, not a revised
model prediction or an empirical gameplay finding. All 87 model outputs are
retained; 83 entries lack a corpus-frequency feature. Published matches for
`аура` and `база` do not distinguish their slang meanings from ordinary noun
senses, so these homographs are explicitly excluded from ratings-first matching
in `editorial.json`. The extra run is recorded in `data/slang-audit.json`.

| Pack | Alias / Hat mean E | Spy mean E |
| --- | ---: | ---: |
| На каждый день | 47.6 | 46.8 |
| Есть над чем подумать | 50.8 | 50.8 |
| Объясни посложнее | 53.4 | 53.0 |
| Зубодробительный | 60.3 | 60.3 |

The intended order is supported, but the packs overlap. The everyday pack is
easy, think-a-little has an owner-approved medium editorial label, explain-harder
is hard, and insane has its own top label. The intermediate pack's 50.8 score
is retained; its display decision is recorded in `editorial.json` for all three
games. These labels do not change the underlying scores. For example, the published rating for
`синоним` is 42.5 while the model predicts about 57.6; the published rating
takes priority. `шпингалет`, in the everyday pack, has a published rating of
59.7. These existing packs keep their vocabulary.

The separate `insane` pack was selected from an original 256-word candidate
collection. After an editorial spelling and meaning review, the 100 highest
scores among the retained candidates were selected. Every selected word scores
above 58 E; the pack mean is 60.3. Ten words have published ratings and 90 use
the pinned model. Its 12 semantic groups remain available in Spy's alternative
mode; all groups contain between three and fourteen words. This is an editorial
challenge pack ranked by the audit, not a new held-out model evaluation.

The upstream model card reports held-out MAE 3.31 E. Our overlap diagnostic
on the initial 993 matched words gives MAE about 1.85 E, but these words can be part of
the upstream training set. **This is not an independent evaluation** and must
not be advertised as new test accuracy.

## Evidence and reproduction

`scripts/word-difficulty/data/` contains the per-word scoring snapshot and
source/model identifiers. Its small JSON chunks stay below the repository's
300-line limit. These audit files are not shipped in the web build. Each game
owns its aggregate metadata in its manifest; no runtime model or network
dictionary dependency is added.

Rebuild aggregate metadata and local CSV reports from the checked-in evidence:

```bash
python3 scripts/word-difficulty/report.py --write-manifests
npm run validate:themes
```

To repeat source collection and local model inference, use Python 3.12:

```bash
python3.12 -m venv output/word-difficulty/venv
output/word-difficulty/venv/bin/pip install -r scripts/word-difficulty/requirements.txt
output/word-difficulty/venv/bin/python scripts/word-difficulty/prepare.py
output/word-difficulty/venv/bin/python scripts/word-difficulty/fetch_ratings.py
output/word-difficulty/venv/bin/python scripts/word-difficulty/predict.py
output/word-difficulty/venv/bin/python scripts/word-difficulty/report.py --publish-evidence --write-manifests
npm run check
```

The approximately 712 MB checkpoint, cached source pages, and Python environment
stay under ignored `output/word-difficulty/`. Source collection uses four
workers and reuses cached pages. To refresh a snapshot deliberately, archive
that output directory's `source/` first; published ratings can change.

Reports: `output/word-difficulty/pack-report.csv`, `word-scores.csv`, and
`pack-report.json`. Source/provenance notes remain outside the game interface.
Pack reports include both the displayed `level` and the score-derived
`scoreLevel`, so an editorial label never masquerades as a model result.

`npm run validate:themes` checks every supplied aggregate against the evidence,
counts, and SHA-256 of its actual theme file. After editing vocabulary, refresh
the audit or remove the optional stale `difficulty` field. A new unrated pack
is valid and receives “Пока без оценки”. Never invent missing word scores.
