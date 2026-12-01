# Collection intro

[Screen](../src/features/game-collection/GameCollectionScreen.tsx) ·
[Positioning hook](../src/features/game-collection/useCollectionIntro.ts) ·
[Scroll curve](../src/features/game-collection/collectionIntroOffset.ts) ·
[Gesture settling](../src/features/game-collection/useIntroSnap.ts) ·
[Gesture tests](../tests/unit/collectionIntroSnap.test.tsx) ·
[Interaction tests](../tests/unit/gameCollectionScreen.test.tsx) ·
[Host-flow tests](../tests/unit/appSettingsFlow.test.tsx)

`GameCollectionScreen` accepts `showIntro` (default `true`) alongside its game
items and host callbacks. The host always keeps the intro available and records
the collection's scroll offset before opening any game. On return it passes
`restoreScroll: { x, y }` in CSS pixels. After measuring the intro spacer, the
screen restores that position instantly, updates the heading before paint, and
focuses the game list without scrolling. `AppShell.focusOnMount` is disabled for
this restoration so its default focus cannot move the viewport. The restored
position does not trigger a separate animation. Opening settings keeps the current
collection and scroll position mounted.

The intro preserves the original heading font and natural word wrapping. It
starts with centered lines in the middle of the viewport, then moves into a
left-aligned sticky header. Individual inline word spans are grouped by their
rendered lines and translated together, interpolating alignment without a text
reflow or a discrete `text-align` switch. Returning from a game retains this
same layout and scroll behavior.
The spacer keeps document height stable throughout the movement. Both hooks use
the [same measured endpoint](../src/features/game-collection/collectionIntroGeometry.ts),
including page padding and the sticky header's scroll margin, so the title lands
exactly when automatic scrolling ends. ResizeObserver
remeasures heading and bar geometry; a passive scroll listener updates its
translation at most once per animation frame. The hook cleans up observers,
listeners, pending frames, and inline styles on unmount or disable.

The title follows one continuous approach curve across the full scroll distance,
reaching 8 CSS pixels above its resting position at 90% progress, then
returning to zero at 100%. The offset depends only on scroll position, so it
pauses with the gesture, retraces on reverse scrolling, and finishes with the
automatic settling scroll. There is no timer or animation after scrolling stops.
Small viewports cap the overshoot at 5% of title travel; reduced motion uses
linear positioning without overshoot. See the [curve tests](../tests/unit/collectionIntroOffset.test.ts).

`useIntroSnap` watches passive touch/wheel input and scrolling keys. After a
gesture settles for 70 ms (and the finger is released), movement of at least
80 px completes the intro; on short viewports the threshold is 18% of the
distance to the games instead. A shorter gesture returns to the starting end.
Upward gestures use the same threshold from the game-list boundary. It never
prevents native input, changes focus, or snaps ordinary scrolling beyond the
intro. Programmatic scrolling does not arm it, and its own completion scroll
cannot retrigger it. Pending timers and listeners are removed on cleanup.

Automatic movement uses [a 520 ms scroll animation](../src/features/game-collection/animateIntroScroll.ts)
with quintic easing, zero speed and acceleration at both ends. New wheel, touch,
or scrolling-key input cancels it immediately; unmount also cancels its pending
frame. Hiding the collection for settings also stops movement. The hook returns
the same scroll action for the bottom chevron, so both
entry points share the endpoint and timing. Reduced motion jumps immediately.

The bottom chevron uses the shared `Button`, with an accessible label and an
`aria-controls` target. Activation moves keyboard focus to the game list and
smoothly scrolls it below the sticky header. Reduced-motion preferences disable
the chevron bounce and use immediate scrolling instead. GitHub and settings
remain in the existing toolbar.

This behavior belongs to the collection feature, not to the shared AppBar or
individual games. No persistent preference or game storage is changed.
