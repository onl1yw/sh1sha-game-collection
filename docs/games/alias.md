# Alias

Alias is a phone-hosted word-explanation game for one to eight teams. One
person holds the phone and explains the visible word without saying it. The
team confirms guessed words with the check button or a right swipe; an
unexplainable word can be skipped with the explicit button or a left swipe.

Player-facing copy and bundled word packs are intentionally Russian. Code,
tests, and contributor documentation remain English.

## Implemented scope

- one to eight editable teams with unique names;
- a supported one-team cooperative or two-player mode;
- simultaneous selection of multiple word themes;
- 15, 30, and 60 second presets plus a custom 10–180 second timer;
- free skips or a one-point penalty for every skipped word;
- victory by target score or by the highest score after a fixed number of
  rounds per team;
- a stable ready screen before every timed round;
- an accessible correct button, explicit skip button, and touch/mouse swipe;
- post-round review where every word can be included or excluded with a
  switch before scoring;
- automatic team rotation, score keeping, ties, and final results.

Active sessions are intentionally in memory for this first version. Opening
collection settings does not unmount the game and pauses an active round timer,
but a full reload starts a new Alias setup. A versioned recovery format should
be introduced before adding resume metadata to `gameModule.ts`.

## Game loop

```text
setup teams, themes, timer, scoring, and victory
→ active team receives the phone
→ tap Ready
→ explain, confirm, or skip until time expires
→ review every seen word
→ apply score
→ next team or final results
```

In points mode the game ends immediately after a team reaches the target. In
rounds mode, “rounds” means rounds **per team**: every team receives the same
number of turns before the final ranking. One-team games therefore end when
that team reaches the target or completes its configured rounds.

When every word in the selected deck has been shown, the deck is reshuffled.
The first word of the new cycle cannot repeat the final word of the old cycle.

After a timed round, the unplayed remainder is shuffled before the next team
receives it. The unfinished card stays in the deck but cannot be first when
another word is available. If no different word remains in the cycle, a fresh
full cycle starts with a different card. The exclusion also covers matching
words from different selected packs. An unfinished card is not recorded as a
skip and carries no penalty. Shuffling happens on review confirmation, after
any accepted swipe has completed, so expiry during animation uses the final
cursor. A one-word deck necessarily repeats its only card.

## Scoring

Every enabled review item is worth `+1`. A disabled item is worth `0` when
skips are free and `-1` when the skip penalty is enabled. The post-round review
is authoritative, so an accidental press or ambiguous guess can be corrected
before the score changes.

## Screen presentation

Ready screens show the team name, a shared `GameInstruction` on the background,
and a scrollable `TeamLeaderboard`. Only rounds mode shows progress, computed
from the active team's completed rounds (for example, “Раунд 2 из 3”). Points
mode has no unbounded round counter.

The active header pairs the timer with a `GameHeaderStat` showing guesses in
this turn. It counts only committed `correct` entries, after the card exit
animation. Skips never subtract from this counter, even with penalties enabled;
review still shows the signed score, editable switches, and the penalty note.
The counter resets when the next turn begins.

The results heading is “Итоги”. Competitive games use `WinnerCelebration` and
the same leaderboard as ready screens. Games own the leader IDs; zero and
negative winning scores remain valid, and ties share the same ranking place.
Fresh ready screens have no leader medals. A solo game shows its formatted
score without declaring a competitive winner.

Presentation contracts and examples live in
[Shared game presentation](../shared-game-presentation.md). Integration coverage:
[screen states](../../tests/unit/games/aliasFeatureScreens.test.tsx) and
[turn counter, penalties, and review](../../tests/unit/games/aliasRoundCounter.test.tsx).

## Theme catalog

Alias owns its content under `public/games/alias/themes/`; it never imports
Spy internals or reads Spy files at runtime or in tests. The adapted packs were
seeded from the checked-in Spy vocabulary and are maintained independently as
Alias-owned flat explanation decks. Cinema, Physics, and Mathematics are
original Alias packs. No list was copied from a commercial Alias deck.

Nine additional, separately selectable curated packs add 1,637 words. Their
selection method, game-specific adaptations, and source attribution are in
[Curated word packs](../word-packs.md).

`manifest.json` controls order, enablement, and sensitivity. Each theme file is:

```json
{
  "schemaVersion": 1,
  "id": "cinema",
  "name": "Кино",
  "description": "Фильмы, профессии, жанры и всё вокруг экрана",
  "words": ["Режиссёр", "Актёр", "Сценарий"]
}
```

A checked-in theme must contain at least ten non-empty, case-insensitively
unique words. Politics and psychoactive-substance packs are marked sensitive
in the manifest and follow the collection preference. Run
`npm run validate:themes` after changing any pack.
Editor schemas live in `schemas/games/alias/`.

## Architecture

```text
src/games/alias/
  domain/           setup constraints, deck, scoring, victory, theme parser
  app/              reducer, module-local actions, screen router, repository port
  features/         setup, ready, timed round, review, and result screens
  infrastructure/   HTTP implementation of the theme repository
```

The domain has no React or browser APIs. Feature screens do not import
infrastructure. The composition root creates the repository and the host
discovers `gameModule.ts` automatically.

## Testing

Focused tests cover deck construction, setup validation, both victory modes,
free and penalized skips, post-round corrections, team rotation, the complete
catalog, and lazy module loading. Before contributing, run:

```bash
npm run check
```
