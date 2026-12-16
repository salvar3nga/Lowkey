import type { ClientGame } from '../game';
import { ResultsScreen } from './ResultsScreen';
import { RunningScreen } from './RunningScreen';
import { StartForm } from './StartForm';

export const outOfPlaceClient: ClientGame = {
  accentClass: 'game-out-of-place',
  StartForm,
  RunningScreen,
  ResultsScreen,
};
