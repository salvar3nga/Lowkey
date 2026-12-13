import { describe, expect, test } from 'vitest';
import {
  dealMissions,
  drawTasks,
  eliminate,
  leave,
  startRound,
  winners,
  type Missions,
  type Random,
  type Round,
} from './rules';
import { tasksDe } from './tasks.de';
import { tasksEn } from './tasks.en';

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

const counts = Array.from({ length: 18 }, (_, i) => i + 3);

describe('dealing missions', () => {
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

function idTasks(count: number) {
  return Array.from({ length: count }, (_, i) => ({ id: `t${i + 1}`, text: `Task ${i + 1}` }));
}

function idsOf(tasks: { id: string }[]) {
  return tasks.map((task) => task.id);
}

describe('drawing tasks', () => {
  test('draws only tasks that were not used yet', () => {
    const { drawn } = drawTasks(idTasks(6), ['t1', 't2', 't3'], 3, seededRandom(1));

    expect(idsOf(drawn).toSorted()).toEqual(['t4', 't5', 't6']);
  });

  test('adds the drawn tasks to the used ones', () => {
    const { drawn, usedIds } = drawTasks(idTasks(10), ['t1'], 3, seededRandom(1));

    expect(usedIds).toEqual(['t1', ...idsOf(drawn)]);
  });

  test('starts over from the whole list when too few unused tasks are left', () => {
    const { drawn, usedIds } = drawTasks(idTasks(5), ['t1', 't2', 't3'], 3, seededRandom(1));

    expect(drawn).toHaveLength(3);
    expect(usedIds).toEqual(idsOf(drawn));
  });

  test('draws the same tasks for the same random numbers', () => {
    const draw = () => drawTasks(idTasks(10), [], 4, seededRandom(42));

    expect(draw()).toEqual(draw());
  });
});

function roundOf(missions: Missions): Round {
  return { missions, scores: {}, out: [] };
}

const threeInALoop = roundOf({
  ana: { target: 'ben', task: 'Task A' },
  ben: { target: 'cleo', task: 'Task B' },
  cleo: { target: 'ana', task: 'Task C' },
});

describe('starting a round', () => {
  test('deals missions with zero points each and nobody out', () => {
    const round = startRound(playerIds(3), taskList(3), seededRandom(1));

    expect(Object.keys(round.missions)).toHaveLength(3);
    expect(round.scores).toEqual({ p1: 0, p2: 0, p3: 0 });
    expect(round.out).toEqual([]);
  });
});

describe('being caught', () => {
  test("gives the hunter the caught player's mission and one point", () => {
    const round = eliminate(threeInALoop, 'ben');

    expect(round.missions).toEqual({
      ana: { target: 'cleo', task: 'Task B' },
      cleo: { target: 'ana', task: 'Task C' },
    });
    expect(round.scores).toEqual({ ana: 1 });
    expect(round.out).toEqual(['ben']);
  });

  test('adds up points for the same hunter', () => {
    const fourInALoop = roundOf({
      ana: { target: 'ben', task: 'Task A' },
      ben: { target: 'cleo', task: 'Task B' },
      cleo: { target: 'dan', task: 'Task C' },
      dan: { target: 'ana', task: 'Task D' },
    });

    const round = eliminate(eliminate(fourInALoop, 'ben'), 'cleo');

    expect(round.missions.ana).toEqual({ target: 'dan', task: 'Task C' });
    expect(round.scores).toEqual({ ana: 2 });
  });

  test('leaves the last player standing with no mission', () => {
    const round = eliminate(eliminate(threeInALoop, 'ben'), 'cleo');

    expect(round.missions).toEqual({});
    expect(round.scores).toEqual({ ana: 2 });
    expect(round.out).toEqual(['ben', 'cleo']);
  });

  test('changes nothing for a player without a mission', () => {
    const round = eliminate(threeInALoop, 'ben');

    expect(eliminate(round, 'ben')).toBe(round);
  });

  test('does not change the round it is given', () => {
    const before = structuredClone(threeInALoop);

    eliminate(threeInALoop, 'ben');

    expect(threeInALoop).toEqual(before);
  });

  test.each(counts)('keeps one loop with %i players until one is left', (count) => {
    const random = seededRandom(count);
    let round = startRound(playerIds(count), taskList(30), random);

    for (let remaining = count; remaining > 1; remaining--) {
      const players = Object.keys(round.missions);
      expect(followTargets(round.missions, players[0]!).toSorted()).toEqual(players.toSorted());
      round = eliminate(round, players[Math.floor(random() * players.length)]!);
    }

    expect(round.missions).toEqual({});
    expect(round.out).toHaveLength(count - 1);
  });
});

describe('leaving', () => {
  test("gives the hunter the leaver's mission and no point", () => {
    const round = leave(threeInALoop, 'ben');

    expect(round.missions).toEqual({
      ana: { target: 'cleo', task: 'Task B' },
      cleo: { target: 'ana', task: 'Task C' },
    });
    expect(round.scores).toEqual({});
    expect(round.out).toEqual([]);
  });

  test('with two players left, leaves the hunter standing with no mission', () => {
    const twoLeft = eliminate(threeInALoop, 'ben');

    const round = leave(twoLeft, 'cleo');

    expect(round.missions).toEqual({});
    expect(round.scores).toEqual({ ana: 1 });
  });

  test('keeps the points the leaver already earned', () => {
    const round = leave(eliminate(threeInALoop, 'ben'), 'ana');

    expect(round.scores).toEqual({ ana: 1 });
  });

  test('changes nothing for a player without a mission', () => {
    const round = eliminate(threeInALoop, 'ben');

    expect(leave(round, 'ben')).toBe(round);
  });
});

describe.each([
  ['English', tasksEn],
  ['German', tasksDe],
])('the %s task list', (_language, tasks) => {
  test('has at least 20 different tasks', () => {
    expect(new Set(tasks.map((task) => task.text)).size).toBeGreaterThanOrEqual(20);
  });

  test('gives every task its own id', () => {
    expect(new Set(idsOf(tasks)).size).toBe(tasks.length);
  });

  test.each(tasks.map((task) => task.text))('names the target in "%s"', (text) => {
    expect(text).toContain('{target}');
  });
});

describe('winners', () => {
  test('is the player with the most points', () => {
    expect(winners({ ana: 1, ben: 3, cleo: 2 })).toEqual(['ben']);
  });

  test('are shared on a tie', () => {
    expect(winners({ ana: 2, ben: 1, cleo: 2 })).toEqual(['ana', 'cleo']);
  });

  test('are nobody when nobody scored', () => {
    expect(winners({})).toEqual([]);
  });
});
