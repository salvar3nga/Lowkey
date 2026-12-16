import type { OutOfPlaceView } from '../../shared/protocol';
import type { PlayerId, Random, RoundPhase } from '../game';
import { drawUnused, shuffle } from '../random';

export interface Place {
  id: string;
  name: string;
}

export interface Round {
  placeId: string;
  spies: PlayerId[];
  endsAt: number;
}

export function drawPlace(places: Place[], usedIds: string[], random: Random) {
  const draw = drawUnused(places, usedIds, 1, random);
  return { place: draw.drawn[0]!, usedIds: draw.usedIds };
}

export function dealRound(
  players: PlayerId[],
  place: Place,
  spyCount: number,
  endsAt: number,
  random: Random,
): Round {
  const spies = shuffle(players, random).slice(0, spyCount);
  return { placeId: place.id, spies, endsAt };
}

export function viewOf(
  round: Round,
  places: Place[],
  playerId: PlayerId,
  phase: RoundPhase,
): OutOfPlaceView {
  const place = places.find((candidate) => candidate.id === round.placeId)!.name;
  return {
    places: places.map((candidate) => candidate.name),
    spyCount: round.spies.length,
    endsAt: round.endsAt,
    card: round.spies.includes(playerId) ? { isSpy: true } : { isSpy: false, place },
    reveal: phase === 'ended' ? { place, spies: round.spies } : null,
  };
}
