# Tasks: Game seam

Every task also needs `pnpm test`, `pnpm typecheck` and `pnpm lint` to pass. Sizes: S is 1 to 2 files, M is 3 to 5, L is more. Plan: [plan-game-seam.md](plan-game-seam.md).

## Phase 1: Server seam

- [x] **1. Game interface and Pass the Salt as a Game** (M)
  - Done when: `src/games/game.ts` defines `Game` and a `defineGame` helper; Pass the Salt exports a `Game` whose options are `{ language }` and whose memory holds the used task ids; `gameId` exists in `protocol.ts`; nothing else uses them yet.
  - Verify: unit tests for the adapter: `start` deals missions, `viewFor` shows a player only their own mission, `act` handles a catch, `leave` hands the mission over. The existing rules tests pass unchanged.
  - Files: `src/games/game.ts`, `src/games/index.ts`, `src/games/secret-missions/index.ts`, `src/games/secret-missions/index.test.ts`, `src/shared/protocol.ts`

- [x] **2. The room runs any game** (L, see risks in the plan)
  - Done when: `RoomState` holds the game id, its opaque state and a memory per game; `start` carries a game id and options; one `action` message replaces `caught`; `RoomView` carries the game's view; the room and view code no longer name missions; the client sends the new messages and reads the new view with the same screens.
  - Verify: a stub game, registered only in tests, goes through start, action, end and new-round. A host plays the stub and then Pass the Salt in one room and each keeps its own memory. The secrecy test inspects every message for every registered game. Existing room tests pass with edits only for renamed fields. `pnpm dev` with two windows: a full Pass the Salt round still works.
  - Files: `src/shared/protocol.ts`, `src/room/lobby.ts`, `src/room/view.ts`, `src/room/room.ts`, `src/room/room.test.ts`, `src/client/useRoom.ts`, plus the client files that read the old view fields
  - Depends on: 1

### Checkpoint: server proof

- [x] The stub-game and secrecy tests pass. Review before any client work builds on the new shape.

- [x] **3. Old rooms reset** (S)
  - Done when: a room stored in the old shape behaves as an unknown room (join and reconnect report "room not found") and the worker does not crash.
  - Verify: a test that writes an old-shape room into storage, then joins and reconnects.
  - Files: `src/room/room.ts`, `src/room/room.test.ts`
  - Depends on: 2

- [x] **4. Import boundary lint rule** (S)
  - Done when: ESLint fails if `src/room/` or `src/shared/` imports from `src/games/secret-missions/`.
  - Verify: add a temporary import and see lint fail; remove it and see lint pass.
  - Files: `eslint.config.js`
  - Depends on: 2

## Phase 2: Client seam

- [x] **5. Client registry and moved screens** (M)
  - Done when: `src/client/games/index.ts` maps each game id to its options form, running screen, results screen and accent class; the Pass the Salt screens live under `src/client/games/secret-missions/`; `App.tsx` no longer names a game; the task-language control is a shared component.
  - Verify: `pnpm dev` with two windows: lobby, mission, "I've been got", results and the German task list all behave as before.
  - Files: `src/client/games/index.ts`, `src/client/games/secret-missions/*`, `src/client/App.tsx`, `src/client/LobbyScreen.tsx`, and a shared language control
  - Depends on: 2

- [x] **6. Lobby game list** (M)
  - Done when: with one game registered, the lobby is unchanged. With two or more, the host sees a card per game (name, one line, player range); tapping selects it and shows its options and Start; nothing is preselected; other players see the waiting message. Names and one-liners exist in English and German.
  - Verify: a unit test for the pure function that decides what the lobby shows. Manual check with a temporary placeholder game registered, then removed.
  - Files: `src/client/LobbyScreen.tsx`, a game-list component, `src/client/i18n/en.ts`, `src/client/i18n/de.ts`, a test file, `src/client/styles.css`
  - Depends on: 5

### Checkpoint: client seam

- [x] Review the lobby on a phone-sized window before closing out.

## Phase 3: Close out

- [ ] **7. Final check and docs** (S)
  - Done when: every success criterion in the spec is checked; a full Pass the Salt round works on three real phones in both languages; the README project structure matches; the Secret Missions spec's deferred "second game" line is updated; the delta spec's status is `implemented`.
  - Verify: manual check on real phones; `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`.
  - Files: `README.md`, `docs/specs/SPEC-secret-missions.md`, `docs/specs/SPEC-game-seam.md`
  - Depends on: 3, 4, 6
  - Status: docs prepared on 2026-12-16 (README, the Secret Missions spec, the success criteria). Left: the three-phone check, then set the delta spec's status to `implemented`.
