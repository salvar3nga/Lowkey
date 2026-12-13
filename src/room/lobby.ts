import { MAX_PLAYERS } from '../shared/protocol';

export interface Player {
  id: string;
  name: string;
  token: string;
}

export interface RoomState {
  code: string;
  hostId: string;
  players: Player[];
}

export function createPlayer(name: string): Player {
  return { id: crypto.randomUUID(), name, token: crypto.randomUUID() };
}

export function admissionProblem(room: RoomState, name: string) {
  if (room.players.length >= MAX_PLAYERS) return 'room-full';
  const isTaken = room.players.some((player) => player.name.toLowerCase() === name.toLowerCase());
  return isTaken ? 'name-taken' : null;
}
