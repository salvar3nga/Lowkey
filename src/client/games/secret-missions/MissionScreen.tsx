import type { RoomView, SecretMissionsView } from '../../../shared/protocol';
import { ConfirmButton } from '../../ConfirmButton';
import { EndRoundButton } from '../../EndRoundButton';
import { useI18n, type Messages } from '../../i18n';
import { Mat } from '../../Mat';
import { hasLeft, isHost, missionText, nameOf } from '../../players';
import { secretMissionsViewOf } from './view';

interface MissionScreenProps {
  room: RoomView;
  isConnected: boolean;
  onAction: (action: unknown) => void;
  onEnd: () => void;
}

export function MissionScreen({ room, isConnected, onAction, onEnd }: MissionScreenProps) {
  const { text } = useI18n();
  const view = secretMissionsViewOf(room);
  if (!view) return null;
  const { mission } = view;

  return (
    <main>
      <h1 className="label">{text.secretMissions.missionTitle}</h1>
      {mission ? (
        <Mat title={text.games['secret-missions'].name} hint={text.secretMissions.flipHint}>
          <span className="mat-target">{nameOf(room, mission.target)}</span>
          <span className="mat-task">{missionText(room, mission)}</span>
        </Mat>
      ) : (
        <p className="empty-mat">{noMissionText(room, view, text)}</p>
      )}
      <div className="actions">
        {mission && (
          <ConfirmButton
            className="button secondary"
            label={text.secretMissions.caught}
            question={text.secretMissions.caughtQuestion}
            warning={text.secretMissions.caughtWarning}
            confirmLabel={text.secretMissions.caughtConfirm}
            disabled={!isConnected}
            onConfirm={() => onAction({ type: 'caught' })}
          />
        )}
        {isHost(room) && (
          <EndRoundButton game="secret-missions" isConnected={isConnected} onEnd={onEnd} />
        )}
      </div>
    </main>
  );
}

function noMissionText(room: RoomView, view: SecretMissionsView, text: Messages) {
  if (hasLeft(room)) return text.notPlaying;
  return view.isOut ? text.secretMissions.out : text.secretMissions.lastStanding;
}
