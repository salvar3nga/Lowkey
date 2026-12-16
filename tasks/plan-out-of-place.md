# Implementation Plan: Out of Place

Source spec: [SPEC-out-of-place.md](../docs/specs/SPEC-out-of-place.md). Task details and progress: [todo-out-of-place.md](todo-out-of-place.md).

## Overview

The game seam exists, so this is the first real test of it. The plan first moves shared pieces out of Pass the Salt without changing it, then writes the game's rules and content as pure code, then registers the game with the smallest playable client, and only then adds the place list, the timer and the look.

## Architecture decisions

- **Shared pieces move first, with no behavior change.** `shuffle`, the draw-without-repeat logic, the flip mat and the new-round button are extracted while only Pass the Salt uses them. Its tests and screens are the proof nothing changed.
- **Pure rules before wiring.** The deal, the spy limits, the per-player view and the place content are plain functions with tests. Nothing about rooms or sockets is needed to prove them.
- **A thin playable slice before the details.** Task 4 ends with a round you can play: options, the card, the reveal. The place list, the timer and the colour come after, one at a time, each visible on its own.
- **Time is a parameter.** `Game.start` receives the current time like it receives randomness, so tests control the end time and the rules stay pure.
- **Crossings never reach the server.** They live in the phone's `localStorage` under the room and round. There is nothing to leak and nothing to migrate.
- **Registering a game breaks the build until every list has it.** The server list, the client list, the menu text and the view type all fail to compile without an entry. That is the seam doing its job, and it forces task 4 to include a bare client.

## Dependencies

```
shared helpers + time ─┐
shared client pieces ──┴─ rules and content ─ game registered, bare client ─┬─ place list ─┐
                                                                            └─ timer ──────┴─ ink and polish ─ final check
```

Work is sequential. Tasks 5 and 6 only depend on task 4 and could run in either order.

## Order

| Phase | Tasks | Ends with |
|---|---|---|
| 1. Groundwork | 1 to 2 | Pass the Salt unchanged, with shared pieces ready |
| 2. The game | 3 to 4 | A round of Out of Place can be played: options, card, reveal |
| 3. The details | 5 to 7 | Place list, timer and look are in |
| 4. Close out | 8 | Success criteria checked on real phones, docs updated |

Checkpoints: after task 2 (Pass the Salt looks and plays the same), after task 4 (first playable round, the best moment to play it with people), and after task 7.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Extracting the mat changes how Pass the Salt looks or behaves | Medium | Screenshot the card face up and face down before and after. The card's turn-back rules (10 seconds, locked phone) are the behavior to check. |
| Task 4 spans server, protocol, menu text and a first client | High | Work in this order inside it: server tests first, then the game, then the smallest client. Split in two if it passes about 8 files. |
| Adding `now` to `start` breaks callers | Low | Task 1 does only that and the type checker lists every call site. |
| Thirty places per language is a lot of writing | Medium | Written in task 3 so building never waits on it. The owner edits them later. |
| Long German place names overflow on a small phone | Low | Checked in task 7 on a narrow window. |
| `localStorage` is unavailable, for example in some private modes | Low | The list still works in memory. A failure to save is not an error. |
| A spy's view leaks the place | High | A test that searches a spy's whole serialized view for the place name, in both languages, from task 3 on. |

## Needed from the owner

- A look at the places before the first dinner.
- A go-ahead before any deploy.
- Three real phones for task 8.
