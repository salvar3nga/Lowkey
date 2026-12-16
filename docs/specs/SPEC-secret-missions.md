# Spec: Secret Missions, V1

Status: approved on 2026-12-13
Intent: [docs/intent/secret-missions.md](../intent/secret-missions.md)

## Objective

A web app for playing Secret Missions at a dinner or hangout. Each player uses their own phone, secretly gets a target and a task, and takes over the target's mission after succeeding. The app assigns, hides and reveals. It is for the owner and their friend groups.

## Assumptions

Not covered by the intent. Correct any of these before approval.

1. It is hosted on Cloudflare's free plan, which needs a Cloudflare account.
2. Players join through a shared link, a QR code of that link shown in the lobby, or a 4-letter room code.
3. A round needs at least 3 players. A room holds at most 20.
4. Nobody joins a round that is already running. They wait in the lobby for the next one.
5. The room stays open between rounds, so the same group can play again.
6. A room is deleted after 24 hours without activity.
7. Names are 1 to 20 characters and unique within a room.

## Game rules

### Room states

`lobby → running → ended → lobby`

| Action | Who | Allowed in | Effect |
|---|---|---|---|
| Create room | Anyone | n/a | Creator becomes host and first player |
| Join | Anyone with the link or code | lobby | Added to the player list |
| Start round | Host | lobby, 3+ players | Picks task language, deals missions |
| Read my mission | Player | running | Shows own target and task only |
| "I've been got" | The caught player | running | See Elimination |
| "I'm leaving" | Player | any | See Leaving |
| End round | Host | running | Shows results |
| New round | Host | ended | Back to lobby, eliminations reset |

### Assignment

- Players are shuffled into one single loop. Each targets the next.
- Each player gets a random task from the round's language. Tasks do not repeat unless there are more players than tasks.

### Elimination

- The hunter tells the target quietly. The target then taps "I've been got" and confirms in a dialog. There is no undo.
- The hunter's mission becomes the target's mission (their target and their task), and the hunter scores 1.
- The caught player is out for the rest of the round and sees no mission.
- When one player is left, that player has no mission. The round stays open until the host ends it.

### Leaving

- In a running round, the leaver's hunter takes over the leaver's mission and scores nothing.
- The leaver is removed from the room. Points they earned stay in the current round's results.
- A host who leaves stops playing but stays host, and can still end the round or start a new one.

### Results

Every player's elimination count, the winner or winners (ties are shared), and each unfinished mission: who was after whom, and with which task.

## Tech stack

| Concern | Choice |
|---|---|
| Language | TypeScript 6.0 (the lint tooling does not support 7 yet) |
| Client | React 19, Vite 8 |
| Server | Cloudflare Workers, one Durable Object per room, SQLite storage |
| Live updates | WebSockets (Durable Object Hibernation API) |
| Local dev and deploy | Wrangler 4, `@cloudflare/vite-plugin` 1.72 (2.x was days old and replaces the config and deploy tool) |
| Message validation | Zod 4 |
| Tests | Vitest 5, `@cloudflare/vitest-plugin` |
| Lint and format | ESLint 10, typescript-eslint 8, Prettier 3 |
| Package manager | pnpm |

Why this shape: the server holds all missions and sends each phone only its own. One object per room handles actions one at a time, so two simultaneous eliminations cannot corrupt the loop.

## Commands

These exist once the project is scaffolded.

```
pnpm install
pnpm dev            # client and server locally
pnpm test           # all tests once
pnpm typecheck      # tsc, no output files
pnpm lint           # eslint and prettier check
pnpm build          # production build
pnpm run deploy     # build and publish to Cloudflare
```

## Project structure

```
src/
  games/                   The Game interface and the list of games
    game.ts
    index.ts
    secret-missions/       Pure game rules and task lists. No network, storage or UI.
      index.ts             Pass the Salt as a Game
      rules.ts
      rules.test.ts
      tasks.en.ts
      tasks.de.ts
  room/                    Durable Object: players, host, connections, persistence. Knows the Game interface, not any game.
  client/                  React screens
    games/                 One folder per game with its screens, and the list of them
    i18n/                  Menu text: en.ts, de.ts
  shared/                  Message types and schemas used by client and server
docs/specs/
docs/intent/
```

Tests sit next to the file they test. `games/` imports nothing from `room/` or `client/`, and `room/` and `shared/` do not import `games/secret-missions/` (both enforced by lint). The structure above includes the changes from [SPEC-game-seam.md](SPEC-game-seam.md).

## Code style

```ts
export function assignLoop(playerIds: PlayerId[], random: Random): Missions {
  const order = shuffle(playerIds, random);
  return Object.fromEntries(
    order.map((hunter, i) => [hunter, order[(i + 1) % order.length]]),
  );
}
```

- Named exports only. `camelCase` for values, `PascalCase` for types and components, `kebab-case` for folders.
- Game rules are pure functions: state in, new state out. Randomness is passed in so tests can control it.
- No `any`. Messages from clients are validated at the server boundary and trusted after that.
- Comments only for a reason the code cannot show.

### Languages

- Menu text is a typed object per locale, so a missing German string is a compile error. No i18n library.
- The menu language follows the phone's setting, falls back to English, and can be switched.
- Task lists are separate content per language, not translations. Each task contains `{target}`.
- Adding pt-PT means one menu file and one task file.

### Identity

On joining, the phone receives a secret token and keeps it in `localStorage`. Reloading or reopening the link restores the same player. The server accepts an action only from the token it belongs to.

## Testing strategy

| Level | Covers |
|---|---|
| Unit (rules) | Loop is a single cycle for 3 to 20 players; elimination and leaving handovers; scoring and ties; last player standing |
| Integration (room) | Permissions per action and state; no message to a player contains another's mission; reconnect restores the mission |
| Manual | A full round on three real phones, in both languages |

Rules are written test-first. There is no coverage percentage target: every row in the action table and every rule above has a test. No end-to-end browser tests in V1.

## Boundaries

- **Always:** run tests, typecheck and lint before calling a task done; keep game rules pure; add menu text in both languages.
- **Ask first:** adding a dependency, changing the stored data shape after first deploy, deploying, anything that could cost money.
- **Never:** send one player another's mission during a running round; commit secrets; commit without being asked; remove a failing test without approval.

## Success criteria

- [x] With 8 players already in the lobby, "Start" shows every phone its mission within 2 seconds.
- [x] Creating a room and getting 8 people into a running round takes under 1 minute.
- [x] Automated tests show a single loop for every player count from 3 to 20.
- [x] No server message during a running round contains another player's mission.
- [x] Reloading the page or locking the phone brings back the same mission.
- [x] A full round, including one elimination and one leaver, works on three real phones.
- [x] The UI and tasks work in English and German.
- [x] Each language has at least 20 tasks, written by the owner, before the first dinner.

## Out of scope (deferred)

- Hunter-initiated claim ("Got them", then the target confirms or rejects): nicer, but the hunter has to tell the target anyway. Revisit after playing a few real rounds.
- Host handover: rarely needed, and the host can end a round from anywhere.
- Host removing a player: until then, a lost phone or cleared browser leaves that player's hunter stuck for the round.
- pt-PT: later, structure allows it.
- Player-written tasks: owner-written lists first.
- Avoiding last round's target: small gain.
- Accounts, profiles, monetization, cross-round leaderboards: not wanted now.
- A second game or a game framework: done as the game seam, see [SPEC-game-seam.md](SPEC-game-seam.md).

## Open questions

None. The collection is called "Lowkey" and this game "Pass the Salt".
