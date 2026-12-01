# Shared-module catalog

Check this catalog before implementing UI, loading a word catalog, or adding a
timer. The code lives under [`src/shared`](../src/shared/README.md); exported
TypeScript interfaces sit beside each implementation. Current UI copy is Russian.

Shared modules are ordinary imports, not game plugins. They have no
`gameModule.ts` descriptor and need no registry entry. Descriptors under
`src/games/<id>/gameModule.ts` describe complete lazy-loaded games instead.

## Where code belongs

| Folder | Responsibility | Ownership |
| --- | --- | --- |
| [`ui`](../src/shared/ui) | Presentational controls and compositions, with adjacent CSS modules. | Accept display data and callbacks; reuse shared controls, hooks, and pure helpers. |
| [`hooks`](../src/shared/hooks) | React lifecycle and interaction coordination. | Inject loaders or callbacks; do not instantiate game adapters. |
| [`lib`](../src/shared/lib) | Pure formatting, metadata validation, and ordering. | No React, browser APIs, or I/O. |
| [`infrastructure`](../src/shared/infrastructure) | Generic HTTP transport and catalog orchestration. | Game adapters inject their own parsers. |

Shared code must not import `src/app`, `src/features`, or `src/games`. Game UI
must not import infrastructure. Games retain schemas, rules, scoring, selected
packs, persistence, and default settings. Similar names alone do not justify a
shared domain model.

## UI inventory

The [UI reference](ui-components.md) describes behavior and accessibility. Each
source link below opens the implementation and its exported props.

| Module | Use it for |
| --- | --- |
| [AppShell](../src/shared/ui/AppShell.tsx), [AppBar](../src/shared/ui/AppBar.tsx), [ActionBar](../src/shared/ui/ActionBar.tsx) | Screen width, safe areas, sticky chrome, and primary actions. |
| [ScreenHeader](../src/shared/ui/ScreenHeader.tsx) | Titles, back navigation, settings, and compound header actions. Optional `titleAside: ReactNode` sits to the right of the title; callers own its data and accessible label. |
| [Button](../src/shared/ui/Button.tsx), [Switch](../src/shared/ui/Switch.tsx) | Standard actions and accessible on/off controls. |
| [SetupStartButton](../src/shared/ui/SetupStartButton.tsx) | Setup action showing the game's blocking reason in a neutral disabled button; otherwise the normal start label. |
| [Card](../src/shared/ui/Card.tsx), [InteractiveCard](../src/shared/ui/InteractiveCard.tsx) | Static grouped content or selectable catalog entries. |
| [ChoiceGroup](../src/shared/ui/ChoiceGroup.tsx) | One choice from labeled radio options. |
| [NumberStepper](../src/shared/ui/NumberStepper.tsx), [NumberField](../src/shared/ui/NumberField.tsx), [RangeField](../src/shared/ui/RangeField.tsx) | Bounded values through steps, typing, or a slider. |
| [PresetNumberField](../src/shared/ui/PresetNumberField.tsx) | Presets plus a custom entry; the caller supplies units and bounds. |
| [DurationField](../src/shared/ui/DurationField.tsx) | Clock heading, 15/30/60-second presets, and custom duration. Takes labels, value, min/max, and `onChange`; all numbers are seconds. |
| [TeamNamesFieldset](../src/shared/ui/TeamNamesFieldset.tsx) | Names only, with configurable labels and a callback by stable team ID. |
| [TeamSetupFields](../src/shared/ui/TeamSetupFields.tsx) | Count and names in two cards. Takes teams, min/max, `createTeam(index)`, `onTeamsChange`, and `onRename`; retains existing objects and custom fields. |
| [WordPackSelector](../src/shared/ui/WordPackSelector.tsx), [WordPackTile](../src/shared/ui/WordPackTile.tsx) | Two cards for selected packs and the theme bank, with removable chips, five filters, and uniform toggle tiles. Do not add an outer card. Games own selection; see the [picker contract](shared-word-pack-picker.md). |
| [ThemeDifficultyBadge / DifficultyLevelBadge](../src/shared/ui/ThemeDifficultyBadge.tsx), [ThemeSortControl](../src/shared/ui/ThemeSortControl.tsx) | Difficulty presentation and the compact sorting menu. |
| [SwipeWordCard](../src/shared/ui/SwipeWordCard.tsx) | A word, prompt, gestures, and animation. Reports an outcome after animation; buttons can call `ref.exit(outcome)`. |
| [TeamLeaderboard](../src/shared/ui/TeamLeaderboard.tsx) | Scrollable scores with tied places; games supply leaders and the active team. |
| [GameInstruction](../src/shared/ui/GameInstruction.tsx) | A Lucide icon, heading, and short game-owned rule on the page background. |
| [GameHeaderStat](../src/shared/ui/GameHeaderStat.tsx) | A large number and short label alongside the timer. |
| [WinnerCelebration](../src/shared/ui/WinnerCelebration.tsx) | Joint or single winners, tappable medal, and up to three independent confetti bursts. |
| [WordOutcomeControls](../src/shared/ui/WordOutcomeControls.tsx) | Skip/correct buttons with `disabled`, `onSkip`, and `onCorrect`. |
| [ConfirmAction](../src/shared/ui/ConfirmAction.tsx), [GameExitAction](../src/shared/ui/GameExitAction.tsx) | Confirmation and focus restoration; use `GameExitAction` for active-game exits. |
| [SettingsButton](../src/shared/ui/SettingsButton.tsx), [SectionLabel](../src/shared/ui/SectionLabel.tsx) | Consistent settings actions and small section headings. |

