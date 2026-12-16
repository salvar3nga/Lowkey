import type { GameId } from '../../shared/protocol';
import type { ClientGame } from './game';
import { secretMissionsClient } from './secret-missions';

export const clientGames = {
  'secret-missions': secretMissionsClient,
} satisfies Record<GameId, ClientGame>;

// Until the lobby lets the host choose, the first game is the one every room plays.
export const firstGameId = 'secret-missions' satisfies GameId;
