import { z } from 'zod';
import { describe, expect, test } from 'vitest';
import { lastOptionsKey, parseLastOptions } from './lastOptions';

const schema = z.object({ minutes: z.number() });

describe("the host's last round settings", () => {
  test('each game has its own key', () => {
    expect(lastOptionsKey('secret-missions')).not.toBe(lastOptionsKey('out-of-place'));
  });

  test('restores settings that still fit the game', () => {
    expect(parseLastOptions(JSON.stringify({ minutes: 9 }), schema)).toEqual({ minutes: 9 });
  });

  test.each([
    ['nothing stored', null],
    ['something unreadable', '{oops'],
    ['settings an older version saved', JSON.stringify({ minutes: 'nine' })],
  ])('falls back to the defaults with %s', (_case, stored) => {
    expect(parseLastOptions(stored, schema)).toBeUndefined();
  });
});
