export type PlayerId = string;

/** Returns a number in [0, 1), like Math.random. */
export type Random = () => number;

export interface Mission {
  target: PlayerId;
  task: string;
}

export type Missions = Record<PlayerId, Mission>;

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

function shuffle<T>(items: T[], random: Random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
