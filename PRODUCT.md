# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Phone-first: every player uses their own phone's browser. Nothing to install.

## Users

The owner and their friend groups (friends of friends are a bonus), sitting around a dinner table or at a hangout. Each person holds their own phone, often glancing at it between conversation, in whatever light the room has. One of them is the host who created the room.

## Product Purpose

Lowkey is a collection of relaxed, low-effort party games. The app assigns, hides and reveals; it is not the center of the evening. Success: it gets used at a real dinner, a round starts in under a minute, and nobody sees anyone else's secret.

Two games so far:

- **Pass the Salt** (Secret Missions): each player secretly gets a target and a task ("Get {target} to pass you the salt"), and takes over the target's mission after succeeding. Runs quietly in the background all evening.
- **Out of Place**: everyone gets the same secret place except the spies, who get none. Players question each other out loud for 6 to 10 minutes; the spies try to name the place, the rest try to catch every spy. The phone deals, keeps a soft timer and holds a private list of places to cross off; the table decides who wins.

## Positioning

Drawing names from a pot lets people draw themselves and kills the mood; Lowkey deals on the server and sends each phone only its own secret (a mission, a place, or "Spy"). The game happens at the table, in conversation. The phone is consulted, then put away.

## Operating Context

- Flow: home (name + room code, or create) → lobby (invite link and QR code, player list; the host picks a game and its settings, everyone sees which game is next and how to play it) → round (Pass the Salt: your target and task, "I've been got"; Out of Place: your place or "Spy", the timer, the place list) → host ends the round after a confirm → results (Pass the Salt: eliminations, winners, unfinished missions; Out of Place: the place and every player's role) → back to lobby with the last game and settings already picked.
- Played in short glances while eating and talking. Neighbours sit close enough to see each other's screens.
- Phones lock and reload mid-round; the same mission or place, and the crossed-off places, must come back. A locked phone runs nothing, so the app never relies on a phone buzzing or staying awake.

## Capabilities and Constraints

- Brand structure: **Lowkey** owns the shell (type, layout, controls, voice). Each game adds its own accent so games feel related but distinct: cobalt for Pass the Salt, plum for Out of Place.
- The mission or place is hidden until the player deliberately reveals it (confirmed by the owner, 2026-12-13).
- Irreversible actions ("I've been got", "End round", "I'm leaving") go through a confirm dialog with no undo.
- Menu text in English and German (German strings run longer); task and place lists are separate content per language, not translations. pt-PT may come later.
- Rooms hold 3 to 20 players; names are 1 to 20 characters; room codes are 4 letters.
- React 19 + Vite client on Cloudflare Workers. Adding a dependency needs the owner's approval.

## Brand Commitments

- Names: collection "Lowkey", games "Pass the Salt" (Secret Missions) and "Out of Place".
- Voice: plain, calm, short sentences (see `src/client/i18n/en.ts`). Relaxed, never hype.
- German: the shell uses neutral words for people ("Mitspielende"). In Out of Place, "Spion/Spione" stays as the name of the game role; sentences about the players behind it stay neutral (decided by the owner, 2026-12-17).

## Evidence on Hand

- Task lists: `src/games/secret-missions/tasks.en.ts`, `tasks.de.ts` (owner-written).
- Place lists: `src/games/out-of-place/places.en.ts`, `places.de.ts`.
- No logo, imagery, or brand assets exist yet.

## Product Principles

1. The table is the game; the phone is a quiet helper you check and put down.
2. Secrecy is the core promise: nothing on screen should give away a mission or a place to a neighbour. Whatever shows before a flip is the same for every player, spies included.
3. Fast to start: from link to running round in under a minute, no accounts.
4. One shell, many games: shared parts stay generic, each game brings its own flavor.

## Accessibility & Inclusion

Must work one-handed on small phones, in dim rooms and bright ones, and in both languages without truncation.
