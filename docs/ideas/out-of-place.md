# Out of Place

## Problem Statement

How might we give a dinner table a bluffing game where the phone deals the secret and keeps the clock, and the talking decides who wins?

## Recommended Direction

A spy-and-location game in the style of Spyfall, with its own name and an original place list. Everyone sees the same list of places. Non-spies get a card with the place and spies get a card that says "Spy", both behind the same flip-to-reveal mat as Pass the Salt. Players ask each other questions out loud and cross places off their own list. Crossings stay private to each phone, so a glance at a neighbour's screen reveals nothing.

The phone never decides who won. The group agrees out loud, whether that's a spy naming the place or the table accusing someone. The host taps "End round" and every phone reveals the place and the spies. The group has to catch all spies. Then the host starts a new round in the same room.

## Key Assumptions to Validate

- [ ] An active phone (list and crossing off) doesn't spoil the relaxed feel. Play one real dinner and watch how often people look at their phones.
- [ ] About 30 places last several evenings. Check how fast the same place repeats.
- [ ] Voice-only endings don't stall. Watch whether groups finish rounds or argue about who won.
- [ ] Catching all spies is fair with 2 spies. Watch whether spies win too easily.

## MVP Scope

In:

- Host sets the number of spies (default 1) and the timer (6 to 10 minutes, default 8)
- The same place list for everyone, with private crossing off
- Flip-to-reveal card (place, or "Spy")
- Shared timer that survives reloads
- Host ends the round; every phone reveals the place and the spies
- New round in the same room
- English and German

Out: everything under "Not Doing".

## Not Doing (and Why)

- **Roles**: the biggest writing job, and places alone make a working game
- **Scoring and a results tally**: the table decides the winner. Add it if people ask
- **Votes or guesses on the phone**: a spy could just tap every place
- **Host-picked place subsets and themed packs**: a fixed list is enough for V1
- **Hide spy count**: a small option that can wait

## Decisions

- **Timer at zero**: it only signals. The table finishes the round by voice and the host ends it
- **Minimum players**: 3
- **Maximum spies by group size**: 1 for 3 to 5 players, up to 2 for 6 to 11, up to 3 for 12 or more
- **Explaining the spy limit**: the lobby only offers spy counts the group size allows, with one short line under the picker saying why (more spies need more players, so the table still has a fair chance)

## Open Questions

- Does a 3-player round with 1 spy work, or is it too thin? Check it in the first real playtest
