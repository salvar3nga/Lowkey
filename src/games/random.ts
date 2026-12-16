import type { Random } from './game';

export function shuffle<T>(items: T[], random: Random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Draws items whose ids are not in `usedIds`, starting over from the whole list when too few are left. */
export function drawUnused<T extends { id: string }>(
  items: T[],
  usedIds: string[],
  count: number,
  random: Random,
) {
  const unused = items.filter((item) => !usedIds.includes(item.id));
  const isStartingOver = unused.length < count;
  const drawn = shuffle(isStartingOver ? items : unused, random).slice(0, count);
  const drawnIds = drawn.map((item) => item.id);
  return { drawn, usedIds: isStartingOver ? drawnIds : [...usedIds, ...drawnIds] };
}
