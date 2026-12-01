# UI components

Shared interface elements live in `src/shared/ui`. Feature screens compose
these elements and define layout only. They should not redraw custom buttons,
cards, or switches when an existing contract already fits the need.
For a complete source index, hooks, adapters, and usage examples, start with the
[shared-module catalog](shared-modules.md). New shared controls must be added to
that catalog in the same PR; keep both documents current when contracts change.

## Tokens

The collection's first-visit brand movement is feature-owned; see the
[collection intro contract](collection-intro.md) for scroll and motion behavior.

Colors, spacing, radii, font sizes, and the minimum hit-target size are declared
in `src/app/styles/tokens.css`. Components use CSS custom properties only.
Light and dark modes change the values of the same tokens.

## AppShell

The shell for one screen. It constrains width, respects the safe area, and can
pin the primary action to the bottom when needed.

## ScreenHeader

A screen title with optional actions on the left and right. It always composes
the shared `AppBar`, so feature screens cannot accidentally lose sticky chrome
or its backdrop treatment. Use `onBack` for ordinary back navigation,
`leadingAction` for a compound action that needs confirmation, and
`trailingAction` for settings or other tools.
Optional `titleAside` renders beside the title, within the same sticky header.
The caller supplies its accessible label and presentation, for example Hat's
large remaining-word count to the right of the timer.

## AppBar

A sticky region for a screen's complete top block. `ScreenHeader`
uses it automatically; use `AppBar` directly only for a custom semantic
`header`, such as the game collection brand block. The bar body is an opaque
fill; a separate masked 20 px backdrop blur exists only on its 24 px content
edge. Its fill begins at the exact bar color before fading into the scrolling
area, avoiding a visible opacity seam. The sticky wrapper itself stays
transparent so it does not create or obscure the blur layer's backdrop root.
Unsupported, reduced-transparency, and forced-color environments simply omit
the decorative edge.

## ActionBar

The matching sticky bottom region for primary screen actions. `AppShell`
creates it automatically from the `actions` property, so screens provide only
their buttons and never duplicate safe-area, blur, or positioning styles.

## Button

The standard button has four variants:

- `primary` — the screen's main action;
- `secondary` — a neutral choice;
- `danger` — a destructive or dangerous action;
- `quiet` — navigation and header actions.

Express the selected state of a `secondary` button through `aria-pressed`.
Enable the full-width layout with the `fullWidth` property.

## Card

A non-interactive surface that groups fields, text, or preferences. `Card`
does not receive a click handler; use `InteractiveCard` for selection.

## InteractiveCard

A clickable catalog card with a Lucide icon, title, optional description, and
trailing element. Optional `meta` content appears below the title, for example
a non-interactive difficulty badge. The default `row` layout is used for compact lists such as
Spy themes. Use `layout="tile"` for primary catalog entries: it creates a
square card with a larger icon while retaining the same interaction states.
Set icon color with `iconTone`: `accent` by default or the semantic red
`danger`.

## ThemeDifficultyBadge and ThemeSortControl

`ThemeDifficultyBadge` displays the catalog's optional word difficulty with a
text label and one to three bars: green for easy, yellow for medium, and red
for hard. At 60 or higher it shows “Безумие” with a red Lucide `Skull` instead
of bars. The medium band is 48–50 inclusive; scores above 50 and below 60 are
hard. It uses existing semantic color tokens in both appearance modes.
An optional editorial level takes precedence for the badge and sorting group
without changing its audited score; level 1 uses the same green easy treatment.
Provenance and provisional flags remain in the audit data, not in player copy.
Missing metadata gets an explicit unrated label.

`ThemeSortControl` is an icon-only button with a 44-pixel target and a two-option
radio menu: hardest first or easiest first. It supports arrow/Home/End keys,
Escape, Tab, outside dismissal, and focus return after selection. It sits
beside the theme heading or in Spy's navigation actions. Sorting stays local
to the mounted selector or screen and keeps selected theme IDs unchanged.
The pure ordering and validation helpers live in `shared/lib/themeDifficulty`.

## WordPackSelector and wordPackIcons

