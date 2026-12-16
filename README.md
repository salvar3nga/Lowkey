# 🧂 Lowkey

Relaxed party games for dinners and hangouts. Everyone plays on their own phone, and there's nothing to install.

**[▶️ Play it here](https://lowkey.passthesalt.workers.dev)**

The first game is **Pass the Salt** (Secret Missions). Each player secretly gets a target and a task, like _"Get Sam to pass you the salt."_ Pull it off and you take over your target's mission. The game happens at the table, in conversation. The phone just keeps the secrets.

Built with **React 19 + Vite + TypeScript** on **Cloudflare Workers**.

---

## 🎲 How a round works

1. One person creates a room and becomes the host.
2. Everyone else joins with the invite link, the QR code or the 4-letter room code.
3. The host picks the task language and starts. Everyone gets a target and a task.
4. When you get caught, your hunter tells you quietly. You tap **"I've been got"** and your mission passes to them.
5. The host ends the round. The results show who caught the most people and which missions were left unfinished.
6. Play again with the same room.

---

## ✨ Features

- **Nobody draws themselves**: the server deals everyone into one single loop and sends each phone only its own mission
- **Hidden until you look**: the mission sits face down on a card. Tap to flip it; it turns back by itself after 10 seconds or when you lock the phone
- **Quick to start**: no accounts, just a name. Join by link, QR code or room code
- **Survives a locked phone**: reload or come back later and your mission is still there
- **English and German**, for both the menus and the tasks
- **3 to 20 players** per room
- **Fresh tasks**: new rounds in the same room skip tasks that were already dealt
- **Leaving mid-round is handled**: your hunter takes over your mission and the round keeps going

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
- **Menu text**: [`src/client/i18n/`](src/client/i18n), one file per language. A missing string is a type error, so nothing gets left untranslated
- **Room limits**: player count and name length are in [`protocol.ts`](src/shared/protocol.ts)
- **A new game**: the room only knows the [`Game`](src/games/game.ts) interface, so a game is added in six places:
  1. its rules and `Game` object in `src/games/<name>/`
  2. its id in `gameId` and its view type in `GameView`, both in [`protocol.ts`](src/shared/protocol.ts)
  3. a line in [`games/index.ts`](src/games/index.ts)
  4. its screens in `src/client/games/<name>/`
  5. a line in [`client/games/index.ts`](src/client/games/index.ts)
  6. its name and one-line description in both menu files

  The lobby lists the games as soon as there is more than one. A lint rule keeps `room/` and `shared/` from importing a game directly.

The full rules and design decisions are in [the Secret Missions spec](docs/specs/SPEC-secret-missions.md).

---

## 🐞 Found a bug or have an idea for a task?

Please open an issue on the [GitHub Issues page](https://github.com/salvar3nga/Lowkey/issues). Steps to reproduce and screenshots help a lot.

---

## ⭐ Enjoyed a round?

If Lowkey made a dinner a bit more fun, consider leaving a star on the repository. Many thanks!
