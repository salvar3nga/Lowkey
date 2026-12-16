import { describe, expect, test } from 'vitest';
import { startChoice } from './lobbyGames';

describe('startChoice', () => {
  test('with one game there is no list and that game is the one to start', () => {
    expect(startChoice(['salt'], undefined)).toEqual({ showList: false, active: 'salt' });
  });

  test('with several games the host sees the list and nothing is preselected', () => {
    expect(startChoice(['salt', 'spy'], undefined)).toEqual({ showList: true, active: undefined });
  });

  test('a chosen game becomes the one to start', () => {
    expect(startChoice(['salt', 'spy'], 'spy')).toEqual({ showList: true, active: 'spy' });
  });

  test('a choice that is no longer offered counts as no choice', () => {
    expect(startChoice(['salt', 'spy'], 'gone')).toEqual({ showList: true, active: undefined });
  });
});
