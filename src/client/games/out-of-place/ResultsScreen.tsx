import { useI18n } from '../../i18n';
import { NewRoundAction } from '../../NewRoundAction';
import type { GameScreenProps } from '../game';
import { outOfPlaceViewOf } from './view';

export function ResultsScreen({ room, isConnected, onNewRound }: GameScreenProps) {
  const { text } = useI18n();
  const reveal = outOfPlaceViewOf(room)?.reveal;
  if (!reveal) return null;
  const isSpy = (id: string) => reveal.spies.includes(id);
  const spiesFirst = room.players.toSorted((a, b) => Number(isSpy(b.id)) - Number(isSpy(a.id)));

  return (
    <main>
      <h1 className="reveal">
        <span className="label">{text.outOfPlace.placeWas}</span>
        <span className="display">{reveal.place}</span>
      </h1>
      <h2>{text.playersTitle}</h2>
      <ul className="rows">
        {spiesFirst.map((player) => (
          <li key={player.id} className={isSpy(player.id) ? 'is-spy' : undefined}>
            <span className="row-name">{player.name}</span>
            <span className="row-meta">
              {[isSpy(player.id) && text.outOfPlace.spyRole, player.hasLeft && text.leftLabel]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </li>
        ))}
      </ul>
      <div className="actions">
        <NewRoundAction room={room} isConnected={isConnected} onNewRound={onNewRound} />
      </div>
    </main>
  );
}
