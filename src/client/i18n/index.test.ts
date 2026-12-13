import { describe, expect, test } from 'vitest';
import { pickLocale } from './index';

describe('picking the menu language', () => {
  test("follows the phone's language", () => {
    expect(pickLocale(null, ['de-DE', 'en-US'])).toBe('de');
  });

  test("takes the first of the phone's languages that exists", () => {
    expect(pickLocale(null, ['fr-FR', 'de-AT', 'en'])).toBe('de');
  });

  test('falls back to English', () => {
    expect(pickLocale(null, ['fr-FR', 'pt-PT'])).toBe('en');
    expect(pickLocale(null, [])).toBe('en');
  });

  test("prefers a language the player chose over the phone's", () => {
    expect(pickLocale('en', ['de-DE'])).toBe('en');
  });

  test('ignores a saved choice that no longer exists', () => {
    expect(pickLocale('toString', ['de-DE'])).toBe('de');
  });
});
