# Spec Delta: Game seam

Status: approved on 2026-12-16
Module: `game-seam` in [capability-map.md](capability-map.md)
Original: [SPEC-secret-missions.md](SPEC-secret-missions.md)

## Objective

Lowkey is meant to be a collection of games. Today the room is tied to Pass the Salt: the stored state, the per-player view, the messages and the client screens all name missions. This change puts Pass the Salt behind a game interface so a second game can be added without touching the room.

It also adds a game list to the lobby, so a host can pick which game to play each round.

For players, Pass the Salt plays exactly as before. The change is done when a second game can be added by writing that game and registering it, with no edits to the room's code.

The original spec deferred this: "A second game or a game framework: waits until there is a second game." Out of Place is that second game, so the wait is over.

## Current behavior

See the "Game rules" and "Project structure" sections of the original spec. The parts that change:

| Where | Today |
|---|---|
| `src/room/lobby.ts` | `RoomState.round` is a Secret Missions `Round`. The phase is derived from it. `usedTaskIds` is Pass the Salt's memory. |
| `src/room/view.ts` | `viewFor` builds `mission`, `isOut` and `results` for every player. |
| `src/shared/protocol.ts` | `start` carries a task `language`. `caught` is a top-level message. `RoomView` has the mission fields. |
| `src/room/room.ts` | Calls `startRound`, `eliminate` and `leave` from the game directly. |
| `src/client/` | `App.tsx` renders the Pass the Salt screens and its CSS class directly. The lobby has a task-language picker. |

## New behavior

### What the shell keeps

The shell is everything both games share: creating and joining rooms, the host, tokens and reconnecting, leaving, the 3 to 20 player limits, the 24-hour expiry, and the room states `lobby → running → ended → lobby`. Start, end and new round keep their permission rules (host only, in the right state).

### What a game owns

- Its options for a round, such as language, spy count or timer.
- Dealing a round from the player list and those options.
- What each player may see during a round and in the results.
- Its own actions during a round, if it has any. Pass the Salt has one ("I've been got"). Out of Place has none.
- What happens when a player leaves mid-round.
- Its own memory across rounds in the same room. Pass the Salt uses this to skip tasks already dealt.

### The interface

A sketch to show the shape. The plan settles the exact types.

```ts
export interface Game<Options, State, View, Action> {
  id: GameId;
  options: z.ZodType<Options>;
  actions: z.ZodType<Action>;
  start(players: PlayerId[], options: Options, memory: Memory, random: Random): Started<State>;
  viewFor(state: State, playerId: PlayerId, phase: Phase): View;
  act(state: State, playerId: PlayerId, action: Action): State;
  leave(state: State, playerId: PlayerId): State;
}
```

- `start` can refuse. For example, Out of Place will refuse two spies in a four-player room.
- `viewFor` is the only way a game's state reaches a phone. The room never sends game state itself.
- Games are pure, like the rules today. Randomness is passed in.

### The room's stored state

`RoomState` holds the chosen game's id, its opaque state, and a memory per game id. The room never looks inside the state. A host can play Pass the Salt in one round and another game in the next. Each game keeps its own memory.

### Messages

- `start` carries the game id and that game's options. The id is a plain string that the room looks up in the server's game list, so an unknown id is refused with `invalid-message`. The room validates the options with the game's own schema.
- An action sent when no round is running is refused with `round-not-running`. Before this change it was `no-mission`, which is a Pass the Salt reason the shell should not use.
- A single `action` message replaces `caught`. The room validates its payload with the game's schema.
- `end`, `new-round` and `leave` do not change.
- `RoomView` keeps the shell fields (code, you, players, phase) and carries the game's view as one field: the game id plus that game's view.

### Client

- A client registry maps each game id to its parts: the lobby options form, the screen shown while running, and the results screen. The existing Pass the Salt screens move behind it.
- The per-game accent class comes from the registry, not from a hardcoded name in `App.tsx`.
- Game names and one-line descriptions are in the menu text, in both languages. The names themselves ("Pass the Salt", "Out of Place") are not translated.

### Lobby game list

- Only the host sees it, because only the host chooses.
- With one registered game, there is no list. The lobby looks and works as it does today.
- With two or more, the host sees one card per game: name, one line, and player range. Tapping a card selects it and shows that game's options and the Start button. Nothing is preselected.
- Everyone else sees the same waiting message as today. A guest who joins through an invite link or room code goes straight into that room and waits for the other players. They never see the list.

