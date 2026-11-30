# Platform architecture

## Goal

`sh1sha's game collection` is a static, mobile-first platform for local games
played on one device. Each game ships as its own compile-time module, while the
platform is responsible only for the catalog, shared preferences, and visual
primitives.

The application does not load remote plugins at runtime. Keeping every module in
the build makes the static artifact predictable and lets CI validate every
contribution before release.

## Dependency map

```text
app + platform features ──> GameModule contract <── games/* module boundary
          │                                            │
          v                                            v
      shared/ui                              game app -> game domain
                                                    ^
                                                    │
                                          game infrastructure
```

```text
src/
  app/                       platform shell and registry
  features/
    game-collection/         game catalog
    settings/                shared preferences
  games/
    spy/
      gameModule.ts          small descriptor
      SpyGame.tsx            root and lazy entry point
      app/                   state, commands, ports, and router
      domain/                pure game rules
      features/              game screens
      infrastructure/        storage, randomness, and theme loading
    mafia/                    independent roles, narration, voting, and night game
    alias/                    independent team, timer, scoring, and word game
    hat/                      fixed-pool, three-stage team word game
  shared/ui/                 shared visual primitives and word-game controls
  shared/hooks/              catalog, countdown, and animation lifecycle
  shared/lib/                pure display and metadata helpers
  shared/infrastructure/     HTTP JSON transport and flat-catalog orchestration
```

## Platform

`src/app/gameModule.ts` defines the stable module API. A descriptor contains an
ID, catalog-card copy, a Lucide icon, optional catalog visibility and resume
state, and an asynchronous `load` function for the root component.

`src/app/gameRegistry.ts` discovers `src/games/*/gameModule.ts`
automatically and validates the API version, the match between module ID and
directory name, and ID uniqueness. The game implementation itself is loaded
lazily in a separate chunk.

A new module is not registered manually in `App.tsx`. This reduces conflicts
between concurrent pull requests.

## Game boundary

A game owns all of its concepts:

- rules and round types;
- screen state machine and commands;
- DTOs, migrations, and storage keys;
- game content and its schemas;
- screens and game-specific messages.

The platform passes only `GameHostProps`: shared preferences, a paused flag, a
return action, and an action that opens settings. Timed games suspend gameplay
while that flag is set. Shared preferences currently expose
sensitive-content visibility, sound enablement, and sound volume. The settings
screen is layered over the active route so opening it does not unmount a game's
in-memory state. The platform does not inspect that state.

Games do not import one another. Even when several games use concepts such as
teams, themes, players, or rounds, their models remain separate until real
repeated use proves a shared contract.

## Layers inside a game

### `domain`

Pure TypeScript rules with no React, DOM, `fetch`, or `localStorage`. This
layer can be tested in Node without a browser environment.

### `app`

State, reducer or state machine, commands, and ports for external dependencies.
This layer depends on its own domain but does not instantiate browser adapters.

### `infrastructure`

Port implementations for persistence, migrations, JSON loading, and
randomness. Concrete implementations are assembled only in the game's provider
or composition root.

### `features`

Screens and small UI components. They receive data and callbacks through props,
use `shared/ui`, and do not access infrastructure directly.

## Shared modules

`src/shared/ui` contains reusable visual primitives and presentation components
with small structural contracts, such as word text and pack display metadata.
`src/shared/hooks` owns catalog, countdown, and animation lifecycle. Shared code
does not import the platform or any game and does not implement game rules,
scoring, or persistence. Alias and Hat reuse setup fields, word-card controls,
and lifecycle hooks; their domain models and state machines remain separate.

`src/shared/infrastructure` provides generic JSON transport and flat-catalog
loading. Game adapters inject their parsers, directories, and catalog messages.
Spy reuses JSON transport while retaining its grouped schema and structured
error reporting. Concrete adapters still belong in composition roots, never
in domain or game UI. No architecture checks are relaxed for shared adapters.

The [shared-module catalog](shared-modules.md) links APIs, examples, source, and
tests. The [UI reference](ui-components.md) describes visual behavior. Every new
shared module must be documented in the catalog in the same PR; update its
entry when the contract changes.

## Game content

Public JSON themes live in `public/games/spy/themes`. Catalog metadata
(`enabled`, `sensitive`) is separate from the strict game-theme model. An
invalid file is excluded without breaking the remaining themes.

Schemas live in `schemas/games/spy`. Local packs in `.local-themes` are
excluded from Git and from the production build.

Alias owns a separate flat word catalog under `public/games/alias/themes`.
Concepts adapted from Spy are copied into Alias-owned files rather than read
through another game's runtime boundary. Its Cinema, Physics, Mathematics, and
adapted packs are validated by the same repository gate.

Hat keeps another flat catalog under `public/games/hat/themes`, with editor
schemas in `schemas/games/hat`. Its initial files were adapted from the
checked-in Alias catalog under the same project license and are maintained as
an independent snapshot: Hat does not read Alias files at runtime or in tests.
Hat's validator uses the Hat domain parser and additionally requires enabled
words to be globally unique after trimming and Russian case normalization.

## Persistence

The platform gives each game scoped storage and automatically prefixes its keys
with `sh1sha-games:<game-id>`. A game sees relative keys only, so it cannot
accidentally overwrite another module's state.

Spy stores its session and fair-assignment history separately. Its single
legacy adapter migrates old `spy-game:*` keys into the new namespace. CI
forbids direct access to browser storage from game code. Migrations must be
covered by round-trip tests. Infrastructure adapters handle quota and access
errors. A revealed secret role is never persisted as revealed.

## Automated boundaries

`npm run check:architecture` parses static and dynamic imports with the
TypeScript AST and verifies that:

- the platform does not import concrete games;
- `shared` does not import the platform or games;
- games do not import neighboring games;
- a game's domain does not depend on React, UI, application, or infrastructure;
- game UI does not import infrastructure;
- concrete adapters are created only in a composition root;
- `gameModule.ts` does not import UI eagerly and has one dynamic entry point;
- games use only the scoped storage supplied by the platform;
- game styles use CSS Modules without `:global` and do not leak into the shell;
- every game directory contains exactly one `gameModule.ts`.

In addition, `npm run check:size` rejects files longer than 300 lines.

## Extending the platform

- new game: `docs/adding-a-game.md`;
- new Spy theme: `docs/adding-a-theme.md`;
- first contribution or agent-assisted workflow: `docs/first-contribution.md`
  and `AGENTS.md`;
- shared-component rules: `docs/ui-components.md`.

Every extension must pass `npm run check` before a pull request is opened.
