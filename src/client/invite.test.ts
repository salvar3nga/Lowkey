import { describe, expect, test } from 'vitest';
import { codeFromSearch, inviteUrl, toRoomCode } from './invite';

describe('room code input', () => {
  test('keeps up to four letters, in upper case', () => {
    expect(toRoomCode(' ab-1cdef')).toBe('ABCD');
  });
});

describe('invite link', () => {
  test('carries the room code back to the reader', () => {
    const { search } = new URL(inviteUrl('https://lowkey.test', 'ABCD'));

    expect(codeFromSearch(search)).toBe('ABCD');
  });

  test('gives no code for a plain address', () => {
    expect(codeFromSearch('')).toBe('');
  });
});
