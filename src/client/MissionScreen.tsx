import type { RoomView } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { en } from './i18n/en';
import { hasLeft, isHost, missionText } from './players';

interface MissionScreenProps {
  room: RoomView;
  isConnected: boolean;
  onCaught: () => void;
  onEnd: () => void;
}

export function MissionScreen({ room, isConnected, onCaught, onEnd }: MissionScreenProps) {
  const { mission } = room;

  return (
    <main>
      <h1>{en.missionTitle}</h1>
      {mission ? (
        <>
          <p>{missionText(room, mission)}</p>
          <ConfirmButton
            label={en.caught}
            question={en.caughtQuestion}
            warning={en.caughtWarning}
            confirmLabel={en.caughtConfirm}
            disabled={!isConnected}
            onConfirm={onCaught}
          />
        </>
      ) : (
        <p>{noMissionText(room)}</p>
      )}
      {isHost(room) && (
        <button type="button" disabled={!isConnected} onClick={onEnd}>
          {en.endRound}
        </button>
      )}
    </main>
  );
}

function noMissionText(room: RoomView) {
  if (hasLeft(room)) return en.notPlaying;
  return room.isOut ? en.out : en.lastStanding;
}
