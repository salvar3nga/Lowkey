import type { ClientGame } from '../game';
import { Mark } from './Mark';
import { MissionScreen } from './MissionScreen';
import { ResultsScreen } from './ResultsScreen';
import { StartForm } from './StartForm';

export const secretMissionsClient: ClientGame = {
  accentClass: 'game-pass-the-salt',
  Mark,
  StartForm,
  RunningScreen: MissionScreen,
  ResultsScreen,
};
