import type { Missions } from '../games/secret-missions/rules';
import { MAX_PLAYERS, MIN_PLAYERS } from '../shared/protocol';

export interface Player {
  id: string;
  name: string;
  token: string;
}

export interface RoomState {
  code: string;
  hostId: string;
  players: Player[];
  round?: { missions: Missions };
}

export function createPlayer(name: string): Player {
  return { id: crypto.randomUUID(), name, token: crypto.randomUUID() };
}

export function admissionProblem(room: RoomState, name: string) {
  if (room.round) return 'round-running';
  if (room.players.length >= MAX_PLAYERS) return 'room-full';
  const isTaken = room.players.some((player) => player.name.toLowerCase() === name.toLowerCase());
  return isTaken ? 'name-taken' : null;
}

export function startProblem(room: RoomState, playerId: string) {
  if (playerId !== room.hostId) return 'not-host';
  if (room.round) return 'round-running';
  return room.players.length < MIN_PLAYERS ? 'too-few-players' : null;
}
