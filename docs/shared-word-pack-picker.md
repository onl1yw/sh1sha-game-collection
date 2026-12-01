# Word-pack picker

Alias and Hat reuse this selector on their setup screens and omit introductory
subtitles. The picker owns two shared `Card` surfaces inside one fieldset:
“Выбранные темы” and “Банк тем”. They are separated by the standard section gap,
without a divider. Do not wrap the selector in another card.

## WordPackSelector

[Source](../src/shared/ui/WordPackSelector.tsx) ·
[Interaction tests](../tests/unit/wordPackSelector.test.tsx) ·
[Game integration](../tests/unit/games/wordPackDefaults.test.tsx)

Props: `themes: readonly WordPackOption[]`, `selectedIds: readonly string[]`,
`onToggle(themeId)`. `WordPackOption` requires `id` and `name`; it
accepts optional `difficulty`. There is no description or hint prop.

Games load and prefilter themes, own selection, and validate game setup. The
selector owns only an ephemeral category filter, initially medium (level 2).
Five buttons select easy, medium, hard, Insane, or Spy. They reuse the tile badge
renderer with larger 40-pixel badges inside 44-pixel touch targets and a 4-pixel
row gap. Only one filter is active; clicking it again clears it. Unrated custom
packs appear in the unfiltered view.
Catalog order follows the supplied array. Filtering never calls `onToggle`.

Selected chips use neutral text, borders, and background; only the pack icon
uses the accent color, while the remove icon is muted. They use the standard
control corner radius, follow selection order,
and wrap so every selected name remains visible. Clicking a chip calls `onToggle`;
focus moves to an adjacent chip or the first filter when the last chip disappears.
Chips include only themes still
present in the supplied catalog, preventing hidden sensitive-pack names leaking
through the selection summary. Selected cards stay in the catalog, checked.

```tsx
<WordPackSelector themes={themes} selectedIds={setup.selectedThemeIds}
  onToggle={(themeId) => dispatch({ type: "toggle-theme", themeId })} />
```

Consumers: [Alias setup](../src/games/alias/features/setup/AliasSetupScreen.tsx)
and [Hat setup](../src/games/hat/features/setup/HatSetupScreen.tsx).

## WordPackTile

[Source](../src/shared/ui/WordPackTile.tsx) ·
[Tests](../tests/unit/wordPackSelector.test.tsx)

Props: `theme: WordPackOption`, decorative `Icon: LucideIcon`, `checked: boolean`,
`onToggle(themeId)`. The selector supplies the icon from `getWordPackIcon`.
The entire tile is a shared `Button` with `aria-pressed`, supporting pointer,
Enter, and Space activation. There is no checkbox indicator or example text.
The icon sits at the upper left, category at the upper right, and the name at
the bottom. Selection uses an accent border without changing the background.

Tiles have a uniform height of 8 rem. The grid uses a minimum column width of
13 rem, falling back to one full-width column on narrow screens. Names use a
consistent 1 rem font, no automatic hyphenation, and a two-line clamp. The full
name remains in the accessible label. The tile owns no selection state.
Use it inside the selector rather than wrapping it in another button or card.

```tsx
<WordPackTile theme={theme} Icon={getWordPackIcon(theme.id)}
  checked={selectedIds.includes(theme.id)} onToggle={toggle} />
```

## wordPackCatalog

[Source](../src/shared/lib/wordPackCatalog.ts) ·
[Catalog tests](../tests/unit/wordPackCatalog.test.ts)

`WORD_PACK_CATEGORIES` lists the five display filters. `WordPackCategory` is
`1 | 2 | 3 | 4 | "spy"`. `wordPackCategory({ id, difficulty? })` returns one
category or `null` for unrated unknown packs. Levels honor editorial overrides.

Spy groups places, Minecraft, Disney, phone apps, chip flavors, berries,
politicians, and drugs packs. Cinema, physics, mathematics, drinks, countries,
and famous characters use their difficulty categories instead. This is UI
metadata; it never replaces stored audit scores or changes Spy's single-choice
catalog. Sensitive packs still
require the game's existing preference before they can appear.


## WordPackCategoryBadge and DifficultyLevelBadge

[Category source](../src/shared/ui/WordPackCategoryBadge.tsx) ·
[Level source](../src/shared/ui/ThemeDifficultyBadge.tsx) ·
[Tests](../tests/unit/themeDifficultyUi.test.tsx) ·
[Picker tests](../tests/unit/wordPackSelector.test.tsx)

`WordPackCategoryBadge({ category })` accepts `WordPackCategory | null`. Numeric
categories use the shared difficulty bars/skull; level four is labeled Insane.
Spy uses Lucide `HatGlasses`, the same icon as the game descriptor, without
importing the game. A null category renders the existing unrated badge.
Filters and tiles use this component directly; the selector enlarges only filter
padding and text, leaving tile badges unchanged. Filter selection only adds an
outline around the badge. Selected-pack chips also keep a neutral background.

`DifficultyLevelBadge({ level, label? })` accepts a resolved level from 1 to 4.
It uses the same badge styles, colors, and icons as `ThemeDifficultyBadge`, which
now delegates to it after resolving audit metadata. The default label comes
from the level; a custom label changes both visible and accessible text. Neither
component changes scores or selection. No fabricated audit metadata is needed.

```tsx
<WordPackCategoryBadge category="spy" />
<DifficultyLevelBadge level={2} />
```
