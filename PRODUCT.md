# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Phone-first: every player uses their own phone's browser. Nothing to install.

## Users

The owner and their friend groups (friends of friends are a bonus), sitting around a dinner table or at a hangout. Each person holds their own phone, often glancing at it between conversation, in whatever light the room has. One of them is the host who created the room.

## Product Purpose

Lowkey is a collection of relaxed, low-effort party games. The app assigns, hides and reveals; it is not the center of the evening. Success: it gets used at a real dinner, a round starts in under a minute, and nobody sees anyone else's mission.

The first game is Secret Missions, named "Pass the Salt": each player secretly gets a target and a task ("Get {target} to pass you the salt"), and takes over the target's mission after succeeding.

## Positioning

Drawing names from a pot lets people draw themselves and kills the mood; Lowkey deals one single loop on the server and sends each phone only its own mission. The game happens at the table, in conversation. The phone is consulted, then put away.

## Operating Context

- Flow: home (name + room code, or create) → lobby (invite link and QR code, player list, host starts) → mission (your target and task, "I've been got", host ends) → results (eliminations, winners, unfinished missions) → back to lobby.
- Played in short glances while eating and talking. Neighbours sit close enough to see each other's screens.
- Phones lock and reload mid-round; the same mission must come back.

## Capabilities and Constraints

- Brand structure: **Lowkey** owns the shell (type, layout, controls, voice). Each game adds its own accent so future games feel related but distinct. Pass the Salt is the first game accent.
- The mission is hidden until the player deliberately reveals it (confirmed by the owner, 2026-12-13).
- Irreversible actions ("I've been got", "I'm leaving") go through a confirm dialog with no undo.
- Menu text in English and German (German strings run longer); task lists are separate content per language. pt-PT may come later.
- Rooms hold 3 to 20 players; names are 1 to 20 characters; room codes are 4 letters.
- React 19 + Vite client on Cloudflare Workers. Adding a dependency needs the owner's approval.

## Brand Commitments

- Names: collection "Lowkey", first game "Pass the Salt" (Secret Missions).
- Voice: plain, calm, short sentences (see `src/client/i18n/en.ts`). Relaxed, never hype.

## Evidence on Hand

- Task lists: `src/games/secret-missions/tasks.en.ts`, `tasks.de.ts` (owner-written).
- No logo, imagery, or brand assets exist yet.

## Product Principles

1. The table is the game; the phone is a quiet helper you check and put down.
2. Secrecy is the core promise: nothing on screen should give away a mission to a neighbour.
3. Fast to start: from link to running round in under a minute, no accounts.
4. One shell, many games: shared parts stay generic, each game brings its own flavor.

## Accessibility & Inclusion

Must work one-handed on small phones, in dim rooms and bright ones, and in both languages without truncation.
