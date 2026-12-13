# Intent: Secret Missions (working title "Pass the Salt")

Agreed on 2026-12-13. This is the source of truth for version one.

## Vision

A collection of relaxed, low-effort party games for dinners and hangouts. The app is a helper that assigns, hides and reveals. It is not the center of the evening. Secret Missions is the first game.

## The game

Each player secretly gets a target (another player) and a task, such as "Make [target] say 'bon appétit'" or "Make [target] pass you the salt". The aim is to get your target to do it without them noticing.

## Version one

- **Outcome:** A web app with nothing to install. Everyone joins from their own phone, gets a secret target and task, and can re-read it any time.
- **Elimination:** When you get your target, they confirm it, and you take over their target and task.
- **Assignment:** All players form one single loop. Nobody gets themselves, and nobody inherits their own name while three or more players are still in.
- **Host:** The room's creator starts and ends rounds and picks the task language. The host has no special view of missions.
- **Leaving early:** A player can tap "I'm leaving". The person hunting them takes over their target and task, with no point.
- **Round end:** The host ends it. The most eliminations wins, ties are shared, and the remaining missions are revealed.
- **Languages:** English and German. Each phone picks its menu language. Each round has one task language, and each language has its own task list rather than translations. pt-PT can be added later.
- **Tasks:** A built-in list, written and extended by the project owner.

## Who and why

For the owner and their friend groups. Friends of friends are a bonus. Drawing names from a pot lets players draw themselves, which forces a redraw and kills the mood.

## Success

- It gets used at a real dinner.
- A round starts in under a minute.
- Nobody sees anyone else's mission.
- The owner understands the main design decisions behind it.

## Constraints

- Playable comes first, so version one stays small.
- The owner is learning software architecture, so design choices are explained as they are made.
- The Secret Missions rules stay separate from the shared parts (rooms, players, joining, languages). There is no game framework until a second game shows what is shared.

## Out of scope

- Host handover
- Accounts, social network or public profiles
- Monetization
- Player-written tasks
- Leaderboards across rounds
- A second game

## Open

- How players join a room (link, QR code or something else).
