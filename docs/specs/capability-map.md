# Capability Map: Second game (Out of Place)

Approved on 2026-12-16. Idea: [docs/ideas/out-of-place.md](../ideas/out-of-place.md).

| Module id | Responsibility | Depends on |
|---|---|---|
| `game-seam` | Put Pass the Salt behind a game interface so the room no longer knows about missions. Add the host's game list to the lobby, shown only when two or more games exist. No visible change for players. | none |
| `out-of-place` | The game: place list in English and German, spy count and timer options, the card with the private crossing-off list, the reveal. | `game-seam` |

Build order: `game-seam`, then `out-of-place`.

## Decisions

- The host picks the game in the lobby before each round. The lobby lists every available game, as cards.
- Rooms that are mid-round at deploy time may be reset. No data migration.
- Specs live in `docs/specs/`. The Secret Missions V1 spec moved there as `SPEC-secret-missions.md`.
