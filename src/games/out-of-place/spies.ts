// More spies need more players, so the table still has a fair chance.
export function maxSpies(playerCount: number) {
  if (playerCount >= 12) return 3;
  if (playerCount >= 6) return 2;
  return 1;
}

export function spyCountsFor(playerCount: number) {
  return Array.from({ length: maxSpies(playerCount) }, (_, i) => i + 1);
}
