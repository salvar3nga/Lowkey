export function startChoice<Id extends string>(gameIds: readonly Id[], selected: Id | undefined) {
  const [only, ...others] = gameIds;
  if (only && others.length === 0) return { showList: false, active: only };
  return { showList: true, active: selected && gameIds.includes(selected) ? selected : undefined };
}
