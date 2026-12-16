import { z } from 'zod';

export const MAX_NAME_LENGTH = 20;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const ROOM_CODE_LENGTH = 4;

export const taskLanguage = z.enum(['en', 'de']);
export type TaskLanguage = z.infer<typeof taskLanguage>;

export const gameId = z.enum(['secret-missions', 'out-of-place']);
export type GameId = z.infer<typeof gameId>;

export const enterRoomRequest = z.object({
  name: z.string().trim().min(1).max(MAX_NAME_LENGTH),
});

export const clientMessage = z.discriminatedUnion('type', [
  z.object({ type: z.literal('hello'), token: z.string() }),
  z.object({ type: z.literal('choose'), game: z.string() }),
  z.object({ type: z.literal('start'), game: z.string(), options: z.unknown() }),
  z.object({ type: z.literal('action'), action: z.unknown() }),
  z.object({ type: z.literal('end') }),
  z.object({ type: z.literal('new-round') }),
  z.object({ type: z.literal('leave') }),
]);
export type ClientMessage = z.infer<typeof clientMessage>;

export type GameRefusal = 'no-mission' | 'too-many-spies';

export type ErrorReason =
  | GameRefusal
  | 'invalid-name'
  | 'name-taken'
  | 'room-full'
  | 'round-running'
  | 'not-host'
  | 'too-few-players'
  | 'round-not-running'
  | 'round-not-ended'
  | 'unknown-room'
  | 'unknown-token'
  | 'invalid-message';

export type Phase = 'lobby' | 'running' | 'ended';

export interface Results {
  scores: { id: string; eliminations: number }[];
  winners: string[];
  unfinished: { hunter: string; target: string; task: string }[];
}

export interface SecretMissionsView {
  mission: { target: string; task: string } | null;
  isOut: boolean;
  results: Results | null;
}

export interface OutOfPlaceView {
  places: string[];
  spyCount: number;
  /** Milliseconds since the epoch, like Date.now. */
  endsAt: number;
  card: { isSpy: true } | { isSpy: false; place: string };
  reveal: { place: string; spies: string[] } | null;
}

export type GameView =
  | { id: 'secret-missions'; view: SecretMissionsView }
  | { id: 'out-of-place'; view: OutOfPlaceView };

export interface RoomView {
  code: string;
  you: string;
  players: { id: string; name: string; isHost: boolean; hasLeft: boolean }[];
  phase: Phase;
  /** The game the host has picked for the next round, shown to everyone in the lobby. */
  nextGame: GameId | null;
  game: GameView | null;
}

export type ServerMessage =
  { type: 'room'; room: RoomView } | { type: 'left' } | { type: 'error'; reason: ErrorReason };

export interface Admission {
  code: string;
  token: string;
}
