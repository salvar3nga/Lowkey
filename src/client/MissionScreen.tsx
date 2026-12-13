import { useId, useRef } from 'react';
import type { RoomView } from '../shared/protocol';
import { en } from './i18n/en';

interface MissionScreenProps {
  room: RoomView;
  isConnected: boolean;
  onCaught: () => void;
}

export function MissionScreen({ room, isConnected, onCaught }: MissionScreenProps) {
  const { mission } = room;
  const targetName = room.players.find((player) => player.id === mission?.target)?.name ?? '';
  const dialogRef = useRef<HTMLDialogElement>(null);
  const questionId = useId();

  if (!mission) {
    return (
      <main>
        <h1>{en.missionTitle}</h1>
        <p>{room.isOut ? en.out : en.lastStanding}</p>
      </main>
    );
  }

  return (
    <main>
      <h1>{en.missionTitle}</h1>
      <p>{mission.task.replaceAll('{target}', targetName)}</p>
      <button type="button" disabled={!isConnected} onClick={() => dialogRef.current?.showModal()}>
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
    </main>
  );
}
