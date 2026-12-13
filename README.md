# Lowkey

Party games for dinners and hangouts, played on everyone's own phone. The first game is Secret Missions ("Pass the Salt"). See [SPEC.md](SPEC.md).

Live at https://lowkey.passthesalt.workers.dev

## Run locally

```
pnpm install
pnpm dev
```

Open the address Vite prints. Use a second browser window, or a private window, to join as another player.

## Check

```
pnpm test
pnpm typecheck
pnpm lint
```

## Deploy

Needs a Cloudflare account with a `workers.dev` subdomain. Log in once with `pnpm wrangler login`, then:

```
pnpm run deploy
```
