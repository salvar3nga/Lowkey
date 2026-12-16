import type { z } from 'zod';
import type { GameId } from '../shared/protocol';
import { readStorage, writeStorage } from './storage';

export function lastOptionsKey(game: GameId) {
  return `lowkey.options.${game}`;
}

export function parseLastOptions<T>(stored: string | null, schema: z.ZodType<T>) {
  try {
    const parsed = schema.safeParse(JSON.parse(stored ?? 'null'));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/** The settings this phone last started a round of `game` with, so the host only sets them once. */
export function lastOptions<T>(game: GameId, schema: z.ZodType<T>) {
  return parseLastOptions(readStorage(lastOptionsKey(game)), schema);
}

export function rememberOptions(game: GameId, options: unknown) {
  writeStorage(lastOptionsKey(game), JSON.stringify(options));
}