The four shared game-presentation components above are used by Alias and Hat.
See [contracts, examples, ownership, and tests](shared-game-presentation.md).

Appearance, sound, and content preferences live in the single platform
[`SettingsScreen`](../src/features/settings/SettingsScreen.tsx). Games request
it through `GameHostProps.onOpenSettings`, without importing the platform screen.

`AppShell.focusOnMount` defaults to `true`, focusing its main region when mounted.
Set it to `false` when the caller owns focus and scroll restoration, as in the
[collection return flow](collection-intro.md). The caller must then choose an
accessible focus target. See the [host-flow regression tests](../tests/unit/appSettingsFlow.test.tsx).

## Hooks, helpers, and adapters

### `useFitText`

[Source](../src/shared/hooks/useFitText.ts) · [Tests](../tests/unit/useFitText.test.tsx)

`useFitText<T extends HTMLElement>(text)` returns a ref for a width-constrained
text element. It restores the element's CSS font size, measures horizontal
overflow, and shrinks only when necessary. It remeasures on text, element-width,
viewport, and loaded-font changes, and cleans up observers on unmount. It never
changes the text or the game's state. Attach it as `<strong ref={wordRef}>…</strong>`.
The shared [SwipeWordCard](../src/shared/ui/SwipeWordCard.tsx) uses it in Alias
and Hat, keeping each whitespace-delimited token intact while allowing phrases
to wrap between tokens. Hidden elements are measured when width becomes available.

`ScreenHeader` can pair a timer with a count: `<ScreenHeader title="0:30"
titleAside={<span aria-label="Remaining words">30</span>} />`. It preserves a
single `h1`; games supply count semantics through `GameHeaderStat`. See the
[active-turn integration tests](../tests/unit/games/hatActiveTurnScreen.test.tsx).

### `useThemeCatalog`

[Source](../src/shared/hooks/useThemeCatalog.ts) ·
[Tests](../tests/unit/useThemeCatalog.test.tsx)

Used by Alias and Hat roots. Pass a stable object with
`loadThemes(signal?) => Promise<{ themes, errors: string[] }>`; create the
repository once with `useMemo`. Returns `{ status: "loading" | "ready", themes,
errors }`. It aborts on unmount/replacement and ignores stale results, including
Strict Mode's first load. Unexpected rejections become a ready result with no
themes and a generic error. It never chooses packs or resets game state. Spy
retains its game-specific command lifecycle and structured errors.

### `useCountdown` and `useTimedWordCard`

[Countdown source](../src/shared/hooks/useCountdown.ts) ·
[Timed-card source](../src/shared/hooks/useTimedWordCard.ts) ·
[Timer tests](../tests/unit/useCountdown.test.tsx)

`useCountdown(durationMs, onExpire, paused?, options?)` returns remaining
milliseconds. Defaults: 100 ms ticks and 1 ms display resolution. Pausing
preserves the budget; changing duration resets it. Expiry fires once per budget,
and changing the callback does not restart the clock.

`useTimedWordCard({ durationMs, paused, onOutcome, onExpire, countdownOptions? })`
returns `remainingMs`, `cardProps`, and `controlsProps`. It commits the accepted
`correct`/`skipped` outcome after animation and passes remaining milliseconds to
`onOutcome`. Expiry during animation is delivered after that outcome with zero
time remaining. Games own scoring and stage transitions. See
[Alias integration tests](../tests/unit/games/aliasActiveRoundScreen.test.tsx) and
[Hat integration tests](../tests/unit/games/hatActiveTurnScreen.test.tsx).

