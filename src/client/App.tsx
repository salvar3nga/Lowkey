import { useEffect, useState } from 'react';
import type { Admission, ErrorReason } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { HomeScreen } from './HomeScreen';
import {
  I18nContext,
  messagesFor,
  pickLocale,
  saveLocale,
  savedLocale,
  useI18n,
  type Locale,
} from './i18n';
import { forgetIdentity, restoreIdentity, saveIdentity } from './identity';
import { inviteUrl } from './invite';
import { LobbyScreen } from './LobbyScreen';
import { LocaleSwitch } from './LocaleSwitch';
import { MissionScreen } from './MissionScreen';
import { hasLeft, isHost } from './players';
import { ResultsScreen } from './ResultsScreen';
import { useRoom } from './useRoom';

export function App() {
  const [admission, setAdmission] = useState(restoreIdentity);
  const [rejection, setRejection] = useState<ErrorReason>();
  const [locale, setLocale] = useState(() => pickLocale(savedLocale(), navigator.languages));

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function switchLocale(next: Locale) {
    saveLocale(next);
    setLocale(next);
  }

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

  return (
    <I18nContext value={{ locale, text: messagesFor(locale) }}>
      {admission ? (
        <RoomScreen admission={admission} onRejected={reject} onLeft={leave} />
      ) : (
        <HomeScreen onEnter={enter} rejection={rejection} />
      )}
      <LocaleSwitch onSwitch={switchLocale} />
    </I18nContext>
  );
}

interface RoomScreenProps {
  admission: Admission;
  onRejected: (reason: ErrorReason) => void;
  onLeft: () => void;
}

function RoomScreen(props: RoomScreenProps) {
  const { text } = useI18n();
  const { room, isConnected, problem, start, caught, end, newRound, leave } = useRoom(
    props.admission,
    props.onRejected,
    props.onLeft,
  );

  if (!room) return <p role="status">{text.connecting}</p>;
  return (
    <>
      {!isConnected && <p role="status">{text.reconnecting}</p>}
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
          label={text.leave}
          question={text.leaveQuestion}
          warning={isHost(room) ? text.leaveWarningHost : text.leaveWarning}
          confirmLabel={text.leaveConfirm}
          disabled={!isConnected}
          onConfirm={leave}
        />
      )}
      {problem && <p role="alert">{text.errors[problem]}</p>}
    </>
  );
}
