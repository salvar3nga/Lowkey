---
version: 1
slug: "src-client-app-tsx"
primary_target: "src/client/App.tsx"
related_targets: ["src/client/HomeScreen.tsx","src/client/LobbyScreen.tsx","src/client/GamePicker.tsx","src/client/Mat.tsx","src/client/games/secret-missions/MissionScreen.tsx","src/client/games/secret-missions/ResultsScreen.tsx","src/client/games/out-of-place/RunningScreen.tsx","src/client/games/out-of-place/ResultsScreen.tsx"]
---

# Surface brief: Lowkey app shell + game screens

Scope: every client screen (home, lobby and game picker, both games' running and results screens, confirm dialogs, locale switch, connection status). Out of Place joined on 2026-12-16 under the same contract, in plum. Mode: Operate. Audience and job: see PRODUCT.md. Constraint: no new npm dependencies; fonts self-hosted.

## Direction contract

- THESIS: Lowkey is the table, each game is a printed beer mat lying on it; your mission is a mat lying face down that you flip to read. Refuses the party-game default of white rounded cards with a purple button and a blurred "tap to reveal" block.
- OWN-WORLD: Dark table-felt green ground (house), pulp-board off-white as the second ink, the game's ink (Pass the Salt: cobalt) only on the mat and on primary actions. Strict three-ink economy plus one muted pencil grey for secondary text and tally strokes. Archivo, expanded and heavy, prints only the mat face and one display word per screen; system UI sans for everything operated. Ruled rows with counts tight right. Raises: warm-app (game ink only on what you can press and on the mission), star-atlas (low-glare dark ground, dimmed mission back), doujin (strict ink economy), j-card (ruled rows, counts tight right), specimen (hierarchy by scale contrast).
- STORY: Join with a name and code; see the room fill up as ruled rows; host starts; your mat lands face down; tap to flip and read target and task; it turns back by itself; when caught, confirm and the mat is gone; results show pencil tallies per player and the unfinished missions.
- FIRST VIEWPORT: Mission screen at 390x844: small LOWKEY wordmark and room meta in a top strip; "Your mission" label; a 320px square cobalt mat with double printed border and PASS THE SALT in expanded heavy caps; hint line below; actions bottom-anchored: outlined "I've been got", filled pulp "End round" for host, quiet "I'm leaving".
- FORM: Beer mat (Bierdeckel), grounded list position 4 of 7; seed:51919f84f562d451. Signature move: the mat flip (y-axis turn, instant swap under reduced motion).
- FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
