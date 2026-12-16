import type { GameId } from '../shared/protocol';
import { defineGame, type AnyGame } from './game';
import { secretMissions } from './secret-missions';

const registered = {
  'secret-missions': defineGame(secretMissions),
} satisfies Record<GameId, AnyGame>;

// Looked up by whatever id a phone sends, so it is keyed by plain strings.
export const games: Record<string, AnyGame> = registered;
