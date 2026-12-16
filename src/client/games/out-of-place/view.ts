import type { RoomView } from '../../../shared/protocol';

export function outOfPlaceViewOf(room: RoomView) {
  return room.game?.id === 'out-of-place' ? room.game.view : null;
}
