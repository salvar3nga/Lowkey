# Spec: Out of Place, V1

Status: implemented on 2026-12-16
Module: `out-of-place` in [capability-map.md](capability-map.md)
Idea: [out-of-place.md](../ideas/out-of-place.md)
Builds on: [SPEC-game-seam.md](SPEC-game-seam.md)

## Objective

The second Lowkey game, for the same dinners and hangouts as Pass the Salt. Everyone gets the same secret place except one person, the spy, who gets none. Players ask each other questions out loud. The spy tries to work out the place, and the others try to work out who the spy is.

The phone deals the secret, keeps a shared timer, and holds a private list of places to cross off. It never decides who wins. The table agrees out loud, and the host ends the round, which reveals the place and the spies on every phone.

It is an original game in the style of Spyfall, with its own name, text and place list.

The module is done when the host can pick Out of Place in the lobby, and a round plays from the deal to the reveal on three phones in English and German.

## Assumptions

Correct any of these before approval.

1. Everything the shell already does applies: 3 to 20 players, only the host starts and ends rounds, and nobody joins a running round.
2. The host picks the round's language, like the task language in Pass the Salt. Place names appear in that language on every phone. The English and German lists are independent, not translations.
3. Everyone sees the same list of all places, every round. There are no subsets or packs.
4. Spies do not know each other. Everyone knows how many spies there are.
5. A room does not repeat a place until every place has been played, like the task memory in Pass the Salt.
6. Crossed-off places stay on the phone (in `localStorage`, per room and round) so a reload or locked phone keeps them. The server never sees them.
7. Phone clocks agree within a few seconds. The timer is a soft signal, so the server does not correct for clock skew.
8. Adding the game turns the lobby's game list on for the first time. That is expected.

## Game rules

### Options (host, in the lobby)

| Option | Values | Default |
|---|---|---|
| Language | English, Deutsch | The host's menu language |
| Spies | 1 up to the limit for the group size | 1 |
| Timer | 6, 7, 8, 9 or 10 minutes | 8 |

Spy limit by number of players: 3 to 5 players allow 1, 6 to 11 allow up to 2, 12 or more allow up to 3. The lobby only offers counts the group allows, with one line under the picker saying why: more spies need more players, so the table still has a fair chance. The server refuses a count over the limit.

### The round

1. The server picks a place the room has not played yet (all places once all have been played) and picks the spies at random from the players.
2. Every player sees the list of places, the number of spies, and the time left.
3. Each player has a card, face down, behind the same flip-to-reveal mat idea as Pass the Salt. Non-spies see the place. Spies see "Spy" and no place. The card turns back by itself after 10 seconds or when the phone is locked.
4. Players tap places in the list to cross them off. This is private to each phone and is meant for everyone, so a spy's list looks like anyone else's.
5. The timer is a shared countdown. At zero it only says time is up. The table finishes by voice.
6. The round ends however the table agrees (a spy names the place, the group accuses someone, or time runs out). The host taps "End round". Every phone then shows the place and who the spies were.
7. The host starts a new round in the same room.

### What the phone never does

- It does not check a spy's guess, count votes, or score anything.
- It does not mark places for the non-spies.

### Leaving

A player who leaves mid-round is removed from the room as usual. The round's state does not change: if a spy leaves, the host ends the round, and the reveal still names them.

### Secrecy

A spy's messages never contain the place. Nobody's messages contain the crossings of another phone, because the server never has them. The spies list is only sent once the round has ended.

## What changes outside the game

### The seam

- `Game.start` gets the current time, next to the random function, so the game can compute when the timer ends and stay pure. Pass the Salt ignores it.
- The shared helpers `shuffle` and the draw-without-repeat logic move out of Pass the Salt's rules to `src/games/` so both games use them. The existing tests keep passing.
- `GameRefusal` gets `'too-many-spies'`, and both menu files get its error text.
- `gameId` gets `'out-of-place'`. `GameView` gets a second member with the game's view.
- The import lint rule also covers `games/out-of-place` from `room/` and `shared/`.

### The client

- The flip-and-turn-back behavior of the mission mat becomes a shared `Mat` that takes a title and the back face. Pass the Salt uses it and must not change.
- The host's "New round" button and the guest's waiting text become one shared piece. Both results screens use it.
- `DESIGN.md` gets Out of Place's game ink. A starting value is plum, around `oklch(0.46 0.14 335)`, to be checked for at least 4.5:1 contrast against board text.

## Tech stack

