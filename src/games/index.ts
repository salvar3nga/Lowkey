import type { GameId } from '../shared/protocol';
import { defineGame, type AnyGame } from './game';
import { secretMissions } from './secret-missions';

export const games: Record<GameId, AnyGame> = {
  'secret-missions': defineGame(secretMissions),
};