### `HttpJsonClient`

[Source](../src/shared/infrastructure/HttpJsonClient.ts) ·
[Tests](../tests/unit/httpJsonClient.test.ts)

Used by Spy and the shared flat-catalog repository. Construct with a base URL
and optional injected `fetch` (the browser implementation is the default).
`read(file, signal?)` returns `{ data }` or `{ error }` with `network`, `http`, or
`invalid-json` codes. It forwards cancellation and does not interpret schemas.
Aborted fetches produce a network error; lifecycle owners ignore results from
aborted signals. Callers validate manifest filenames before using them as request
paths. Do not import this adapter into domain or game UI.

### `HttpWordPackRepository`

[Source](../src/shared/infrastructure/HttpWordPackRepository.ts) ·
[Adapter tests](../tests/unit/flatWordPackRepositories.test.ts) ·
[Metadata tests](../tests/unit/themeDifficultyRepository.test.ts)

Used by the thin Alias/Hat adapters. Options are `baseUrl`, optional `fetcher`,
game-owned `parseManifest` and `parseTheme` functions, and
`invalidCatalogMessage`. Parsers return validated data or `null`; the manifest
parser must reject unsafe filenames. `loadThemes(signal?)` reads the manifest,
loads enabled entries concurrently, keeps manifest order, checks matching IDs,
and attaches sensitivity/difficulty metadata. Broken packs produce individual
errors while good packs remain available. Invalid manifests stop pack requests.
Each game still owns its public directory and validators.

Spy shares `HttpJsonClient` only: grouped words and partial manifest errors have
different contracts from these strict flat catalogs.

### Small helpers

`shuffleItems(items, random = Math.random, avoidFirst?, keyForItem?)` returns a new Fisher–Yates
permutation, preserving all values and object references. If `avoidFirst` is
supplied, the first item's key differs by strict equality whenever an alternative
exists. The default key is the item itself; Alias supplies normalized word text
to also exclude duplicate words from different packs. Empty, single-item, and
all-identical pools remain valid. Inject a
unit-interval random source for deterministic tests; out-of-range/non-finite
values are bounded safely. Games decide when a new queue is needed and own
their deck cursor, review decisions, scoring, and stage transitions.

[Source](../src/shared/lib/shuffleItems.ts) ·
[Tests](../tests/unit/shuffleItems.test.ts) ·
[Alias usage](../src/games/alias/domain/deck.ts) ·
[Hat usage](../src/games/hat/domain/pool.ts).
For example, `shuffleItems(remainingIds, Math.random, unfinishedId)` prepares a
queue without handing the unfinished card straight to the next team.

| Module | Contract |
| --- | --- |
| [formatDuration](../src/shared/lib/formatDuration.ts) | Milliseconds to `M:SS`, rounding seconds up. |
| [themeDifficulty](../src/shared/lib/themeDifficulty.ts) | Validate audit metadata, map scores to levels, and sort without mutating input. |
| [wordPackIcons](../src/shared/ui/wordPackIcons.ts) | `getWordPackIcon(id)` returns a shared Lucide icon, falling back to `Shapes`. |
| [colorTheme](../src/shared/ui/colorTheme.ts) | The shared `ColorTheme = "dark" \| "light"` type. |

`ThemeDifficulty` accepts optional `editorialLevel: 1 | 2 | 3 | 4` alongside
the unchanged audit `score`. `difficultyLevel(score, editorialLevel?)` uses
the explicit level when provided, otherwise the documented score cutoffs.
`sortByDifficulty(themes, order)` sorts by visible level, then audit score;
ties are stable, unrated packs stay last, and the input is not mutated.
`ThemeDifficultyBadge` uses the same rule for its label, accessible name,
color, and bars/skull. Example: `difficultyLevel(55.2, 1)` yields easy while
`difficultyLevel(55.2)` yields hard. This is used by all three slang selectors.
Its optional `label` overrides only the visible and accessible text, retaining
the computed icon and color. The resolved-level renderer and
[`WordPackCategoryBadge`](../src/shared/ui/WordPackCategoryBadge.tsx) keep Alias/Hat
filter and card colors, icons, and labels consistent; filters have more padding.
See the [picker contract](shared-word-pack-picker.md).
See [metadata tests](../tests/unit/themeDifficulty.test.ts),
[UI tests](../tests/unit/themeDifficultyUi.test.tsx), and
[auditing rules](word-difficulty.md). Editorial reasons stay in source docs.

