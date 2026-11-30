# Shared building blocks

Start with the [shared-module catalog](../../docs/shared-modules.md) before
adding another component or copying code from a game. It lists the available
APIs, examples, consumers, and tests.

| Directory | Responsibility |
| --- | --- |
| `ui/` | Reusable controls, screen chrome, word cards, and setup fields, with adjacent CSS modules. |
| `hooks/` | React lifecycle: catalog loading, countdowns, and card-animation coordination. |
| `lib/` | Pure formatting, difficulty metadata validation, and sorting. |
| `infrastructure/` | Generic HTTP JSON transport and flat-catalog loading with injected game parsers. |

These are ordinary TypeScript imports. They do not have `gameModule.ts`
descriptors and are not added to the game registry. Shared code must not import
a game, a platform feature, or `src/app`.

Every new shared component, hook, helper, or adapter must be documented in the
catalog in the same pull request. Describe its purpose, public inputs and
callbacks, defaults and units, ownership boundaries, and a usage example; link
its source and tests. Update the entry when its contract changes.

See [UI contracts](../../docs/ui-components.md) for visual behavior and
[contribution rules](../../CONTRIBUTING.md) for the required checks.
