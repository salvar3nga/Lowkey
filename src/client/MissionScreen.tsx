import { useId, useRef } from 'react';
import type { RoomView } from '../shared/protocol';
import { en } from './i18n/en';
import { isHost, missionText } from './players';

interface MissionScreenProps {
  room: RoomView;
  isConnected: boolean;
  onCaught: () => void;
  onEnd: () => void;
}

export function MissionScreen({ room, isConnected, onCaught, onEnd }: MissionScreenProps) {
  const { mission } = room;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const questionId = useId();

  return (
    <main>
      <h1>{en.missionTitle}</h1>
      {mission ? (
        <>
          <p>{missionText(room, mission)}</p>
          <button
            type="button"
            disabled={!isConnected}
            onClick={() => dialogRef.current?.showModal()}
          >
            {en.caught}
          </button>
          <dialog ref={dialogRef} aria-labelledby={questionId}>
            <h2 id={questionId}>{en.caughtQuestion}</h2>
            <p>{en.caughtWarning}</p>
            <form method="dialog">
              <button>{en.cancel}</button>
              <button onClick={onCaught}>{en.caughtConfirm}</button>
            </form>
          </dialog>
        </>
      ) : (
        <p>{room.isOut ? en.out : en.lastStanding}</p>
      )}
      {isHost(room) && (
        <button type="button" disabled={!isConnected} onClick={onEnd}>
          {en.endRound}
        </button>
      )}
    </main>
  );
}
