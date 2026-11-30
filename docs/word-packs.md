# Curated word pack expansion

Nine separately selectable Russian packs are registered in Alias, Hat, and Spy.
Each game owns its JSON files and manifest entries. Catalogs load locally from
the application; there is no online dictionary dependency.

| ID | Player-facing name | Alias | Hat | Spy |
| --- | --- | ---: | ---: | ---: |
| `everyday` | На каждый день | 250 | 250 | 160 |
| `slang` | На сленге | 87 | 87 | 87 |
| `think-a-little` | Есть над чем подумать | 200 | 200 | 200 |
| `explain-harder` | Объясни посложнее | 250 | 250 | 100 |
| `insane` | Зубодробительный | 100 | 100 | 100 |
| `people-activities` | Люди и занятия | 200 | 200 | 160 |
| `animals-nature` | Животные и природа | 200 | 200 | 200 |
| `food-kitchen` | Еда и кухня | 200 | 200 | 200 |
| `famous-characters` | Знаменитости и персонажи | 150 | 150 | 150 |
| Total added | | 1,637 | 1,637 | 1,357 |

## Difficulty and icons

The catalog includes four difficulty-oriented choices: everyday, think-a-little,
explain-harder, and insane. The think-a-little pack mixes familiar inventions, recreation, culture,
and less obvious objects, such as a funicular, scuba gear, and a double bass.
Its 200 words form 20 groups of ten in Spy and remain a flat list in Alias and
Hat. Pack composition was selected editorially. The catalog now also shows
separate difficulty badges based on published gameplay ratings and pretrained
RuBERT estimates; see [Word pack difficulty](./word-difficulty.md).

The four choices use Lucide `House`, `Lightbulb`, `Brain`, and `Skull` icons. The other
curated packs use `BriefcaseBusiness` (people), `Leaf` (nature), `CookingPot`
(food), and `Star` (famous people and characters). Shared presentation metadata
in `src/shared/ui/wordPackIcons.ts` keeps these icons consistent across games;
each game still owns its catalog, rules, and other theme icons.

The slang pack uses Lucide `MessagesSquare`. Its approved label is **Лёгкая**
through separate editorial metadata; the original RuBERT mean remains 55.2 E.

## Editorial method

- Select words by topic and intended difficulty; fill topic gaps with original
  editorial additions. Preserve familiar Russian spellings, including `ё`.
- Check for duplicates against all existing packs and the other new packs,
  ignoring case, surrounding whitespace, and the `е`/`ё` spelling difference.
  Disambiguate genuinely different meanings, such as an animal and a fictional
  character, with a short qualifier.
- Keep the everyday pack concrete. The harder pack intentionally includes
  abstract concepts, less familiar objects, and specialist vocabulary.
- Use recognizable public names and character names for the celebrity pack.
  Its selection and organization were assembled specifically for this project.
  The pack contains no biographies, quotations, character descriptions, artwork,
  or endorsement claims.
- Review Hat entries for the three-stage loop. The harder pack deliberately
  makes gestures more demanding. Offline word scores concern explanation,
  not a measured gesture-stage rating.
- For Spy, select comparable alternatives within named groups. Everyday and
  activity groups are shorter; the harder pack uses a smaller selection and
  dedicated optical-device and musical-accessory groups. Every group supports
  alternative-word mode.

All nine packs are enabled and have no sensitive-content flag. Hat is visible in
the main catalog by default. The original word packs and their
enablement/sensitivity settings are preserved.

## Sources and rights

The vocabulary reference is the MIT-licensed
[TheTrueHat repository](https://github.com/m20-sch57/thetruehat), fixed at commit
`d1d13bf9334eb9dab4da8231d385fa2cc53bd602` (reviewed November 27, 2026):

- [`words/easy.json`](https://github.com/m20-sch57/thetruehat/blob/d1d13bf9334eb9dab4da8231d385fa2cc53bd602/words/easy.json)
- [`words/med.json`](https://github.com/m20-sch57/thetruehat/blob/d1d13bf9334eb9dab4da8231d385fa2cc53bd602/words/med.json)
- [`words/hard.json`](https://github.com/m20-sch57/thetruehat/blob/d1d13bf9334eb9dab4da8231d385fa2cc53bd602/words/hard.json)
- [`LICENSE`](https://github.com/m20-sch57/thetruehat/blob/d1d13bf9334eb9dab4da8231d385fa2cc53bd602/LICENSE)

The everyday, people/activity, nature, food, and harder packs combine original
editorial selection and additions with vocabulary cross-checked against this
reference. The think-a-little, celebrity, and insane selections are original. The topics,
ordering, descriptions, and Spy groupings are original
contributions under the repository's PolyForm Noncommercial terms. The source
MIT notice is preserved in `THIRD_PARTY_NOTICES.md` and shipped in the build.

The source README acknowledges cooperation with SIS.Hat. Its repository-wide
MIT license is the published permission relied on here; the word files carry
no separate license notice. This records the available provenance, rather than
claiming independent verification of every upstream contributor's rights.

No commercial game deck was imported. The Roman-/dicts compilations remain
research leads only. Public Sombrero word ratings and its author's pretrained
RuBERT model are now used to assess existing packs; the raw Hugging Face
gameplay dataset was not imported. The audit preserves existing word membership.
The separate insane expansion was selected from original specialist-vocabulary
candidates, ranked with the same ratings-first method. It contains 100 words
in 12 original semantic groups, with no overlaps with the existing packs.

## Slang selection and provenance

`slang` contains the approved 87-word selection, including 24 additional verbs
such as `Чилить`, `Спойлерить`, `Шипперить`, and `Ливнуть`. The same vocabulary
appears as flat Alias/Hat decks and 11 original Spy groups of seven or eight
items. Existing packs are unchanged. Related noun/verb forms were retained
as part of the approved list; exact normalized duplicates are excluded.

These public glossaries were consulted for usage and spelling on November 30,
2026: [SberBusiness](https://sberbusiness.live/publications/slovar-molodezhnogo-slenga),
[Englex](https://englex.ru/slang-of-the-zoomers-and-alpha-generation/),
[Synergy](https://school.synergy.ru/parent/slovar-sovremennogo-slenga), and
[NSPortal](https://nsportal.ru/ap/library/drugoe/2022/11/21/slovar-molodezhnogo-slenga).
The selection, grouping, and short game description are original contributions
under the repository license. No source definitions, example sentences,
articles, artwork, or commercial game decks are reproduced.

The noun regressor is outside its documented scope for verbs and recent slang;
83 of these words have no corpus-frequency feature. See the
[audit](./word-difficulty.md) for the preserved numerical results and the
independent editorial display decision.

## Maintenance

Edit each game's owned catalog when changing its vocabulary. A change in one
game need not be propagated if it would harm another game's rules. Register
new packs in that game's manifest and preserve existing IDs for saved choices.
Source notes belong in documentation and legal notices; theme schemas reject
unknown metadata fields. Optional aggregate `difficulty` metadata belongs in
the manifest, with a content hash to detect stale estimates.

Run `npm run validate:themes` for catalog validation, then `npm run check`.
Focused tests also protect the nine visible entries, word counts, normalized
uniqueness, clean Unicode, and playability of every new Spy group in both modes.
