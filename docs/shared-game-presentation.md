# Shared game presentation

Import these components directly from `src/shared/ui`. They accept display data
and never read game state, storage, or host services. Alias and Hat keep small
local adapters for score projection, rules, and leader selection. See the
[shared-module catalog](shared-modules.md) before adding another presentation.

## TeamLeaderboard

[Source](../src/shared/ui/TeamLeaderboard.tsx) ·
[Hat tests](../tests/unit/games/hatLeaderboard.test.tsx) ·
[Alias tests](../tests/unit/games/aliasFeatureScreens.test.tsx)

Props: `teams: readonly { id, name, score }[]`, optional `leaderIds` (default
empty), and optional `activeTeamId`. Scores are game-owned numeric points and
may be zero or negative. Sorting is stable, descending, and does not mutate
input. A team's place is one plus the number of teams with a higher score, so
ties produce places such as 1, 1, 3. Only supplied leader IDs receive medals;
the component never decides whether a game has started or ended.

The list has a bounded height, vertical scrolling, an accessible name, and a
keyboard focus target. The current team uses `aria-current`. Long names wrap.
The component includes its own `Card`; do not wrap it in another card.

```tsx
<TeamLeaderboard teams={[{ id: "red", name: "Красные", score: 12 }]}
  leaderIds={["red"]} activeTeamId="red" />
```

Real consumers: [Alias adapter](../src/games/alias/features/AliasLeaderboard.tsx)
and [Hat adapter](../src/games/hat/features/HatLeaderboard.tsx).

## GameInstruction

[Source](../src/shared/ui/GameInstruction.tsx) ·
[Alias tests](../tests/unit/games/aliasFeatureScreens.test.tsx) ·
[Hat tests](../tests/unit/games/hatFeatureScreens.test.tsx)

Required props: `icon: LucideIcon`, `title: string`, `description: string`.
The icon is decorative; the section uses its title as an accessible label and
an `h2`. All wording comes from the game. Content sits directly on the page
background, with no card surface or additional state.

```tsx
<GameInstruction icon={MessageCircleMore} title="Объясняйте словами"
  description="Не называйте само слово или однокоренные слова." />
```

Consumers: [Alias ready](../src/games/alias/features/round/RoundReadyScreen.tsx)
and [Hat stage adapter](../src/games/hat/features/HatStageInstruction.tsx).

## GameHeaderStat

[Source](../src/shared/ui/GameHeaderStat.tsx) ·
[Alias counter tests](../tests/unit/games/aliasRoundCounter.test.tsx) ·
[Hat counter tests](../tests/unit/games/hatActiveTurnScreen.test.tsx)

Required props: `value: number`, short visible `label`, and full `ariaLabel`.
It is presentational: no timer, calculations, unit conversion, or live region.
Pass it to `ScreenHeader.titleAside`; the header retains one `h1` for the timer.
Alias supplies committed guesses in the current turn; Hat supplies the total
unresolved pool, including this turn's uncredited skips.

```tsx
<ScreenHeader title="0:30" titleAside={
  <GameHeaderStat value={5} label="угадано" ariaLabel="Угадано за ход: 5" />
} />
```

## WinnerCelebration

[Source](../src/shared/ui/WinnerCelebration.tsx) ·
[Burst and tie tests](../tests/unit/games/hatLeaderboard.test.tsx) ·
[Alias winner tests](../tests/unit/games/aliasFeatureScreens.test.tsx)

Required prop: `names: readonly string[]`, selected by the game's own scoring
rules. Empty input renders nothing. One name gets a winner heading; multiple
names get “Ничья” and the joint winners. Do not mount it for cooperative results
or use it to calculate who won. Mount a fresh result screen for a new game.

```tsx
<WinnerCelebration names={["Красные", "Синие"]} />
```

A burst plays on mount. The accessible medal button adds another independent
burst, capped at three simultaneous bursts. Clicks at capacity leave existing
particles untouched; completion releases only that burst's slot. Each burst
scatters 96 particles across the viewport over 1,520 ms, each with a linear
1,800 ms flight ending below the viewport. Cleanup waits 3,400 ms for the last
particle. The fixed overlay ignores pointer input. Reduced motion hides the
particles and disables their animation. There are no game callbacks.

Consumers: [Alias results](../src/games/alias/features/results/AliasResultsScreen.tsx)
and [Hat winner adapter](../src/games/hat/features/results/HatWinner.tsx).
