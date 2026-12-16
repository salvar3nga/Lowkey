import { describe, expect, test } from 'vitest';
import { maxSpies, spyCountsFor } from './spies';

describe('how many spies a group allows', () => {
  test.each([
    [3, 1],
    [5, 1],
    [6, 2],
    [11, 2],
    [12, 3],
    [20, 3],
  ])('%i players allow up to %i', (players, limit) => {
    expect(maxSpies(players)).toBe(limit);
  });

  test('offers every count from 1 up to the limit', () => {
    expect(spyCountsFor(4)).toEqual([1]);
    expect(spyCountsFor(8)).toEqual([1, 2]);
    expect(spyCountsFor(15)).toEqual([1, 2, 3]);
  });

  test.each(Array.from({ length: 18 }, (_, i) => i + 3))(
    '%i players are never offered more than the limit',
    (players) => {
      expect(spyCountsFor(players)).not.toContain(maxSpies(players) + 1);
    },
  );
});
