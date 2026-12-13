import type { RoomView } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { useI18n, type Messages } from './i18n';
import { MissionMat } from './MissionMat';
import { hasLeft, isHost, missionText, nameOf } from './players';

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
      <h1 className="label">{text.missionTitle}</h1>
      {mission ? (
        <MissionMat targetName={nameOf(room, mission.target)} task={missionText(room, mission)} />
      ) : (
        <p className="empty-mat">{noMissionText(room, text)}</p>
      )}
      <div className="actions">
        {mission && (
          <ConfirmButton
            className="button secondary"
            label={text.caught}
            question={text.caughtQuestion}
            warning={text.caughtWarning}
            confirmLabel={text.caughtConfirm}
            disabled={!isConnected}
            onConfirm={onCaught}
          />
        )}
        {isHost(room) && (
          <button type="button" className="button plain" disabled={!isConnected} onClick={onEnd}>
            {text.endRound}
          </button>
        )}
      </div>
    </main>
  );
}

function noMissionText(room: RoomView, text: Messages) {
  if (hasLeft(room)) return text.notPlaying;
  return room.isOut ? text.out : text.lastStanding;
}
