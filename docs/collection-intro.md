# Collection intro

[Screen](../src/features/game-collection/GameCollectionScreen.tsx) ·
[Positioning hook](../src/features/game-collection/useCollectionIntro.ts) ·
[Gesture settling](../src/features/game-collection/useIntroSnap.ts) ·
[Gesture tests](../tests/unit/collectionIntroSnap.test.tsx) ·
[Interaction tests](../tests/unit/gameCollectionScreen.test.tsx) ·
[Host-flow tests](../tests/unit/appSettingsFlow.test.tsx)

`GameCollectionScreen` accepts `showIntro` (default `true`) alongside its game
items and host callbacks. The host keeps this flag in memory: a fresh site load
shows the intro, while returning from a game uses the regular compact header.
Opening settings keeps the current collection and scroll position mounted.

The intro preserves the original heading font and natural word wrapping. It
starts with centered lines in the middle of the viewport, then moves into a
left-aligned sticky header. Individual inline word spans are grouped by their
rendered lines and translated together, interpolating alignment without a text
reflow or a discrete `text-align` switch. The compact returning header is also
left-aligned.
The spacer keeps document height stable throughout the movement. ResizeObserver
remeasures heading and bar geometry; a passive scroll listener updates its
translation at most once per animation frame. The hook cleans up observers,
listeners, pending frames, and inline styles on unmount or disable.

`useIntroSnap` watches passive touch/wheel input and scrolling keys. After a
gesture settles for 120 ms (and the finger is released), movement of at least
80 px completes the intro; on short viewports the threshold is 18% of the
distance to the games instead. A shorter gesture returns to the starting end.
Upward gestures use the same threshold from the game-list boundary. It never
prevents native input, changes focus, or snaps ordinary scrolling beyond the
intro. Programmatic scrolling does not arm it, and its own completion scroll
cannot retrigger it. Pending timers and listeners are removed on cleanup.

The bottom chevron uses the shared `Button`, with an accessible label and an
`aria-controls` target. Activation moves keyboard focus to the game list and
smoothly scrolls it below the sticky header. Reduced-motion preferences disable
the chevron bounce and use immediate scrolling instead. GitHub and settings
remain in the existing toolbar.

This behavior belongs to the collection feature, not to the shared AppBar or
individual games. No persistent preference or game storage is changed.
