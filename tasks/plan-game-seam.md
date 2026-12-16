# Implementation Plan: Game seam

Source spec: [SPEC-game-seam.md](../docs/specs/SPEC-game-seam.md). Task details and progress: [todo-game-seam.md](todo-game-seam.md).

## Overview

Pass the Salt moves behind a `Game` interface, the room learns to run any game, and the lobby lists games when there is more than one. Players see no change. The work is a refactor, so the order keeps `pnpm test`, `pnpm typecheck` and `pnpm lint` green after every task.

## Architecture decisions

- **Additive first, then switch.** The interface and the Pass the Salt adapter are added without anything using them. The room switches over in one step.
- **Stub game before second game.** A fake game that exists only in tests proves the room is game-agnostic. Out of Place is not needed for that proof.
- **The room holds state it cannot read.** The game state is `unknown` to the shell. Each game's Zod schemas validate options and actions at the boundary, so the room never casts.
- **Existing tests are the safety net.** They are edited only for renamed fields and imports. A test that needs a changed assertion is a sign the behavior changed.
- **Two registries, one id.** The server lists games with their rules. The client lists games with their screens. A shared `GameId` union links them, so a game registered on one side only fails to compile.
- **No new dependency.** The client has no component-test tooling. The lobby list keeps its choosing logic in a plain function that is unit-tested, and the rendering is checked by hand.

## Dependencies

```
Game interface + adapter ─ room runs games ─┬─ old rooms reset
                                            ├─ import-boundary lint rule
                                            └─ client registry ─ lobby game list ─ final check
```

Work is sequential. Tasks 3 and 4 only depend on task 2 and could run in either order.

## Order

| Phase | Tasks | Ends with |
|---|---|---|
| 1. Server seam | 1 to 4 | The room runs a stub game, and `room/` cannot import Pass the Salt |
| 2. Client seam | 5 to 6 | The lobby lists games and the Pass the Salt screens sit behind a registry |
| 3. Close out | 7 | Success criteria checked on real phones, specs and README updated |

Checkpoints: after task 2 (the whole server proof, before any client work builds on it) and after task 6.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Task 2 changes the protocol, the room and the client together, so it is large | High | Work in this order inside it: stub-game test first, server, then the client's smallest adaptation. Run tests after each. Split into two tasks if it grows past about 8 files. |
| Typing a list of games with different option and state types | Medium | One `defineGame` helper that returns a type-erased game after the Zod parse. No `any`. If it fights back, stop and ask. |
| Moving Pass the Salt breaks a secrecy guarantee | High | The secrecy test runs for every registered game from task 2 on. |
| Rooms already stored in the old shape crash the worker | Medium | Task 3 handles it with a test. Rooms live at most 24 hours. |
| The lobby list cannot be unit-tested as rendered | Low | Pure choosing logic with tests, plus a manual check with a temporary placeholder game. No new dependency. |

## Needed from the owner

- A go-ahead before any deploy.
- Three real phones for task 7.
