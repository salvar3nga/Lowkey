import { useEffect, useState } from 'react';
import { EndRoundButton } from '../../EndRoundButton';
import { useI18n } from '../../i18n';
import { Mat } from '../../Mat';
import { hasLeft, isHost } from '../../players';
import type { GameScreenProps } from '../game';
import { secondsLeft, timeLeftText } from './countdown';
import { PlaceList } from './PlaceList';
import { useCrossedOff } from './useCrossedOff';
import { outOfPlaceViewOf } from './view';

export function RunningScreen({ room, isConnected, onEnd }: GameScreenProps) {
  const { text } = useI18n();
  const view = outOfPlaceViewOf(room);
  if (!view) return null;
  const { card } = view;

  return (
    <main>
      <h1 className="label">{text.outOfPlace.placeTitle}</h1>
      {hasLeft(room) ? (
        <p className="empty-mat">{text.notPlaying}</p>
      ) : (
        <Mat title={text.games['out-of-place'].name} hint={text.outOfPlace.flipHint}>
          {card.isSpy ? (
            <>
              <span className="mat-target">{text.outOfPlace.spy}</span>
              <span className="mat-task">{text.outOfPlace.spyGoal}</span>
            </>
          ) : (
            <span className="mat-target">{card.place}</span>
          )}
        </Mat>
      )}
      <Countdown endsAt={view.endsAt} />
      <p className="hint">{text.outOfPlace.spyCount(view.spyCount)}</p>
      <Places code={room.code} round={view.endsAt} places={view.places} />
      {isHost(room) && (
        <div className="actions">
          <EndRoundButton game="out-of-place" isConnected={isConnected} onEnd={onEnd} />
        </div>
      )}
    </main>
  );
}

function Countdown({ endsAt }: { endsAt: number }) {
  const { text } = useI18n();
  const [now, setNow] = useState(Date.now);
  const seconds = secondsLeft(endsAt, now);
  const isTimeUp = seconds === 0;

  useEffect(() => {
    if (isTimeUp) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isTimeUp]);

  return (
    <>
      <div className="countdown-bar">
        <p className={isTimeUp ? 'countdown is-up' : 'countdown'} role="timer">
          {isTimeUp ? text.outOfPlace.timeUp : text.outOfPlace.timeLeft(timeLeftText(seconds))}
        </p>
      </div>
      {/* A live timer would be read out every second, so only the end is announced. */}
      <p className="visually-hidden" role="status">
        {isTimeUp ? text.outOfPlace.timeUp : ''}
      </p>
    </>
  );
}

interface PlacesProps {
  code: string;
  round: number;
  places: string[];
}

function Places({ code, round, places }: PlacesProps) {
  const { text } = useI18n();
  const { crossed, toggle } = useCrossedOff(code, round);

  return (
    <section>
      <h2>{text.outOfPlace.placesTitle}</h2>
      <p className="hint">{text.outOfPlace.crossOffHint}</p>
      <PlaceList places={places} crossed={crossed} onToggle={toggle} />
    </section>
  );
}
