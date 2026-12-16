import type { ClientGame } from '../game';
import { MissionScreen } from './MissionScreen';
import { ResultsScreen } from './ResultsScreen';
import { StartForm } from './StartForm';

export const secretMissionsClient: ClientGame = {
  accentClass: 'game-pass-the-salt',
  StartForm,
  RunningScreen: MissionScreen,
  ResultsScreen,
};
