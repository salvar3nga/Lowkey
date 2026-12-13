import type { RoomView } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { useI18n, type Messages } from './i18n';
import { hasLeft, isHost, missionText } from './players';

interface MissionScreenProps {
  room: RoomView;
  isConnected: boolean;
  onCaught: () => void;
  onEnd: () => void;
}

export function MissionScreen({ room, isConnected, onCaught, onEnd }: MissionScreenProps) {
  const { text } = useI18n();
  const { mission } = room;

  return (
    <main>
      <h1>{text.missionTitle}</h1>
      {mission ? (
        <>
          <p>{missionText(room, mission)}</p>
          <ConfirmButton
            label={text.caught}
            question={text.caughtQuestion}
            warning={text.caughtWarning}
            confirmLabel={text.caughtConfirm}
            disabled={!isConnected}
            onConfirm={onCaught}
          />
        </>
      ) : (
        <p>{noMissionText(room, text)}</p>
      )}
      {isHost(room) && (
        <button type="button" disabled={!isConnected} onClick={onEnd}>
          {text.endRound}
        </button>
      )}
    </main>
  );
}

function noMissionText(room: RoomView, text: Messages) {
  if (hasLeft(room)) return text.notPlaying;
  return room.isOut ? text.out : text.lastStanding;
}
