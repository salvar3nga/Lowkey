# Tasks: Secret Missions, V1

Every task also needs `pnpm test`, `pnpm typecheck` and `pnpm lint` to pass once task 2 is done. Sizes: S is 1 to 2 files, M is 3 to 5.

## Phase 1: Live lobby

- [x] **1. Scaffold the app and server** (M, plus config files)
  - Done when: `pnpm dev` serves a React page that reaches a Worker endpoint; `pnpm build` succeeds; `.gitignore` covers build output and local Wrangler state.
  - Verify: open the page locally; `pnpm build`.
  - Files: `package.json`, `tsconfig.json`, `vite.config.ts`, `wrangler.jsonc`, `src/client/`, `src/room/worker.ts`

- [x] **2. Set up tests and lint** (M)
  - Done when: `pnpm test` runs one plain test and one test inside the Workers runtime; `pnpm typecheck` and `pnpm lint` pass.
  - Verify: run the three commands.
  - Files: `package.json`, `vitest.config.ts`, `eslint.config.js`, `.prettierrc`
  - Depends on: 1

- [x] **3. Room on the server: create, join, live player list** (M)
  - Done when: creating a room returns a 4-letter code and a player token, and the creator is host; joining sends every connected player the updated list; names follow the spec (1 to 20 characters, unique) and a 21st player is rejected.
  - Verify: room integration tests.
  - Files: `src/shared/protocol.ts`, `src/room/room.ts`, `src/room/room.test.ts`, `src/room/worker.ts`
  - Depends on: 2

- [x] **4. Lobby screens** (M)
  - Done when: a player can create a room, or join by link or code, and see the list update; all text comes from `en.ts`; errors such as a taken name or unknown code are shown.
  - Verify: two browser windows locally.
  - Files: `src/client/App.tsx`, `src/client/HomeScreen.tsx`, `src/client/LobbyScreen.tsx`, `src/client/useRoom.ts`, `src/client/i18n/en.ts`
  - Depends on: 3

- [x] **5. Survive reloads and locked phones** (M)
  - Done when: the token is kept in `localStorage`; reloading restores the same player; the app reconnects when it becomes visible again; a wrong token is rejected.
  - Verify: room test for reconnect; reload a browser window.
  - Files: `src/client/useRoom.ts`, `src/client/identity.ts`, `src/room/room.ts`, `src/room/room.test.ts`
  - Depends on: 4

- [x] **6. First deploy** (S)
  - Done when: the app is live at a Cloudflare address and three phones can share a lobby, also after locking and unlocking.
  - Verify: manual check on real phones.
  - Files: `wrangler.jsonc`, `README.md`
  - Depends on: 5, and the owner's go-ahead

### Checkpoint: lobby works on real phones

- [x] Owner has tried it and agrees to continue

## Phase 2: The round

- [x] **7. Rules: deal the loop and tasks** (M)
  - Done when: every player count from 3 to 20 gives one single loop; tasks do not repeat while enough exist; randomness is passed in.
  - Verify: unit tests, written first.
  - Files: `src/games/secret-missions/rules.ts`, `rules.test.ts`, `tasks.en.ts`
  - Depends on: 2

- [x] **8. Start a round and see your mission** (M)
  - Done when: only the host can start, with 3 or more players; each player sees their own target and task only; nobody can join a running round; no outgoing message contains another player's mission.
  - Verify: room tests; three browser windows.
  - Files: `src/room/room.ts`, `src/room/view.ts`, `src/room/room.test.ts`, `src/client/MissionScreen.tsx`, `src/shared/protocol.ts`
  - Depends on: 5, 7

- [x] **9. "I've been got"** (M)
  - Done when: after confirming a dialog, the caught player is out and the hunter gets their mission and one point; the last player standing has no mission.
  - Verify: unit tests for the handover; room test; play it in three windows.
  - Files: `rules.ts`, `rules.test.ts`, `src/room/room.ts`, `src/client/MissionScreen.tsx`
  - Depends on: 8

- [x] **10. End round, results, new round** (M)
  - Done when: only the host can end; everyone sees scores, winners with ties shared, and unfinished missions; a new round returns to the lobby with scores reset.
  - Verify: unit tests for winners; room tests for permissions.
  - Files: `rules.ts`, `rules.test.ts`, `src/room/room.ts`, `src/client/ResultsScreen.tsx`
  - Depends on: 9

- [x] **11. "I'm leaving"** (M)
  - Done when: the hunter takes over the leaver's mission with no point; the leaver is removed and their points stay in the results; a host who leaves can still end the round and start a new one.
  - Verify: unit tests, including leaving with two players left; room tests for the host.
  - Files: `rules.ts`, `rules.test.ts`, `src/room/room.ts`, `src/room/room.test.ts`, `src/client/MissionScreen.tsx`
  - Depends on: 10

### Checkpoint: a full round works

- [x] One round with an elimination and a leaver, played to the results screen
- [x] Owner has reviewed it

## Phase 3: Finish

- [x] **12. Task language per round** (M)
  - Done when: the host picks English or German before starting; tasks come from that list; each list has at least 20 tasks written by the owner, each containing `{target}`.
  - Verify: unit test for the `{target}` rule; start a round in each language.
  - Files: `tasks.en.ts`, `tasks.de.ts`, `rules.test.ts`, `src/client/LobbyScreen.tsx`, `src/room/room.ts`
  - Depends on: 11

- [x] **13. German menus** (M)
  - Done when: the language follows the phone, falls back to English and can be switched; a missing German string fails `pnpm typecheck`.
  - Verify: `pnpm typecheck`; view every screen in German.
  - Files: `src/client/i18n/de.ts`, `src/client/i18n/index.ts`, `src/client/App.tsx`
  - Depends on: 12

- [x] **14. Delete inactive rooms** (S)
  - Done when: a room is deleted 24 hours after its last activity, and its code then reports an unknown room.
  - Verify: room test that triggers the alarm.
  - Files: `src/room/room.ts`, `src/room/room.test.ts`
  - Depends on: 13

- [x] **15. Final check and deploy** (S)
  - Done when: every success criterion in `docs/specs/SPEC-secret-missions.md` is checked off on real phones; the README explains how to run and deploy.
  - Verify: full round on three phones in both languages; time the setup.
  - Files: `docs/specs/SPEC-secret-missions.md`, `README.md`
  - Depends on: 14, and the owner's go-ahead to deploy

### Checkpoint: ready for a real dinner
