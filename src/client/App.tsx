import { useState } from 'react';
import type { Admission } from '../shared/protocol';
import { HomeScreen } from './HomeScreen';
import { en } from './i18n/en';
import { inviteUrl } from './invite';
import { LobbyScreen } from './LobbyScreen';
import { useRoom } from './useRoom';

export function App() {
  const [admission, setAdmission] = useState<Admission>();
  const { room, error } = useRoom(admission);

  function enterLobby(next: Admission) {
    history.replaceState(null, '', inviteUrl(location.origin, next.code));
    setAdmission(next);
  }

  if (!admission) return <HomeScreen onEnter={enterLobby} />;
  if (error) return <p role="alert">{en.errors[error]}</p>;
  if (!room) return <p role="status">{en.connecting}</p>;
  return <LobbyScreen room={room} />;
}
