import { z } from 'zod';

export const MAX_NAME_LENGTH = 20;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const ROOM_CODE_LENGTH = 4;

export const enterRoomRequest = z.object({
  name: z.string().trim().min(1).max(MAX_NAME_LENGTH),
});

export const clientMessage = z.discriminatedUnion('type', [
  z.object({ type: z.literal('hello'), token: z.string() }),
  z.object({ type: z.literal('start') }),
  z.object({ type: z.literal('caught') }),
]);
export type ClientMessage = z.infer<typeof clientMessage>;

export type ErrorReason =
  | 'invalid-name'
  | 'name-taken'
  | 'room-full'
  | 'round-running'
  | 'not-host'
  | 'too-few-players'
  | 'no-mission'
  | 'unknown-room'
  | 'unknown-token'
  | 'invalid-message';

export interface RoomView {
  code: string;
  you: string;
  players: { id: string; name: string; isHost: boolean }[];
  phase: 'lobby' | 'running';
  mission: { target: string; task: string } | null;
  isOut: boolean;
}

export type ServerMessage =
  { type: 'room'; room: RoomView } | { type: 'error'; reason: ErrorReason };

export interface Admission {
  code: string;
  token: string;
}