[`wordPackCatalog`](../src/shared/lib/wordPackCatalog.ts) owns the Alias/Hat
presentation categories. Its types, fallback
behavior, tests, and consumers are documented in the [picker contract](shared-word-pack-picker.md).

## Usage examples

### Explain why a game cannot start

[`SetupStartButton`](../src/shared/ui/SetupStartButton.tsx) takes
`disabledReason: string | null`, `onStart`, and an optional `label` (default:
`Начать игру`). Pass a nonempty reason to disable the button, or `null` to enable
it. The game supplies the first actionable validation error; the component owns
only presentation and never validates rules or selects packs.

```tsx
<SetupStartButton disabledReason={validation.errors[0] ?? null} onStart={start} />
```

It uses neutral theme colors while blocked and the primary accent when ready.
Long reasons wrap, and a polite live region announces changes without moving
focus. Used by all four game setup screens; Spy and Mafia pass `Раздать роли`.
See [component tests](../tests/unit/setupStartButton.test.tsx),
[word-game integration](../tests/unit/games/wordPackDefaults.test.tsx), and
[Mafia setup](../src/games/mafia/features/setup/MafiaSetupScreen.tsx).

### Compose setup controls

Import from `shared/ui` and pass the game's state, bounds, factory, and callbacks.
Real consumers: [Alias setup](../src/games/alias/features/setup/AliasSetupScreen.tsx)
and [Hat rules](../src/games/hat/features/setup/HatRules.tsx).

```tsx
<TeamSetupFields
  teams={props.setup.teams}
  min={ALIAS_LIMITS.minTeams}
  max={ALIAS_LIMITS.maxTeams}
  createTeam={createTeam}
  onTeamsChange={props.onTeamsChange}
  onRename={props.onTeamRename}
/>
<DurationField
  label="Время раунда"
  customLabel="Своё время раунда"
  value={props.durationSeconds}
  min={ALIAS_LIMITS.minDurationSeconds}
  max={ALIAS_LIMITS.maxDurationSeconds}
  onChange={props.onDurationChange}
/>
```

Neither control owns settings. `TeamSetupFields` renders two `Card` surfaces;
do not wrap it in another card. `DurationField` fits inside a rules section.
Tests: [setup fields](../tests/unit/sharedSetupFields.test.tsx) and
[base controls](../tests/unit/sharedGameControls.test.tsx).

### Load a catalog in a composition root

The [Alias adapter](../src/games/alias/infrastructure/themes/HttpAliasThemeRepository.ts)
configures shared transport with Alias parsers and its own URL. The
[game root](../src/games/alias/AliasGame.tsx) then supplies the stable loader:

```tsx
const repository = useMemo(() => new HttpAliasThemeRepository(), []);
const catalog = useThemeCatalog(repository);
const visibleThemes = catalog.themes.filter(
  (theme) => preferences.showSensitiveContent || !theme.sensitive,
);
```

Keep initial selection in the game's setup factory. Loading metadata must not
select packs. For a new flat catalog, use the existing thin adapters as examples
and inject that game's validators; do not import a neighboring game.

### Connect a timed word card

```tsx
const timed = useTimedWordCard({ durationMs, paused, onOutcome, onExpire });
return (
  <AppShell actions={<WordOutcomeControls {...timed.controlsProps} />}>
    <SwipeWordCard {...timed.cardProps} word={word} prompt="Объясните слово" />
  </AppShell>
);
```

See [UI contracts](ui-components.md#swipewordcard-and-wordoutcomecontrols) for
gesture thresholds, pause behavior, animation completion, and accessibility.

## Adding or changing a shared module

1. Check this catalog and consumers before creating another API.
2. Share code when multiple real consumers need the same contract. Keep game
   rules and data formats with their game.
3. Export typed props/options and a short source-level description. State units,
   defaults, callback timing, errors, and ownership where relevant.
4. **Document every new shared component, hook, helper, or adapter in this file
   in the same PR.** Link source, tests, and a usage example or real consumer.
   Add detailed UI behavior to `ui-components.md` when needed.
5. Update descriptions and examples when a public contract changes; remove stale
   entries after deletion or renaming.
6. Test shared behavior and game integration, run `npm run check`, and complete
   the documentation item in the PR checklist. Keep every file at most 300 lines.

These requirements also appear in [AGENTS.md](../AGENTS.md),
[CONTRIBUTING.md](../CONTRIBUTING.md), and the
[PR template](../.github/pull_request_template.md).
