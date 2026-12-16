import { resultsOf } from '../games/secret-missions';
import type { RoomView } from '../shared/protocol';
import { phaseOf, type RoomState } from './lobby';

// The only place that decides what a player may see. Copy fields explicitly, never spread.
export function viewFor(room: RoomState, playerId: string): RoomView {
  const phase = phaseOf(room);
  const mission = phase === 'running' ? room.round?.missions[playerId] : undefined;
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
    mission: mission ? { target: mission.target, task: mission.task } : null,
    isOut: room.round?.out.includes(playerId) ?? false,
    results: phase === 'ended' && room.round ? resultsOf(room.round) : null,
  };
}
