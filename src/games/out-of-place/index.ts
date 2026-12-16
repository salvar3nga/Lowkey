import { z } from 'zod';
import { taskLanguage, type OutOfPlaceView, type TaskLanguage } from '../../shared/protocol';
import type { Game } from '../game';
import { placesDe } from './places.de';
import { placesEn } from './places.en';
import { dealRound, drawPlace, viewOf, type Place, type Round } from './rules';
import { maxSpies } from './spies';

const placesByLanguage: Record<TaskLanguage, Place[]> = { en: placesEn, de: placesDe };

const MINUTE_MS = 60 * 1000;

export type UsedPlaceIds = Partial<Record<TaskLanguage, string[]>>;

interface State {
  language: TaskLanguage;
  round: Round;
}

const options = z.object({
  language: taskLanguage,
  spyCount: z.number().int().min(1),
  minutes: z.number().int().min(6).max(10),
});
// The phone only shows what was dealt; the table decides everything else out loud.
const actions = z.never();

export const outOfPlace: Game<
  z.infer<typeof options>,
  State,
  OutOfPlaceView,
  z.infer<typeof actions>,
  UsedPlaceIds
> = {
  id: 'out-of-place',
  options,
  actions,

  start(players, { language, spyCount, minutes }, memory, random, now) {
    if (spyCount > maxSpies(players.length)) return { refusal: 'too-many-spies' };

    const draw = drawPlace(placesByLanguage[language], memory?.[language] ?? [], random);
    const round = dealRound(players, draw.place, spyCount, now + minutes * MINUTE_MS, random);
    return { state: { language, round }, memory: { ...memory, [language]: draw.usedIds } };
  },

  viewFor({ language, round }, playerId, phase) {
    return viewOf(round, placesByLanguage[language], playerId, phase);
  },

  act: (state) => ({ state }),
  leave: (state) => state,
};
