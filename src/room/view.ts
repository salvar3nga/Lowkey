import { winners, type Round } from '../games/secret-missions/rules';
import type { Results, RoomView } from '../shared/protocol';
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

function resultsOf(round: Round): Results {
  return {
    scores: Object.entries(round.scores).map(([id, eliminations]) => ({ id, eliminations })),
    winners: winners(round.scores),
    unfinished: Object.entries(round.missions).map(([hunter, { target, task }]) => ({
      hunter,
      target,
      task,
    })),
  };
}
