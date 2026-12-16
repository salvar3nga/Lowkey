import { MAX_PLAYERS, MIN_PLAYERS, type GameId, type Phase } from '../shared/protocol';

export interface Player {
  id: string;
  name: string;
  token: string;
  hasLeft?: boolean;
}

export interface RoomState {
  code: string;
  hostId: string;
  players: Player[];
  game?: { id: GameId; state: unknown };
  nextGame?: GameId;
  isRoundOver?: boolean;
  memory?: Partial<Record<GameId, unknown>>;
}

// Before games became pluggable, a room kept its round and task memory at the top level.
export function isLegacyRoom(stored: object) {
  return 'round' in stored || 'usedTaskIds' in stored;
}

export function phaseOf(room: RoomState): Phase {
  if (!room.game) return 'lobby';
  return room.isRoundOver ? 'ended' : 'running';
}

export function createPlayer(name: string): Player {
  return { id: crypto.randomUUID(), name, token: crypto.randomUUID() };
}

export function admissionProblem(room: RoomState, name: string) {
  if (room.game) return 'round-running';
  if (room.players.length >= MAX_PLAYERS) return 'room-full';
  const isTaken = room.players.some((player) => player.name.toLowerCase() === name.toLowerCase());
  return isTaken ? 'name-taken' : null;
}

export function chooseProblem(room: RoomState, playerId: string) {
  if (playerId !== room.hostId) return 'not-host';
  return room.game ? 'round-running' : null;
}

export function startProblem(room: RoomState, playerId: string) {
  const problem = chooseProblem(room, playerId);
  if (problem) return problem;
  return playingIds(room).length < MIN_PLAYERS ? 'too-few-players' : null;
}

export function playingIds(room: RoomState) {
  return room.players.filter((player) => !player.hasLeft).map((player) => player.id);
}

// A host who leaves stops playing but keeps running the room.
export function isInRoom(room: RoomState, player: Player) {
  return !player.hasLeft || player.id === room.hostId;
}

export function removeLeavers(room: RoomState) {
  room.players = room.players.filter((player) => isInRoom(room, player));
}

export function endProblem(room: RoomState, playerId: string) {
  if (playerId !== room.hostId) return 'not-host';
  return phaseOf(room) === 'running' ? null : 'round-not-running';
}

export function newRoundProblem(room: RoomState, playerId: string) {
  if (playerId !== room.hostId) return 'not-host';
  return phaseOf(room) === 'ended' ? null : 'round-not-ended';
}