No change. No new dependency.

## Commands

No change.

```
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## Project structure

```
src/
  games/
    game.ts                    start gets the current time
    random.ts                  shuffle and draw-without-repeat, moved from Pass the Salt
    out-of-place/
      index.ts                 the game as a Game
      rules.ts, rules.test.ts  deal, spies, view, memory
      spies.ts                 how many spies a group allows. Shared with the client.
      places.en.ts
      places.de.ts
  client/
    Mat.tsx                    shared, extracted from the mission mat
    NewRoundAction.tsx         shared
    games/out-of-place/
      index.ts                 registry entry
      StartForm.tsx            language, spies, timer
      RunningScreen.tsx        card, countdown, place list
      ResultsScreen.tsx        the reveal
      PlaceList.tsx
      useCrossedOff.ts         crossings kept per room and round
      countdown.ts             minutes and seconds left
      view.ts                  guard for this game's view
```

## Code style

Same as the original spec. The rules are pure, and time is passed in like randomness.

```ts
export function dealRound(
  players: PlayerId[],
  place: Place,
  spyCount: number,
  endsAt: number,
  random: Random,
): Round {
  const spies = shuffle(players, random).slice(0, spyCount);
  return { placeId: place.id, spies, endsAt };
}
```

## Testing strategy

| Level | Covers |
|---|---|
| Unit (rules) | For every player count from 3 to 20 and every allowed spy count: exactly that many spies, all of them playing, a place from the list, and `endsAt` as asked. The spy limit table. A count over the limit is refused. A place is not repeated until every place was played, then the memory starts over. |
| Unit (view) | A spy's view has no place. A non-spy's view has the place. Everyone gets the same list, spy count and end time. The reveal is only in the ended view. A spy's serialized view is the same whichever place was dealt, since the list shows every place name to everyone. A non-spy's running view is the same whoever the spies are. |
| Integration (room) | Starting with options through the real registry. `too-many-spies` and an out-of-range timer are refused. The secrecy test runs for this game too. A reload restores the same card and end time. A host can switch between Pass the Salt and Out of Place with each keeping its memory. |
| Client | Pure functions are unit-tested: the countdown text, which spy counts to offer, toggling a crossing and its storage key. The place list is rendered with `react-dom/server`. |
| Manual | A full round on three real phones in both languages. Cross places off, lock the phone and come back. Let the timer run out. |

Rules are written test-first. No new test tooling.

## Boundaries

- **Always:** run tests, typecheck and lint before calling a task done; keep rules pure; add menu text in both languages; keep Pass the Salt's tests passing unchanged.
- **Ask first:** adding a dependency; deploying; changing the shared `Game` interface beyond the time parameter in this spec.
- **Never:** send the place to a spy or the spies list during a running round; let `room/` or `shared/` import a game directly; delete or weaken a test; commit without being asked.

## Success criteria

- [x] For every player count from 3 to 20, every allowed spy count deals exactly that many spies, and a larger count is refused with `too-many-spies`.
- [x] A spy's messages never contain the place, in either language. The secrecy test passes for Out of Place.
- [x] Everyone gets the same place list, spy count and end time. The ended view shows the place and the spies to everyone, and no earlier view does.
- [x] A room does not repeat a place until all have been played.
- [x] Reloading or locking the phone brings back the same card, end time and crossed-off places.
- [x] The timer reaches zero, says so, and nothing else happens.
- [x] Each language has at least 30 places.
- [x] The lobby lists both games. Choosing Out of Place shows its options, and Pass the Salt still plays as before.
- [x] The UI and place lists work in English and German, and German strings do not get cut off on a small phone.
- [x] A full round on three real phones works, from the deal to the reveal.

## Out of scope (deferred)

- Roles within a place: the biggest writing job, and places alone make a working game.
- Scoring and a results tally: the table decides the winner.
- Votes or guesses on the phone: a spy could tap everything.
- Host-picked subsets and themed packs of places.
- "Hide spy count".
- Pausing the timer, or a sound or vibration at zero.
- Spies who know each other, or a round with no spy.
- Remembering the host's last options.

## Decisions

- **Places:** written by Claude, 30 or more per language, for the owner to edit before the first dinner. Agreed 2026-12-16.
- **Ink:** plum for now, to be revisited when the game is seen on a real screen. Agreed 2026-12-16.

## Open questions

1. **A 3-player round with 1 spy.** Two non-spies is thin. Playtest it, and if it feels bad the limit could start at 4 players, which would be a shell change.
