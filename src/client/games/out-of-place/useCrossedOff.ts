import { useState } from 'react';

interface StoredCrossings {
  round: number;
  crossed: string[];
}

export function crossingsKey(code: string) {
  return `lowkey.crossed.${code}`;
}

export function toggled(crossed: string[], place: string) {
  return crossed.includes(place) ? crossed.filter((name) => name !== place) : [...crossed, place];
}

export function crossedInRound(stored: string | null, round: number): string[] {
  try {
    const parsed = JSON.parse(stored ?? 'null') as StoredCrossings | null;
    return parsed?.round === round ? parsed.crossed : [];
  } catch {
    return [];
  }
}

/**
 * Crossings stay on this phone and never reach the server. `round` is the round's end time,
 * which only changes when a new round starts.
 */
export function useCrossedOff(code: string, round: number) {
  const key = crossingsKey(code);
  const [crossings, setCrossings] = useState<StoredCrossings>(() => ({
    round,
    crossed: crossedInRound(readStorage(key), round),
  }));
  const crossed = crossings.round === round ? crossings.crossed : [];

  function toggle(place: string) {
    const next = { round, crossed: toggled(crossed, place) };
    setCrossings(next);
    writeStorage(key, JSON.stringify(next));
  }

  return { crossed, toggle };
}

// Storage can be missing, for example in some private modes. The list then only lives in memory.
function readStorage(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nothing to do: the crossings still work until the page reloads.
  }
}
