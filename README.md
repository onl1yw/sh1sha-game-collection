# sh1sha's game collection

[![CI](https://github.com/onl1yw/sh1sha-game-collection/actions/workflows/ci.yml/badge.svg)](https://github.com/onl1yw/sh1sha-game-collection/actions/workflows/ci.yml)
[![PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-yellow.svg)](LICENSE)

A mobile-first collection of local pass-and-play games for groups sharing one
phone. No registration, server, or in-game advertising.

**Demo:** <https://games.sh1sha.ru/>

The collection includes Spy, Mafia, Alias, and Hat. Spy provides classic and
alternative-word modes, fair role assignment, session recovery, and an
extensible theme catalog. Mafia supports a human-host reference by default and
optional phone hosting, editable role sets, offline night narration, private
role dealing, night actions, voting, and multiple win conditions. Alias supports
editable teams, mixed word themes, timed explanation rounds, reviewable scoring,
and two victory modes.
Hat reuses one fixed word pool across description, gesture, and one-word stages
with unlimited alternating team turns.

Repository and contributor documentation is in English. The current game
interfaces and bundled game content are intentionally Russian; every game owns
its player-facing locale.

## Why this repository exists

This project is designed as a contribution-friendly platform for small party
games. Each game lives in an independent module with its own rules, state,
storage, and interface. The platform discovers these modules automatically and
displays them in a shared catalog.

```text
src/games/spy/       self-contained Spy module
src/games/mafia/     self-contained Mafia module
src/games/alias/     self-contained Alias module
src/games/hat/       self-contained Hat module
src/app/             shell, settings, and game registry
src/shared/ui/       reusable controls and setup components
src/shared/hooks/    catalog loading, timers, and interaction lifecycle
src/shared/lib/      pure formatting and metadata helpers
src/shared/infrastructure/ shared HTTP and catalog adapters
public/games/spy/    Spy theme catalogs in JSON
public/games/alias/  Alias word catalogs in JSON
public/games/hat/    Hat word catalogs in JSON
```

Adding a game means adding its own directory; the central router and menu do not
need to change. The selected game is loaded lazily in a separate chunk.

## Reusable building blocks

Before adding controls or copying code from a game, check the
[shared-module catalog](docs/shared-modules.md). It lists available modules,
their inputs and ownership boundaries, examples, source files, and tests.
The [`src/shared` guide](src/shared/README.md) explains the folder structure;
the [UI reference](docs/ui-components.md) covers visual and accessibility behavior.

Alias and Hat share team setup, duration controls, pack selection, swipe cards,
leaderboards, rule displays, winner celebrations,
countdowns, and flat-catalog loading. Spy also uses shared HTTP transport and
pack presentation helpers. Import shared modules directly; they do not need a
game descriptor or registry entry.

Every new shared component, hook, helper, or adapter must be described in the
catalog in the same pull request. Keep the documentation current when its
public contract changes.

## Getting started

Requires Node.js 22.13+ and npm 10+.

```bash
npm ci
npm run dev
```

Run the full validation gate before opening a pull request:

```bash
npm run check
```

It checks architecture boundaries, the 300-line file limit, theme catalogs,
ESLint, the unit test suite, TypeScript, and the production build.

## Contributing

We welcome:

- bug fixes and accessibility improvements;
- new self-contained games;
- new themes and edits to existing catalogs;
- reusable UI components;
- tests and documentation.

Start with [CONTRIBUTING.md](CONTRIBUTING.md). For a substantial new game, open
an issue from the provided template first so that its game loop and module
boundaries can be agreed on before implementation.

Agent-assisted contributions are welcome. Give the agent [AGENTS.md](AGENTS.md)
as its repository contract and follow the
[first-contribution walkthrough](docs/first-contribution.md). A minimal new game
module can be created explicitly with:

```bash
npm run create:game -- --id alias --title "Alias"
```

The repository does not ship a sample or test game in the catalog. The command
creates a real module only when a contributor runs it.

- [Adding a game](docs/adding-a-game.md)
- [Adding a theme](docs/adding-a-theme.md)
- [Curated word packs](docs/word-packs.md)
- [Word pack difficulty](docs/word-difficulty.md)
- [Your first contribution](docs/first-contribution.md)
- [Architecture](docs/architecture.md)
- [Shared-module catalog and examples](docs/shared-modules.md)
- [UI components](docs/ui-components.md)
- [Spy theme format](docs/theme-format.md)
- [UI guidelines](docs/ui-guidelines.md)

## Core guarantees

- a game's domain does not depend on React or browser APIs;
- games do not import one another's internals;
- the platform does not import specific games;
- each game has its own storage namespace and schema version;
- JSON themes are validated before the build;
- one invalid catalog cannot break every other catalog;
- a recovered secret role is never restored in a revealed state;
- the interface respects `prefers-reduced-motion`.

## License

The code is available under the
[PolyForm Noncommercial License 1.0.0](LICENSE). Noncommercial use, copying,
modification, and distribution are permitted as long as the license and the
attribution statement in [NOTICE](NOTICE) are preserved.

Third-party dependency and content licenses are listed in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). All three files are included
in production artifacts automatically.

Commercial use is prohibited. Different terms require permission from every
rights holder whose code or content would be affected.

Because of this restriction, the project is **source-available**, not open
source under the formal Open Source Definition. The original author is
**sh1sha**.
