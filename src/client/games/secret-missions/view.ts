import type { RoomView } from '../../../shared/protocol';

export function secretMissionsViewOf(room: RoomView) {
  return room.game?.id === 'secret-missions' ? room.game.view : null;
}
