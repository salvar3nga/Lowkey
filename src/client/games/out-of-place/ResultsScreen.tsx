import { useI18n } from '../../i18n';
import { NewRoundAction } from '../../NewRoundAction';
import { nameOf } from '../../players';
import type { GameScreenProps } from '../game';
import { outOfPlaceViewOf } from './view';

export function ResultsScreen({ room, isConnected, onNewRound }: GameScreenProps) {
  const { text } = useI18n();
  const reveal = outOfPlaceViewOf(room)?.reveal;
  if (!reveal) return null;

  return (
    <main>
      <h1 className="display">{text.outOfPlace.revealTitle}</h1>
      <p className="winners">{text.outOfPlace.placeWas(reveal.place)}</p>
      <p>{text.outOfPlace.spiesWere(reveal.spies.map((id) => nameOf(room, id)))}</p>
      <div className="actions">
        <NewRoundAction room={room} isConnected={isConnected} onNewRound={onNewRound} />
      </div>
    </main>
  );
}
