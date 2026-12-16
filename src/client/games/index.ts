import { gameId, type GameId } from '../../shared/protocol';
import type { ClientGame } from './game';
import { outOfPlaceClient } from './out-of-place';
import { secretMissionsClient } from './secret-missions';

export const clientGames = {
  'secret-missions': secretMissionsClient,
  'out-of-place': outOfPlaceClient,
} satisfies Record<GameId, ClientGame>;

export const gameIds = gameId.options;
