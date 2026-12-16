import { games } from '../games';
import type { GameView, RoomView } from '../shared/protocol';
import { phaseOf, type RoomState } from './lobby';

// The only place that decides what a player may see. Copy fields explicitly, never spread.
export function viewFor(room: RoomState, playerId: string): RoomView {
  const phase = phaseOf(room);
  return {
    code: room.code,
    you: playerId,
    players: room.players.map(({ id, name, hasLeft }) => ({
      id,
      name,
      isHost: id === room.hostId,
      hasLeft: hasLeft ?? false,
    })),
    phase,
    nextGame: room.nextGame ?? null,
    game: gameViewFor(room, playerId, phase),
  };
}

function gameViewFor(room: RoomState, playerId: string, phase: RoomView['phase']) {
  if (!room.game || phase === 'lobby') return null;
  const { id, state } = room.game;
  const view = games[id]!.viewFor(state, playerId, phase);
  // The game registered under `id` produced `view`, which is what GameView says.
  return { id, view } as GameView;
}
