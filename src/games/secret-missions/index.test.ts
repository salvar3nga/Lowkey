import { describe, expect, test } from 'vitest';
import { secretMissions } from '.';
import type { Random } from './rules';
import { tasksDe } from './tasks.de';
import { tasksEn } from './tasks.en';

const players = ['p1', 'p2', 'p3'];
const noRandomness: Random = () => 0;

function started(language: 'en' | 'de' = 'en') {
  const result = secretMissions.start(players, { language }, undefined, Math.random, 0);
  if ('refusal' in result) throw new Error(`Refused: ${result.refusal}`);
  return result;
}

function textsOf(language: 'en' | 'de') {
  return (language === 'en' ? tasksEn : tasksDe).map((task) => task.text);
}

describe('options and actions', () => {
  test('options accept a known language and reject others', () => {
    expect(secretMissions.options.safeParse({ language: 'de' }).success).toBe(true);
    expect(secretMissions.options.safeParse({ language: 'fr' }).success).toBe(false);
    expect(secretMissions.options.safeParse({}).success).toBe(false);
  });

  test('the only action is being caught', () => {
    expect(secretMissions.actions.safeParse({ type: 'caught' }).success).toBe(true);
    expect(secretMissions.actions.safeParse({ type: 'win' }).success).toBe(false);
  });
});

describe('start', () => {
  test('deals one mission per player from the chosen language', () => {
    const { state } = started('de');

    expect(Object.keys(state.missions).sort()).toEqual(players);
    for (const { task } of Object.values(state.missions)) {
      expect(textsOf('de')).toContain(task);
    }
  });

  test('remembers the dealt tasks per language', () => {
    const { memory } = started('en');

    expect(memory.en).toHaveLength(players.length);
    expect(memory.de).toBeUndefined();
  });

  test('skips tasks remembered from an earlier round', () => {
    const first = started('en');
    const second = secretMissions.start(players, { language: 'en' }, first.memory, noRandomness, 0);
    if ('refusal' in second) throw new Error(`Refused: ${second.refusal}`);

    const firstTasks = Object.values(first.state.missions).map((mission) => mission.task);
    const secondTasks = Object.values(second.state.missions).map((mission) => mission.task);
    expect(secondTasks.filter((task) => firstTasks.includes(task))).toEqual([]);
  });
});

describe('viewFor', () => {
  test('shows a player their own target and task while running', () => {
    const { state } = started();
    const own = state.missions['p1']!;

    expect(secretMissions.viewFor(state, 'p1', 'running')).toEqual({
      mission: { target: own.target, task: own.task },
      isOut: false,
      results: null,
    });
  });

  test('never contains another player’s task', () => {
    const { state } = started();
    const othersTasks = ['p2', 'p3'].map((id) => state.missions[id]!.task);

    const view = JSON.stringify(secretMissions.viewFor(state, 'p1', 'running'));

    for (const task of othersTasks) expect(view).not.toContain(task);
  });

  test('shows results and no mission once the round has ended', () => {
    const { state } = started();

    const view = secretMissions.viewFor(state, 'p1', 'ended');

    expect(view.mission).toBeNull();
    expect(view.results).not.toBeNull();
  });
});

describe('act', () => {
  test('a caught player is out and their hunter scores', () => {
    const { state } = started();
    const hunter = Object.keys(state.missions).find((id) => state.missions[id]!.target === 'p2')!;

    const result = secretMissions.act(state, 'p2', { type: 'caught' });
    if ('refusal' in result) throw new Error(`Refused: ${result.refusal}`);

    expect(result.state.out).toEqual(['p2']);
    expect(result.state.scores[hunter]).toBe(1);
  });

  test('refuses a player who has no mission', () => {
    const { state } = started();
    const after = secretMissions.act(state, 'p2', { type: 'caught' });
    if ('refusal' in after) throw new Error(`Refused: ${after.refusal}`);

    expect(secretMissions.act(after.state, 'p2', { type: 'caught' })).toEqual({
      refusal: 'no-mission',
    });
  });
});

describe('leave', () => {
  test('hands the leaver’s mission to their hunter without a point', () => {
    const { state } = started();

    const after = secretMissions.leave(state, 'p2');

    expect(after.missions['p2']).toBeUndefined();
    expect(Object.values(after.scores).every((score) => score === 0)).toBe(true);
  });
});
