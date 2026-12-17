# 🧂 Lowkey

Relaxed party games for dinners and hangouts. Everyone plays on their own phone, and there's nothing to install.

**[▶️ Play it here](https://lowkey.passthesalt.workers.dev)**

There are two games:

- **Pass the Salt** (Secret Missions). Each player secretly gets a target and a task, like _"Get Sam to pass you the salt."_ Pull it off and you take over your target's mission.
- **Out of Place**. Everyone gets the same secret place except the spy, who gets none. You ask each other questions out loud: the spy tries to work out the place, and everyone else tries to work out who the spy is.

Both games happen at the table, in conversation. The phone just keeps the secrets.

Built with **React 19 + Vite + TypeScript** on **Cloudflare Workers**.

---

## 🎲 How a round works

1. One person creates a room and becomes the host.
2. Everyone else joins with the invite link, the QR code or the 4-letter room code.
3. The host picks a game and its options, and starts. Everyone sees which game is next, with a short "How to play".
4. The host ends the round when the table is done (after a confirm), and everyone sees the results.
5. Play again with the same room. The last game and its settings are already picked, or switch to the other one.

### Pass the Salt

The host picks the task language. Everyone gets a target and a task. When you get caught, your hunter tells you quietly. You tap **"I've been got"** and your mission passes to them. The results show who caught the most people and which missions were left unfinished.

### Out of Place

The host picks the place language, the number of spies and a timer of 6 to 10 minutes. Your mat shows the place, or **"Spy"** if you're a spy. Everyone sees the same list of places to cross off, the number of spies, and the time left. When the time runs out, the phone only says so: the table decides out loud how the round ends, and the host ends it. The reveal shows the place and every player's role, spies first.

---

## ✨ Features

- **Hidden until you look**: your secret sits face down on a mat. Tap to flip it; it turns back by itself after 10 seconds or when you lock the phone
- **Quick to start**: no accounts, just a name. Join by link, QR code or room code
- **Survives a locked phone**: reload or come back later and your mat is still there
- **How to play**, for each game, in the lobby and during a round
- **No accidental endings**: ending a round, getting caught and leaving all ask first
- **English and German**, for the menus, the tasks and the places
- **3 to 20 players** per room
- **Nothing repeats too soon**: new rounds in the same room skip tasks and places that were already dealt, until all of them have been played

Pass the Salt:

- **Nobody draws themselves**: the server deals everyone into one single loop and sends each phone only its own mission
- **Leaving mid-round is handled**: your hunter takes over your mission and the round keeps going

Out of Place:

- **A spy never gets the place**: the server sends a spy the same thing whichever place was dealt, and nobody learns who the spies are until the round ends
- **Fair spy counts**: 1 spy for 3 to 5 players, up to 2 from 6 players, up to 3 from 12
- **A private list to cross off**: tap places to cross them off. The crossings stay on your phone and never reach the server
- **A shared timer** that stays at the top while you scroll the places, and only says when time is up. Phones never buzz or stay awake for it

---

## 🚀 Getting started

```bash
git clone https://github.com/salvar3nga/Lowkey.git
cd Lowkey
pnpm install
pnpm dev
```

Open the address Vite prints. To join as more players, open a second browser window or a private window.

### Scripts

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `pnpm dev`        | Start the client and the server locally        |
| `pnpm build`      | Production build                               |
| `pnpm test`       | Run the tests (Vitest)                         |
| `pnpm typecheck`  | Type-check everything                          |
| `pnpm lint`       | ESLint and the Prettier check                  |
| `pnpm run deploy` | Build and publish to Cloudflare                |

### Deploying your own

You need a Cloudflare account with a `workers.dev` subdomain. Log in once with `pnpm wrangler login`, then run `pnpm run deploy`.

---

## 🛠️ Making it your own

- **Tasks**: [`tasks.en.ts`](src/games/secret-missions/tasks.en.ts) and [`tasks.de.ts`](src/games/secret-missions/tasks.de.ts). Each task needs a unique `id` and a `{target}` placeholder in its text
- **Places**: [`places.en.ts`](src/games/out-of-place/places.en.ts) and [`places.de.ts`](src/games/out-of-place/places.de.ts). Each place needs a unique `id` and name, and each list needs at least 30. Keep them in alphabetical order, because that's how the list appears on the phone. Long German compounds carry a soft hyphen (`\u00AD`) where they may wrap on a narrow phone
- **Menu text**: [`src/client/i18n/`](src/client/i18n), one file per language. A missing string is a type error, so nothing gets left untranslated
- **Room limits**: player count and name length are in [`protocol.ts`](src/shared/protocol.ts)
- **A new game**: the room only knows the [`Game`](src/games/game.ts) interface, so a game is added in seven places:
  1. its rules and `Game` object in `src/games/<name>/`, with its option schema in an `options.ts` the client also uses to restore the host's last settings
  2. its id in `gameId` and its view type in `GameView`, both in [`protocol.ts`](src/shared/protocol.ts)
  3. a line in [`games/index.ts`](src/games/index.ts)
  4. its screens in `src/client/games/<name>/`
  5. a line in [`client/games/index.ts`](src/client/games/index.ts)
  6. its name, one-line description, meta line, rules, and warnings for ending a round and leaving mid-round in both menu files
  7. its folder in the import rule in [`eslint.config.js`](eslint.config.js), which keeps `room/` and `shared/` from importing a game directly

  Once the id is in `gameId`, the type checker points at any of steps 3 to 6 that is missing. The lobby lists every game.

The full rules and design decisions are in the specs: [Secret Missions](docs/specs/SPEC-secret-missions.md), [the game seam](docs/specs/SPEC-game-seam.md) and [Out of Place](docs/specs/SPEC-out-of-place.md).

---

## 🐞 Found a bug or have an idea for a task?

Please open an issue on the [GitHub Issues page](https://github.com/salvar3nga/Lowkey/issues). Steps to reproduce and screenshots help a lot.

---

## ⭐ Enjoyed a round?

If Lowkey made a dinner a bit more fun, consider leaving a star on the repository. Many thanks!
