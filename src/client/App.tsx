import { useState } from 'react';
import type { Admission, ErrorReason } from '../shared/protocol';
import { HomeScreen } from './HomeScreen';
import { en } from './i18n/en';
import { forgetIdentity, restoreIdentity, saveIdentity } from './identity';
import { inviteUrl } from './invite';
import { LobbyScreen } from './LobbyScreen';
import { MissionScreen } from './MissionScreen';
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

  if (!admission) return <HomeScreen onEnter={enter} rejection={rejection} />;
  return <RoomScreen admission={admission} onRejected={reject} />;
}

function RoomScreen(props: { admission: Admission; onRejected: (reason: ErrorReason) => void }) {
  const { room, isConnected, problem, start, caught, end, newRound } = useRoom(
    props.admission,
    props.onRejected,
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
      {problem && <p role="alert">{en.errors[problem]}</p>}
    </>
  );
}
