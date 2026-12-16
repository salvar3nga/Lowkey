import type { z } from 'zod';
import type { GameId, GameRefusal, Phase } from '../shared/protocol';

export type PlayerId = string;

/** Returns a number in [0, 1), like Math.random. */
export type Random = () => number;

export type RoundPhase = Exclude<Phase, 'lobby'>;

export interface Refusal {
  refusal: GameRefusal;
}

export interface Game<Options, State, View, Action, Memory> {
  id: GameId;
  options: z.ZodType<Options>;
  actions: z.ZodType<Action>;
  /** `memory` is what this game kept from earlier rounds in the same room. `now` is in milliseconds, like Date.now. */
  start(
    players: PlayerId[],
    options: Options,
    memory: Memory | undefined,
    random: Random,
    now: number,
  ): Refusal | { state: State; memory: Memory };
  /** The only way game state reaches a phone. */
  viewFor(state: State, playerId: PlayerId, phase: RoundPhase): View;
  act(state: State, playerId: PlayerId, action: Action): Refusal | { state: State };
  leave(state: State, playerId: PlayerId): State;
}

/** What the room sees: it never looks inside a game, and validates every input with the game's own schema. */
export type AnyGame = Game<unknown, unknown, unknown, unknown, unknown>;

export function defineGame<Options, State, View, Action, Memory>(
  game: Game<Options, State, View, Action, Memory>,
): AnyGame {
  return game;
}