`WordPackSelector` is the multi-select catalog used by Alias and Hat. It takes
`id`, `name`, optional `difficulty`, selected IDs, and `onToggle`.
The selector owns two separate cards, “Выбранные темы” and “Банк тем”, with no
divider. Selected packs appear first as removable wrapping chips with standard
control corners, neutral text and borders, and an accent pack icon only. Wide
toggle tiles remain highlighted in the catalog below.
Tiles have equal heights, a bottom title limited to two lines, and no examples
or checkbox indicators. Five category filter chips do not alter
selection; medium is active initially. They reuse the tile badges and the Spy
game's `HatGlasses` icon, with more padding, larger text, and tighter row spacing.
Selection adds an outline only. Clicking the active filter restores all packs.
The Spy display category groups legacy thematic packs; cinema, physics,
mathematics, drinks, countries, and famous characters use difficulty categories.
Audit values remain unchanged.
Games own loading, sensitive-content filtering,
selection, and validation. Spy keeps its single-choice screen and sorting.
See the [picker contract](shared-word-pack-picker.md) for APIs and examples.
New Alias and Hat setups start with no packs selected; loading the catalog does
not select any packs. Starting a game requires an explicit pack choice. Replaying
an existing game keeps the player's previous choices.

`getWordPackIcon` in `shared/ui/wordPackIcons` supplies the same Lucide icon for
a pack ID across all three games and falls back to `Shapes` for unknown IDs.
Add shared pack icons there instead of copying registries into games.

## SwipeWordCard and WordOutcomeControls

`SwipeWordCard` renders `{ id, text }` and a prompt. Text fits the available width through
`useFitText`: short words retain the CSS size, long tokens shrink, and phrases
wrap only at whitespace. Resizing or loading a font triggers a new measurement.
A swipe of at least 64 px accepts `correct` to the right or `skipped` to the left. The card owns drag
feedback, pointer tracking, an outgoing-word snapshot, and the exit animation.
Single-finger movement that starts on the card stays with the card, so vertical
scrolling cannot cancel a diagonal swipe. Direction depends only on horizontal
displacement. `touch-action: pinch-zoom` preserves multi-finger zoom, while
ordinary page scrolling remains available outside the card.
Its `onOutcome` fires once after the card's own animation ends. A ref exposes
`exit(outcome)` so buttons can use the same animation. `onTransitionChange`
reports whether an exit is in flight. Disabled cards reject new gestures and
cancel partial drags; already accepted outcomes still finish. Reduced motion
uses the same completion path with a 1 ms animation.

`WordOutcomeControls` provides accessible skip/correct buttons and their compact
layout. Place it in `AppShell.actions` as the keyboard alternative to dragging.

Both games connect these components through `shared/hooks/useTimedWordCard`.
The hook supplies card/control props and remaining milliseconds. Swipes and
button actions commit after animation in both games, with the clock still
running. If the clock expires during an exit, the hook commits that outcome
with zero time remaining, then reports expiry. New input is blocked at zero.
Each game callback retains ownership of scoring, queues, and stage transitions.

## Countdown

`shared/hooks/useCountdown` takes a millisecond budget, expiry callback, pause
flag, and optional tick/display resolution. It uses a monotonic deadline,
preserves elapsed fractions when paused, and expires once per budget. Changing
the duration starts a fresh budget; changing the callback does not restart it.
Alias uses 200 ms ticks and whole-second display resolution; Hat uses 100 ms
ticks and millisecond values for time credits. Both use
`shared/lib/formatDuration` to display `M:SS` with seconds rounded up.

## Switch

A compact two-state switch implemented as a button with `role="switch"` and
`aria-checked`. Place visible copy beside it in the parent screen, and supply
its accessible name through `label`. Its visual track remains compact while the
button keeps the minimum shared hit-target size.

## NumberStepper

A labeled integer control with decrease and increase buttons, a live value,
and optional hint copy. Pass explicit `min` and `max` bounds; the component
disables the corresponding action at either limit and never reports a value
outside those bounds.

## NumberField

A direct integer input for wider ranges where repeated stepping would be slow.
The value is committed on blur or Enter, rounded to an integer, and clamped to
the supplied `min` and `max`. Use `compact` only when the field sits inside a
preset grid and its visible context already names the setting. Set `selected`
when a compact field represents the active custom value beside preset buttons.

## PresetNumberField

An accessible preset grid with a compact custom `NumberField` in its final
slot. Use it when a bounded number has three common values plus direct entry,
such as turn duration or word-pool size. The shared grid keeps preset and custom
controls exactly aligned across games.

