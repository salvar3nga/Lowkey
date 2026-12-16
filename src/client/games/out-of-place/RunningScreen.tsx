import { useI18n } from '../../i18n';
import { Mat } from '../../Mat';
import { hasLeft, isHost } from '../../players';
import type { GameScreenProps } from '../game';
import { outOfPlaceViewOf } from './view';

export function RunningScreen({ room, isConnected, onEnd }: GameScreenProps) {
  const { text } = useI18n();
  const view = outOfPlaceViewOf(room);
  if (!view) return null;
  const { card } = view;

  return (
    <main>
      <h1 className="label">{text.outOfPlace.cardTitle}</h1>
      {hasLeft(room) ? (
        <p className="empty-mat">{text.notPlaying}</p>
      ) : (
        <Mat title={text.games['out-of-place'].name} hint={text.outOfPlace.flipHint}>
          <span className="mat-target">{card.isSpy ? text.outOfPlace.spy : card.place}</span>
        </Mat>
      )}
      <p className="hint">{text.outOfPlace.spyCount(view.spyCount)}</p>
      {isHost(room) && (
        <div className="actions">
          <button type="button" className="button plain" disabled={!isConnected} onClick={onEnd}>
            {text.endRound}
          </button>
        </div>
      )}
    </main>
  );
}
