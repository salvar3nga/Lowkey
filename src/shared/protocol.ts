import { z } from 'zod';

export const MAX_NAME_LENGTH = 20;
export const MAX_PLAYERS = 20;
export const ROOM_CODE_LENGTH = 4;

export const enterRoomRequest = z.object({
  name: z.string().trim().min(1).max(MAX_NAME_LENGTH),
});

export const clientMessage = z.object({ type: z.literal('hello'), token: z.string() });
export type ClientMessage = z.infer<typeof clientMessage>;

export type ErrorReason =
  | 'invalid-name'
  | 'name-taken'
  | 'room-full'
  | 'unknown-room'
  | 'unknown-token'
  | 'invalid-message';

export interface RoomView {
  code: string;
  you: string;
  players: { id: string; name: string; isHost: boolean }[];
}

export type ServerMessage =
  { type: 'room'; room: RoomView } | { type: 'error'; reason: ErrorReason };

export interface Admission {
  code: string;
  token: string;
}
