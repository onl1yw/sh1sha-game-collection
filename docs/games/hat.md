# Hat

Hat is a local pass-and-play team game that runs one fixed set of words through
three increasingly constrained stages. Its player-facing interface is Russian.

Hat is visible in the main game catalog by default. The shared sensitive-content
preference controls sensitive word packs inside Hat, not the game's visibility.

## Setup

- One to eight editable teams; one team is a valid cooperative game.
- Multiple Hat-local theme packs may be mixed.
- The fixed word-pool size uses 10, 30, 50, or a custom value from 5 to 100.
- A game cannot start when the selected themes contain fewer unique words than
  the requested pool size.
- Turn duration uses 15, 30, 60, or a custom value from 10 to 180 seconds.

The selected words are shuffled once and remain the master pool for the entire
game. A fresh permutation of those exact words starts every stage.

## Stages and turns

The game has exactly three stages and an unlimited number of timed turns inside
each stage:

1. Describe without saying the answer, a word with the same root, or its translation.
2. Show the answer with gestures, without speech, sounds, or written letters.
3. Give exactly one spoken word as the clue.

Teams alternate turns until the stage pool is empty. A confirmed answer awards
one point and leaves the current pool. A skipped word leaves the current turn's
queue and cannot reappear during that turn. It remains in the hat for the next
team unless accepted during review. The third completed stage ends
the game; there is no configurable score or turn limit.

## Review and remaining time

Every turn ends with a review of answered and skipped words. Answers start
enabled and skips start disabled; either may be toggled. Each enabled word
awards one point and leaves the stage pool. Disabled words award no point.

When every available word has been answered or skipped, review opens immediately,
even for a single skipped word. If skips remain disabled, confirming review
passes the unresolved words to the next team with a fresh turn budget. This
also applies to the third stage; a skip alone never finishes the stage or game.
If all skipped words are accepted but a correct claim is rejected while time
remains, the same team can resume with only the rejected answers. Accepting the
whole pool retains the existing next-stage time choice. A solo game returns to
its ready screen before the next turn. Skipping has no score penalty.

`TurnDraft.claims` stores each handled word's original `outcome` and editable
`included` flag. Queue exhaustion (`queue-empty`) is distinct from exhausting
the stage pool: review decides whether unresolved words still exist. The header
counts all words still in the hat, including this turn's uncredited skips.

The unresolved pool is shuffled after review. The card left unfinished at
timeout cannot be first for the next team if another unresolved word exists,
including rejected claims returned during review. A single remaining word
must stay in play; it is never discarded or scored automatically.

When a reviewed pool is empty before the timer expires, the team chooses:

- continue the next stage immediately with only the remaining time; or
- save the remainder as a one-time credit added to that team's next normal
  turn while the next team starts the new stage.

The choice is skipped at zero remaining time and after the final stage.

## Results and state

Multiple teams receive a score ranking and ties are supported. A one-team game
emphasizes the number of turns and active play time instead of declaring a
winner. A completed game distributes exactly `wordCount * 3` points.

Ready and stage-transition screens share `features/HatStageInstruction`: the
game-owned stage rule uses shared `GameInstruction` directly on the background.
Repeated stage counters, handoff copy, and explanatory time-choice cards are
omitted. During a turn, the header shows the timer and remaining-word count.
The review retains its score, word switches, and confirmation action.

Ready and results screens use `features/HatLeaderboard`, a thin game adapter
over shared `TeamLeaderboard`: a bounded vertical
list sorted by score with tied places, an active-team marker when applicable,
and keyboard scrolling. All teams remain reachable. Zero-point teams do not
receive leader medals. The results heading is always “Итоги”. Team results add
shared `WinnerCelebration` with a name and tappable medal; ties show all joint
leaders. See [shared contracts](../shared-game-presentation.md). A short
confetti burst plays on entry; medal presses add independent bursts, up to three
at once. Further presses at the limit leave the flying particles untouched;
each completed burst frees its own slot. Each burst emits 96 particles across
the viewport over 1.52 seconds, with a constant-speed 1.8-second flight that
ends below the viewport. Particles do not fade above the action buttons or
intercept input; the burst is removed only after its last particle exits.
Reduced-motion mode suppresses the animation.
Solo results retain their turns and play-time metrics.

Sessions intentionally remain in memory for this first release. Opening global
settings or an exit confirmation pauses an active timer; a full reload starts a
new setup.

## Content and testing

Hat keeps its own catalog under `public/games/hat/themes/`, alongside its own
schemas, loader, and validation. The initial catalog was adapted from the
checked-in Alias catalog under the same PolyForm Noncommercial terms and is now
maintained independently. No commercial word deck was copied. Enabled words
are globally unique after trimming and Russian case normalization.

Nine separately selectable curated packs add 1,637 words for the three-stage
loop. See [Curated word packs](../word-packs.md) for the editorial method,
difficulty limits, and source attribution.

Automated coverage includes setup validation, deterministic pool selection,
turn-local skip exclusion, skipped-word review, reducer transitions, time credits,
single-team play, catalog integrity, timer pausing, swipe interactions, and the
complete three-stage score invariant.
