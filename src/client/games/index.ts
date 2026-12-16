import { gameId, type GameId } from '../../shared/protocol';
import type { ClientGame } from './game';
import { secretMissionsClient } from './secret-missions';

export const clientGames = {
  'secret-missions': secretMissionsClient,
} satisfies Record<GameId, ClientGame>;

export const gameIds = gameId.options;
