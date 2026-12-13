import type { RoomView } from '../shared/protocol';

export function isHost(room: RoomView) {
  return room.players.some((player) => player.id === room.you && player.isHost);
}

export function hasLeft(room: RoomView) {
  return room.players.some((player) => player.id === room.you && player.hasLeft);
}

export function nameOf(room: RoomView, playerId: string) {
  return room.players.find((player) => player.id === playerId)?.name ?? '';
}

export function missionText(room: RoomView, mission: { target: string; task: string }) {
  return mission.task.replaceAll('{target}', nameOf(room, mission.target));
}
