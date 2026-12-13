import { useState } from 'react';
import type { Admission, ErrorReason } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { HomeScreen } from './HomeScreen';
import { en } from './i18n/en';
import { forgetIdentity, restoreIdentity, saveIdentity } from './identity';
import { inviteUrl } from './invite';
import { LobbyScreen } from './LobbyScreen';
import { MissionScreen } from './MissionScreen';
import { hasLeft, isHost } from './players';
import { ResultsScreen } from './ResultsScreen';
import { useRoom } from './useRoom';

export function App() {
  const [admission, setAdmission] = useState(restoreIdentity);
  const [rejection, setRejection] = useState<ErrorReason>();

  function enter(next: Admission) {
    saveIdentity(next);
    history.replaceState(null, '', inviteUrl(location.origin, next.code));
    setRejection(undefined);
    setAdmission(next);
  }

  function reject(reason: ErrorReason) {
    forgetIdentity();
    setRejection(reason);
    setAdmission(undefined);
  }

  function leave() {
    forgetIdentity();
    setRejection(undefined);
    setAdmission(undefined);
  }

  if (!admission) return <HomeScreen onEnter={enter} rejection={rejection} />;
  return <RoomScreen admission={admission} onRejected={reject} onLeft={leave} />;
}

interface RoomScreenProps {
  admission: Admission;
  onRejected: (reason: ErrorReason) => void;
  onLeft: () => void;
}

function RoomScreen(props: RoomScreenProps) {
  const { room, isConnected, problem, start, caught, end, newRound, leave } = useRoom(
    props.admission,
    props.onRejected,
    props.onLeft,
  );

  if (!room) return <p role="status">{en.connecting}</p>;
  return (
    <>
      {!isConnected && <p role="status">{en.reconnecting}</p>}
      {room.phase === 'lobby' && (
        <LobbyScreen room={room} isConnected={isConnected} onStart={start} />
      )}
      {room.phase === 'running' && (
        <MissionScreen room={room} isConnected={isConnected} onCaught={caught} onEnd={end} />
      )}
      {room.results && (
        <ResultsScreen
          room={room}
          results={room.results}
          isConnected={isConnected}
          onNewRound={newRound}
        />
      )}
      {!hasLeft(room) && (
        <ConfirmButton
          label={en.leave}
          question={en.leaveQuestion}
          warning={isHost(room) ? en.leaveWarningHost : en.leaveWarning}
          confirmLabel={en.leaveConfirm}
          disabled={!isConnected}
          onConfirm={leave}
        />
      )}
      {problem && <p role="alert">{en.errors[problem]}</p>}
    </>
  );
}
