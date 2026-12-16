import { describe, expect, test } from 'vitest';
import { secondsLeft, timeLeftText } from './countdown';

const ENDS_AT = 1_800_000_000_000;

describe('seconds left', () => {
  test('counts whole seconds to the end', () => {
    expect(secondsLeft(ENDS_AT, ENDS_AT - 8 * 60 * 1000)).toBe(480);
  });

  test('rounds a part-second up, so zero only shows at the end', () => {
    expect(secondsLeft(ENDS_AT, ENDS_AT - 1)).toBe(1);
    expect(secondsLeft(ENDS_AT, ENDS_AT - 1999)).toBe(2);
  });

  test('is zero at the end and after it', () => {
    expect(secondsLeft(ENDS_AT, ENDS_AT)).toBe(0);
    expect(secondsLeft(ENDS_AT, ENDS_AT + 5000)).toBe(0);
  });
});

describe('time left as text', () => {
  test.each([
    [600, '10:00'],
    [480, '8:00'],
    [61, '1:01'],
    [59, '0:59'],
    [0, '0:00'],
  ])('%i seconds read %s', (seconds, text) => {
    expect(timeLeftText(seconds)).toBe(text);
  });
});
