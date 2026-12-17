import type { ComponentType } from 'react';
import type { RoomView } from '../../shared/protocol';

export interface StartFormProps {
  playerCount: number;
  isConnected: boolean;
  onStart: (options: unknown) => void;
}

export interface GameScreenProps {
  room: RoomView;
  isConnected: boolean;
  onAction: (action: unknown) => void;
  onEnd: () => void;
  onNewRound: () => void;
}

export interface ClientGame {
  accentClass: string;
  /** Printed on the game's mat in the picker. */
  Mark: ComponentType;
  StartForm: ComponentType<StartFormProps>;
  RunningScreen: ComponentType<GameScreenProps>;
  ResultsScreen: ComponentType<GameScreenProps>;
}
