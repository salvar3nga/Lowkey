import { describe, expect, test } from 'vitest';
import type { Random } from './game';
import { drawUnused } from './random';

function seededRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    return state / 2 ** 31;
  };
}

function items(count: number) {
  return Array.from({ length: count }, (_, i) => ({ id: `t${i + 1}`, text: `Task ${i + 1}` }));
}

function idsOf(drawn: { id: string }[]) {
  return drawn.map((item) => item.id);
}

describe('drawing unused items', () => {
  test('draws only items that were not used yet', () => {
    const { drawn } = drawUnused(items(6), ['t1', 't2', 't3'], 3, seededRandom(1));

    expect(idsOf(drawn).toSorted()).toEqual(['t4', 't5', 't6']);
  });

  test('adds the drawn items to the used ones', () => {
    const { drawn, usedIds } = drawUnused(items(10), ['t1'], 3, seededRandom(1));

    expect(usedIds).toEqual(['t1', ...idsOf(drawn)]);
  });

  test('starts over from the whole list when too few unused items are left', () => {
    const { drawn, usedIds } = drawUnused(items(5), ['t1', 't2', 't3'], 3, seededRandom(1));

    expect(drawn).toHaveLength(3);
    expect(usedIds).toEqual(idsOf(drawn));
  });

  test('draws the same items for the same random numbers', () => {
    const draw = () => drawUnused(items(10), [], 4, seededRandom(42));

    expect(draw()).toEqual(draw());
  });
});