## DurationField

A complete duration setting: clock icon, heading, 15/30/60-second presets, and
custom input. Takes `label`, `customLabel`, `value`, `min`, `max`, and `onChange`;
all numeric values are seconds. Games provide wording and bounds. It composes
`PresetNumberField` and preserves its keyboard, selection, and range behavior.
Alias and Hat use it in their rules sections.

## TeamSetupFields

The shared count-and-name editor used by Alias and Hat. It composes a
`NumberStepper` and `TeamNamesFieldset` in two `Card` surfaces. Takes `teams`,
`min`, `max`, `createTeam(index)`, `onTeamsChange`, and `onRename`. It preserves
existing names, IDs, and extra team fields when resizing. The game owns state,
validation, bounds, and new-team data. Do not wrap it in another card.

## TeamNamesFieldset

A controlled editor for a list of `{ id, name }` teams. It owns fieldset,
label, input, and ID semantics while the game continues to own team-count rules
and state. Optional callbacks customize visible labels without changing the
shared input behavior.

## RangeField

A labeled native range input with a visible value. Use it for bounded numeric
preferences such as volume. Supply explicit `min`, `max`, and `step` values;
the component reports numeric values and exposes the formatted `valueText` to
assistive technology.

## SetupStartButton

The setup action used by all games. `disabledReason` is a nonempty blocking
message or `null` when ready; the game owns validation. While blocked, the
button is natively disabled, uses neutral surface and muted text colors, and
shows that message instead of a start label. Reasons wrap on narrow screens.
When ready it restores the primary accent and `label` (default `Начать игру`).
`onStart` runs only on an enabled action. A polite, atomic live region announces
label changes without moving focus. See the [catalog example](shared-modules.md#explain-why-a-game-cannot-start).

## SettingsButton

The shared settings action. It provides the Lucide settings icon, quiet button
styling, and a full touch target. Header placements use the icon-only form;
toolbars may set `showLabel` to display the visible “Настройки” label.

## ChoiceGroup

An accessible single-choice fieldset with native radio inputs, visible selected
state, titles, and optional descriptions. Pass stable string values and use it
when two or more mutually exclusive settings need more explanation than a
switch can provide. Spy mode and Mafia's Lover mode share this component.

## SectionLabel

The standard small section heading. Use it only when a section genuinely needs
a name; obvious labels such as “Games” above a single catalog are unnecessary.

## ConfirmAction

A two-step destructive action with confirmation and focus restoration. Use it
for destructive flows that need local confirmation. Use `GameExitAction` for
standard game and role-deal exits.

## GameExitAction

The shared confirmed exit control for active games and private role dealing.
Use `stage="deal"` while roles are still being passed between players; use the
default game copy once play has started. Timed screens pass `onOpenChange` so
their timer pauses while the confirmation dialog is open. Do not recreate its
icon, dialog, or confirmation copy inside a game.

## Screen chrome contract

- The collection uses one custom `AppBar` with GitHub on the left and Settings
  on the right.
- Navigation and setup screens use `ScreenHeader`: Back on the left, Settings
  on the right, and the primary action through `AppShell.actions`.
- User-paced play screens use the same header, a confirmed exit where leaving
  would discard progress, Settings, and an `ActionBar` primary action.
- Mafia's user-paced Dawn and Elimination reveal screens follow that same
  contract: `GameExitAction` on the left and Settings on the right.
- Result screens keep Settings in the header and replay/exit actions below.
- Loading, recovery, error, and automatic countdown screens intentionally omit
  Settings. Never open an overlay from a transient screen whose timer would
  continue advancing in the hidden game.

## Game presentation

Alias and Hat share `GameInstruction`, `GameHeaderStat`, `TeamLeaderboard`,
and `WinnerCelebration`. Keep rules, scores, progress, and winner selection in
the game; pass display data to these shared views. The leaderboard is bounded,
keyboard-scrollable, and uses equal places for tied scores. The medal is a
labeled button; confetti ignores pointer input and respects reduced motion.
See [props, examples, and tests](shared-game-presentation.md).

## Adding interface elements

Check `src/shared/ui` before creating a new CSS control. If an existing
contract almost fits, extend that contract and its tests. A new feature
component is justified by its own behavior or composition, not by a different
color on the same button.
