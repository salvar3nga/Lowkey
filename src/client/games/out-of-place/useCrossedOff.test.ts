import { describe, expect, test } from 'vitest';
import { crossedInRound, crossingsKey, toggled } from './useCrossedOff';

describe('crossing off a place', () => {
  test('crosses off a place that was not crossed', () => {
    expect(toggled(['Bank'], 'Zoo')).toEqual(['Bank', 'Zoo']);
  });

  test('brings back a place that was crossed', () => {
    expect(toggled(['Bank', 'Zoo'], 'Bank')).toEqual(['Zoo']);
  });
});

describe('where crossings are kept', () => {
  test('each room has its own key', () => {
    expect(crossingsKey('ABCD')).not.toBe(crossingsKey('WXYZ'));
  });

  test('restores the crossings of the same round', () => {
    const stored = JSON.stringify({ round: 42, crossed: ['Bank'] });

    expect(crossedInRound(stored, 42)).toEqual(['Bank']);
  });

  test('starts fresh in a new round', () => {
    const stored = JSON.stringify({ round: 42, crossed: ['Bank'] });

    expect(crossedInRound(stored, 43)).toEqual([]);
  });

  test.each([
    ['nothing stored', null],
    ['something unreadable', '{oops'],
  ])('starts fresh with %s', (_case, stored) => {
    expect(crossedInRound(stored, 42)).toEqual([]);
  });
});