### Old rooms

Rooms stored in the old shape are treated as unknown rooms: joining them or reconnecting to them shows "room not found". The worker must not crash. The owner accepted this on 2026-12-16 because rooms live at most 24 hours.

In practice, an old room is recognised by the fields it kept at the top level (`round`, `usedTaskIds`). An old room that never played a round has the same shape as a new one, so it keeps working.

## Tech stack

No change. No new dependency.

## Commands

No change. See the original spec.

```
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## Project structure

```
src/
  games/
    game.ts                 The Game interface and shared types. Imports nothing from room/ or client/.
    index.ts                The list of server-side games
    secret-missions/
      index.ts              Pass the Salt as a Game
      rules.ts, tasks.*.ts  Unchanged, unless a rename is needed
  room/                     Shell only: players, host, connections, storage. Knows Game, not any game.
  client/
    games/
      index.ts              Client registry: id → screens and options form
      secret-missions/      MissionScreen, ResultsScreen, options form (moved)
  shared/                   Shell messages, plus the game id list
```

## Code style

Same as the original spec. One addition: game ids are a literal union, so a typo is a compile error.

```ts
export const gameId = z.enum(['secret-missions']);
export type GameId = z.infer<typeof gameId>;
```

## Testing strategy

| Level | Covers |
|---|---|
| Unit (rules) | The existing rules tests pass unchanged. |
| Integration (room) | The existing room and worker tests pass, with edits only for renamed fields or imports. New tests use a stub game registered only in tests: it can be started, acted on, ended and restarted through the room, with no Pass the Salt code involved. A host plays the stub game and then Pass the Salt in one room, and each keeps its own memory. |
| Secrecy | One test, run for every registered game, inspects every message sent during a running round and fails if one contains another player's secret. |
| Compatibility | A room stored in the old shape behaves as an unknown room. |
| Client | The lobby shows no list with one game and one card per game with two or more. |
| Manual | A full Pass the Salt round on three phones looks and plays as before. |

## Boundaries

- **Always:** run tests, typecheck and lint before calling a task done; keep game rules pure; add menu text in both languages.
- **Ask first:** adding a dependency; deploying; adding an ESLint rule beyond the import restriction below.
- **Never:** let `src/room/` or `src/shared/` import from a specific game; send game state to a phone by any path except `viewFor`; delete or weaken an existing test to make the refactor pass; commit without being asked.

## Success criteria

- [x] `pnpm test`, `pnpm typecheck` and `pnpm lint` pass, and no existing test was deleted or loosened. (Two expected error reasons changed, see "Messages".)
- [x] A lint rule fails the build if `src/room/` or `src/shared/` imports from `src/games/secret-missions/`.
- [x] The stub-game test passes: the room runs a game it has never heard of.
- [x] The secrecy test passes for every registered game.
- [x] A host can play one game, then another, in the same room, and each keeps its own memory.
- [x] With one game registered, the lobby is unchanged. With two, the host sees a card for each and cannot start before choosing one. (Two games checked in a browser with a temporary placeholder.)
- [x] A room in the old stored shape shows "room not found" and does not crash the worker.
- [ ] A full Pass the Salt round on three real phones works as before, in both languages. Waiting for the owner.

## Out of scope (deferred)

- Guests seeing the game list in the lobby: only the host chooses, so it is read-only noise for now. (Since 2026-12-17 guests see the game the host picked, though not the list.)
- A showcase of the games on the home screen: a separate small change after the seam.
- A "how to play" screen per game: Galera has one and it is a good idea, but it is a separate change. (Added on 2026-12-17 as a "How to play" disclosure in the lobby and during a round.)
- Remembering the last game played in a room. (Added on 2026-12-17: the room keeps it, and the host's phone keeps each game's last settings.)
- Scores shared across games: the table decides winners.
- Data migration for old rooms: they reset.
- A shared client/server game registry: two small lists keep client code out of the worker bundle. The game id links them.

## Decisions

- **Content language** is a game option. Games that have text reuse one shared form control. A game without text does not carry it. Agreed 2026-12-16.
- **Error reasons:** a game refuses with a reason from a typed list that the shell includes. Agreed 2026-12-16.

- **Home screen game list:** a showcase only (cards that explain each game, no choosing). It is its own later change, not part of this one. The host still picks the game in the lobby. Agreed 2026-12-16.

## Open questions

None.
