# Tasks: Out of Place

Every task also needs `pnpm test`, `pnpm typecheck` and `pnpm lint` to pass. Sizes: S is 1 to 2 files, M is 3 to 5, L is more. Plan: [plan-out-of-place.md](plan-out-of-place.md).

## Phase 1: Groundwork

- [x] **1. Shared helpers and time in `start`** (M)
  - Done when: `shuffle` and a generic draw-without-repeat function live in `src/games/random.ts` and Pass the Salt uses them; `Game.start` takes the current time after the random function; the room passes `Date.now()`; Pass the Salt ignores it.
  - Verify: the existing rules, adapter and room tests pass, with edits only for moved imports and the extra argument. The tests for `shuffle` and the draw logic move with the code.
  - Files: `src/games/random.ts`, `src/games/game.ts`, `src/games/secret-missions/rules.ts`, `src/games/secret-missions/index.ts`, `src/room/room.ts`, and the tests that call them

- [x] **2. Shared client pieces** (M)
  - Done when: `src/client/Mat.tsx` holds the flip-and-turn-back behavior and takes a title and the back face; Pass the Salt's mission screen uses it; `NewRoundAction.tsx` is the host's button and the guest's waiting text, and the results screen uses it.
  - Verify: `pnpm dev`: the Pass the Salt card looks the same face down and face up, turns back after 10 seconds, and the results screen is unchanged. Screenshots before and after.
  - Files: `src/client/Mat.tsx`, `src/client/NewRoundAction.tsx`, `src/client/games/secret-missions/MissionMat.tsx` (removed), `MissionScreen.tsx`, `ResultsScreen.tsx`

### Checkpoint: groundwork

- [ ] Pass the Salt looks and plays the same. Review before the game is added.

## Phase 2: The game

- [x] **3. Rules, spy limits and places** (M)
  - Done when: `rules.ts` deals a round (place, spies, end time) and builds each player's view and the reveal; `spies.ts` has the limit table and the counts to offer; `places.en.ts` and `places.de.ts` each have at least 30 places with unique ids; the freshness memory skips played places until all were played.
  - Verify: unit tests for every player count from 3 to 20 and every allowed spy count; a count over the limit is refused; a spy's serialized view is the same whichever place was dealt, in both languages; the reveal appears only when ended; the memory resets after all places were played.
  - Files: `src/games/out-of-place/rules.ts`, `rules.test.ts`, `spies.ts`, `places.en.ts`, `places.de.ts`, and `OutOfPlaceView` in `src/shared/protocol.ts`
  - Depends on: 1

- [x] **4. The game registered, with a bare client** (L, see risks in the plan)
  - Done when: `out-of-place` is a `gameId`; `GameView` and `GameRefusal` have their new members; the game is in the server list; the lint rule covers it; a bare client has a start form (language, spies, timer), a card that shows the place or "Spy", and the reveal with the shared new-round button; the lobby shows both games; menu text exists in both languages.
  - Verify: room tests through the real registry: a start with options, `too-many-spies`, an out-of-range timer is refused, the secrecy test runs for this game, a reload restores the same card, a host switches between the two games and each keeps its memory. `pnpm dev`: play a round with a browser host and two scripted players, in English and German.
  - Files: `src/shared/protocol.ts`, `src/games/index.ts`, `src/games/out-of-place/index.ts`, `eslint.config.js`, `src/client/games/index.ts`, `src/client/games/out-of-place/*`, `src/client/i18n/en.ts`, `de.ts`, `src/room/room.test.ts`
  - Depends on: 2, 3

### Checkpoint: first playable round

- [ ] A round can be played from the lobby to the reveal. The best moment to try it with real people before adding details.

## Phase 3: The details

- [x] **5. Place list with private crossing-off** (M)
  - Done when: the running screen lists all places; tapping one crosses it off; crossings survive a reload and a locked phone and start fresh in a new round; nothing about crossings is sent to the server.
  - Verify: unit tests for toggling a crossing and for the storage key; the list rendered with `react-dom/server` shows crossed places; manual check: cross some, reload, lock and unlock.
  - Files: `src/client/games/out-of-place/PlaceList.tsx`, `useCrossedOff.ts`, `RunningScreen.tsx`, tests, `src/client/styles.css`
  - Depends on: 4

- [x] **6. Shared timer** (S)
  - Done when: the running screen shows the time left as minutes and seconds, counting down from the server's end time; at zero it says time is up and nothing else happens; a reload shows the right time left.
  - Verify: unit tests for the countdown text, including zero and past zero; manual check with a one-minute override that is removed afterwards.
  - Files: `src/client/games/out-of-place/countdown.ts`, `countdown.test.ts`, `RunningScreen.tsx`, `src/client/i18n/en.ts`, `de.ts`
  - Depends on: 4

- [x] **7. Ink and polish** (M)
  - Done when: Out of Place has its own game ink on the card and the primary button, defined in `styles.css` and recorded in `DESIGN.md`; text on the ink has at least 4.5:1 contrast; German text does not get cut off on a 360px-wide window.
  - Verify: screenshots at 360px in both languages for the lobby, the card face down and up, the list, and the reveal. Compute the contrast ratio.
  - Files: `src/client/styles.css`, `DESIGN.md`, the screens as needed
  - Depends on: 5, 6

### Checkpoint: details

- [ ] Review the whole flow on a phone-sized window before closing out.

## Phase 4: Close out

- [ ] **8. Final check and docs** (S)
  - Done when: every success criterion in the spec is checked; a full round on three real phones works in both languages; the README describes both games; the spec's status is `implemented`.
  - Verify: manual check on real phones; `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`.
  - Files: `README.md`, `docs/specs/SPEC-out-of-place.md`
  - Depends on: 7
