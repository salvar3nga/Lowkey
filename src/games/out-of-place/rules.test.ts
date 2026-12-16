import { describe, expect, test } from 'vitest';
import { seededRandom } from '../seeded-random';
import { placesDe } from './places.de';
import { placesEn } from './places.en';
import { dealRound, drawPlace, viewOf, type Place } from './rules';
import { spyCountsFor } from './spies';

const ENDS_AT = 1_800_000_000_000;

function playerIds(count: number) {
  return Array.from({ length: count }, (_, i) => `p${i + 1}`);
}

const places: Place[] = [
  { id: 'beach', name: 'Beach' },
  { id: 'bank', name: 'Bank' },
  { id: 'zoo', name: 'Zoo' },
];

describe('dealing a round', () => {
  const deals = playerIds(18).flatMap((_, i) => {
    const count = i + 3;
    return spyCountsFor(count).map((spyCount) => [count, spyCount] as const);
  });

  test.each(deals)('%i players with %i spies', (count, spyCount) => {
    for (let seed = 1; seed <= 10; seed++) {
      const players = playerIds(count);

      const round = dealRound(players, places[1]!, spyCount, ENDS_AT, seededRandom(seed));

      expect(round.spies).toHaveLength(spyCount);
      expect(new Set(round.spies).size).toBe(spyCount);
      for (const spy of round.spies) expect(players).toContain(spy);
      expect(round.placeId).toBe('bank');
      expect(round.endsAt).toBe(ENDS_AT);
    }
  });

  test('picks different spies for different random numbers', () => {
    const spies = new Set(
      [1, 2, 3, 4, 5].map((seed) =>
        dealRound(playerIds(8), places[0]!, 1, ENDS_AT, seededRandom(seed)).spies.join(),
      ),
    );

    expect(spies.size).toBeGreaterThan(1);
  });
});

describe('drawing a place', () => {
  test('skips places that were already played', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const { place } = drawPlace(places, ['beach', 'zoo'], seededRandom(seed));

      expect(place.id).toBe('bank');
    }
  });

  test('remembers the drawn place', () => {
    const { place, usedIds } = drawPlace(places, ['beach'], seededRandom(1));

    expect(usedIds).toEqual(['beach', place.id]);
  });

  test('plays every place once before repeating one', () => {
    let usedIds: string[] = [];
    const drawn = places.map((_, i) => {
      const draw = drawPlace(places, usedIds, seededRandom(i + 1));
      usedIds = draw.usedIds;
      return draw.place.id;
    });

    expect(drawn.toSorted()).toEqual(['bank', 'beach', 'zoo']);
  });

  test('starts over once every place was played', () => {
    const { usedIds } = drawPlace(places, ['beach', 'bank', 'zoo'], seededRandom(1));

    expect(usedIds).toHaveLength(1);
  });
});

describe('what each player sees', () => {
  const round = { placeId: 'zoo', spies: ['p2'], endsAt: ENDS_AT };

  test('a spy is told they are the spy, and no place', () => {
    expect(viewOf(round, places, 'p2', 'running').card).toEqual({ isSpy: true });
  });

  test('everyone else is told the place', () => {
    expect(viewOf(round, places, 'p1', 'running').card).toEqual({ isSpy: false, place: 'Zoo' });
  });

  test('everyone gets the same list, spy count and end time', () => {
    for (const player of ['p1', 'p2', 'p3']) {
      const { places: names, spyCount, endsAt } = viewOf(round, places, player, 'running');

      expect(names).toEqual(['Beach', 'Bank', 'Zoo']);
      expect(spyCount).toBe(1);
      expect(endsAt).toBe(ENDS_AT);
    }
  });

  test('nobody sees the reveal while the round is running', () => {
    for (const player of ['p1', 'p2']) {
      expect(viewOf(round, places, player, 'running').reveal).toBeNull();
    }
  });

  test('everyone sees the place and the spies once the round has ended', () => {
    for (const player of ['p1', 'p2']) {
      expect(viewOf(round, places, player, 'ended').reveal).toEqual({
        place: 'Zoo',
        spies: ['p2'],
      });
    }
  });

  test('a player who is not a spy learns nothing about who is', () => {
    const view = (spies: string[]) => viewOf({ ...round, spies }, places, 'p1', 'running');

    expect(view(['p2'])).toEqual(view(['p3']));
    expect(view(['p2', 'p3'])).toEqual(view(['p3', 'p4']));
  });
});

describe.each([
  ['English', placesEn],
  ['German', placesDe],
])('the %s place list', (_language, list) => {
  test('has at least 30 places', () => {
    expect(list.length).toBeGreaterThanOrEqual(30);
  });

  test('gives every place its own id and name', () => {
    expect(new Set(list.map((place) => place.id)).size).toBe(list.length);
    expect(new Set(list.map((place) => place.name)).size).toBe(list.length);
  });

  test('shows a spy the same thing whichever place was dealt', () => {
    const spyViewAt = (place: Place) =>
      JSON.stringify(
        viewOf({ placeId: place.id, spies: ['p1'], endsAt: ENDS_AT }, list, 'p1', 'running'),
      );

    const first = spyViewAt(list[0]!);
    for (const place of list) expect(spyViewAt(place)).toBe(first);
  });
});
