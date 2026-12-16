import { z } from 'zod';
import {
  taskLanguage,
  type Results,
  type SecretMissionsView,
  type TaskLanguage,
} from '../../shared/protocol';
import type { Game } from '../game';
import { drawUnused } from '../random';
import { eliminate, leave, startRound, winners, type Round, type Task } from './rules';
import { tasksDe } from './tasks.de';
import { tasksEn } from './tasks.en';

const tasksByLanguage: Record<TaskLanguage, Task[]> = { en: tasksEn, de: tasksDe };

export type UsedTaskIds = Partial<Record<TaskLanguage, string[]>>;

const options = z.object({ language: taskLanguage });
const actions = z.object({ type: z.literal('caught') });

export const secretMissions: Game<
  z.infer<typeof options>,
  Round,
  SecretMissionsView,
  z.infer<typeof actions>,
  UsedTaskIds
> = {
  id: 'secret-missions',
  options,
  actions,

  start(players, { language }, memory, random) {
    const draw = drawUnused(
      tasksByLanguage[language],
      memory?.[language] ?? [],
      players.length,
      random,
    );
    const texts = draw.drawn.map((task) => task.text);
    return {
      state: startRound(players, texts, random),
      memory: { ...memory, [language]: draw.usedIds },
    };
  },

  viewFor(round, playerId, phase) {
    const mission = phase === 'running' ? round.missions[playerId] : undefined;
    return {
      mission: mission ? { target: mission.target, task: mission.task } : null,
      isOut: round.out.includes(playerId),
      results: phase === 'ended' ? resultsOf(round) : null,
    };
  },

  act(round, playerId) {
    if (!round.missions[playerId]) return { refusal: 'no-mission' };
    return { state: eliminate(round, playerId) };
  },

  leave,
};

export function resultsOf(round: Round): Results {
  return {
    scores: Object.entries(round.scores).map(([id, eliminations]) => ({ id, eliminations })),
    winners: winners(round.scores),
    unfinished: Object.entries(round.missions).map(([hunter, { target, task }]) => ({
      hunter,
      target,
      task,
    })),
  };
}
