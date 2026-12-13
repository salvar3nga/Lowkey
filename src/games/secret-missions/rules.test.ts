import { describe, expect, test } from 'vitest';
import { dealMissions, type Missions, type Random } from './rules';

function seededRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    return state / 2 ** 31;
  };
}

function playerIds(count: number) {
  return Array.from({ length: count }, (_, i) => `p${i + 1}`);
}

function taskList(count: number) {
  return Array.from({ length: count }, (_, i) => `Task ${i + 1} for {target}`);
}

function followTargets(missions: Missions, start: string) {
  const visited = [start];
  let current = missions[start]!.target;
  while (current !== start && visited.length <= Object.keys(missions).length) {
    visited.push(current);
    current = missions[current]!.target;
  }
  return visited;
}

describe('dealing missions', () => {
  const counts = Array.from({ length: 18 }, (_, i) => i + 3);

  test.each(counts)('%i players form one single loop', (count) => {
    for (let seed = 1; seed <= 20; seed++) {
      const players = playerIds(count);

      const missions = dealMissions(players, taskList(30), seededRandom(seed));

      expect(followTargets(missions, 'p1').toSorted()).toEqual(players.toSorted());
    }
  });

  test('gives every player a different task while there are enough', () => {
    const missions = dealMissions(playerIds(20), taskList(20), seededRandom(7));

    const tasks = Object.values(missions).map((mission) => mission.task);
    expect(new Set(tasks).size).toBe(20);
  });

  test('uses every task before repeating one', () => {
    const missions = dealMissions(playerIds(5), taskList(2), seededRandom(7));

    const tasks = Object.values(missions).map((mission) => mission.task);
    expect(new Set(tasks)).toEqual(new Set(taskList(2)));
  });

  test('deals the same missions for the same random numbers', () => {
    const deal = () => dealMissions(playerIds(8), taskList(10), seededRandom(42));

    expect(deal()).toEqual(deal());
  });

  test('deals different loops for different random numbers', () => {
    const loops = new Set(
      [1, 2, 3, 4, 5].map((seed) =>
        followTargets(dealMissions(playerIds(8), taskList(10), seededRandom(seed)), 'p1').join(),
      ),
    );

    expect(loops.size).toBeGreaterThan(1);
  });
});
