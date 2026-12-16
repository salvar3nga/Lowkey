import type { RoomView, SecretMissionsView } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { useI18n, type Messages } from './i18n';
import { MissionMat } from './MissionMat';
import { hasLeft, isHost, missionText, nameOf } from './players';

interface MissionScreenProps {
  room: RoomView;
  view: SecretMissionsView;
  isConnected: boolean;
  onCaught: () => void;
  onEnd: () => void;
}

export function MissionScreen({ room, view, isConnected, onCaught, onEnd }: MissionScreenProps) {
  const { text } = useI18n();
  const { mission } = view;

  return (
    <main>
      <h1 className="label">{text.missionTitle}</h1>
      {mission ? (
        <MissionMat targetName={nameOf(room, mission.target)} task={missionText(room, mission)} />
      ) : (
        <p className="empty-mat">{noMissionText(room, view, text)}</p>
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

function noMissionText(room: RoomView, view: SecretMissionsView, text: Messages) {
  if (hasLeft(room)) return text.notPlaying;
  return view.isOut ? text.out : text.lastStanding;
}
