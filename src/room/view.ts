import type { RoomView } from '../shared/protocol';
import type { RoomState } from './lobby';

// The only place that decides what a player may see. Copy fields explicitly, never spread.
export function viewFor(room: RoomState, playerId: string): RoomView {
  return {
    code: room.code,
    you: playerId,
    players: room.players.map(({ id, name }) => ({ id, name, isHost: id === room.hostId })),
  };
}
