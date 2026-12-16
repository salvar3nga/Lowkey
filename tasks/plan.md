# Implementation Plan: Secret Missions, V1

Source spec: [SPEC-secret-missions.md](../docs/specs/SPEC-secret-missions.md). Task details and progress: [todo.md](todo.md).

## Overview

A web app where each player gets a secret target and task on their own phone. The plan first gets a live lobby onto real phones, then adds the round one action at a time, then finishes languages and cleanup.

## Architecture decisions

- **Pure rules, thin shell.** `games/secret-missions/` takes a state and returns a new one. The room stores state, checks permissions and sends messages.
- **One handover function.** Elimination and leaving both move a mission to the hunter. Only elimination adds a point.
- **The server builds a view per player.** One function turns room state into what a given player may see. Secrecy is enforced and tested there, and nowhere else.
- **Send the whole view after every change.** Rooms hold at most 20 players, so sending differences is not worth the complexity. A reconnect is then the same as any other update.
- **Menu text is typed from the first screen.** English comes first. German is added later without touching screens.

## Dependencies

```
scaffold ─ test tooling ─ protocol + room ─ lobby screens ─ reconnect ─ first deploy
                               │
loop rules ────────────────────┴─ start + mission ─ elimination ─ results ─ leaving
                                                                              │
                                         task languages ─ German ─ expiry ─ final check
```

## Order

| Phase | Tasks | Ends with |
|---|---|---|
| 1. Live lobby | 1 to 6 | Real phones join the same room |
| 2. The round | 7 to 11 | A full round can be played in English |
| 3. Finish | 12 to 15 | All success criteria in the spec are met |

Work is sequential. Each task depends on the one before it closely enough that parallel work would not help.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Phones drop the connection when locked | High | Reconnect when the app becomes visible again (task 5), test on real phones in phase 1 |
| Cloudflare test and build tooling is fiddly to set up | Medium | Do it first (tasks 1 and 2), with pinned versions |
| pnpm blocks install scripts that Wrangler and Vite need | Low | Approve those packages explicitly during task 1 |
| A mission leaks to the wrong player | High | A single view function, with a test that inspects every outgoing message (task 8) |
| German tasks are not written in time | Medium | Ship two sample tasks per language so building never waits on content |

## Needed from the owner

- A Cloudflare account, and a go-ahead before the first deploy (task 6).
- At least 20 tasks each in English and German (task 12).
- Three real phones for tasks 6 and 15.
