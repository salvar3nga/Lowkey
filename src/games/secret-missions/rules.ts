export type PlayerId = string;

/** Returns a number in [0, 1), like Math.random. */
export type Random = () => number;

export interface Task {
  id: string;
  text: string;
}

export interface Mission {
  target: PlayerId;
  task: string;
}

export type Missions = Record<PlayerId, Mission>;

export interface Round {
  missions: Missions;
  scores: Record<PlayerId, number>;
  out: PlayerId[];
}

export function startRound(playerIds: PlayerId[], tasks: string[], random: Random): Round {
  const scores = Object.fromEntries(playerIds.map((player) => [player, 0]));
  return { missions: dealMissions(playerIds, tasks, random), scores, out: [] };
}

export function dealMissions(playerIds: PlayerId[], tasks: string[], random: Random): Missions {
  const order = shuffle(playerIds, random);
  const shuffledTasks = shuffle(tasks, random);
  return Object.fromEntries(
    order.map((hunter, i) => [
      hunter,
      {
        target: order[(i + 1) % order.length]!,
        task: shuffledTasks[i % shuffledTasks.length]!,
      },
    ]),
  );
}

export function drawTasks(tasks: Task[], usedIds: string[], count: number, random: Random) {
  const unused = tasks.filter((task) => !usedIds.includes(task.id));
  const isStartingOver = unused.length < count;
  const drawn = shuffle(isStartingOver ? tasks : unused, random).slice(0, count);
  const drawnIds = drawn.map((task) => task.id);
  return { drawn, usedIds: isStartingOver ? drawnIds : [...usedIds, ...drawnIds] };
}

export function eliminate(round: Round, caught: PlayerId): Round {
  const missions = handOver(round.missions, caught);
  if (!missions) return round;

  const hunter = hunterOf(round.missions, caught);
  return {
    missions,
    scores: { ...round.scores, [hunter]: (round.scores[hunter] ?? 0) + 1 },
    out: [...round.out, caught],
  };
}

export function leave(round: Round, leaver: PlayerId): Round {
  const missions = handOver(round.missions, leaver);
  return missions ? { ...round, missions } : round;
}

export function winners(scores: Record<PlayerId, number>): PlayerId[] {
  const best = Math.max(0, ...Object.values(scores));
  return Object.keys(scores).filter((player) => best > 0 && scores[player] === best);
}

function handOver(missions: Missions, gone: PlayerId) {
  const { [gone]: inherited, ...rest } = missions;
  if (!inherited) return null;

  const hunter = hunterOf(missions, gone);
  // With two players left, the inherited target is the hunter, so the hunter is the last one standing.
  if (inherited.target === hunter) delete rest[hunter];
  else rest[hunter] = inherited;
  return rest;
}

function hunterOf(missions: Missions, target: PlayerId) {
  return Object.keys(missions).find((hunter) => missions[hunter]!.target === target)!;
}

function shuffle<T>(items: T[], random: Random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
