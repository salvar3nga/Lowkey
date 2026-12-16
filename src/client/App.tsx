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
  const text = messagesFor(locale);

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
    <I18nContext value={{ locale, text }}>
      {admission ? (
        <RoomScreen
          admission={admission}
          onRejected={reject}
          onLeft={leave}
          onSwitchLocale={switchLocale}
        />
      ) : (
        <>
          <TopBar onSwitchLocale={switchLocale} />
          <HomeScreen onEnter={enter} rejection={rejection} />
        </>
      )}
    </I18nContext>
  );
}

interface RoomScreenProps {
  admission: Admission;
  onRejected: (reason: ErrorReason) => void;
  onLeft: () => void;
  onSwitchLocale: (locale: Locale) => void;
}

function RoomScreen(props: RoomScreenProps) {
  const { text } = useI18n();
  const { room, isConnected, problem, start, act, end, newRound, leave } = useRoom(
    props.admission,
    props.onRejected,
    props.onLeft,
  );

  if (!room)
    return (
      <>
        <TopBar onSwitchLocale={props.onSwitchLocale} isInRoom />
        <p role="status" className="status">
          {text.connecting}
        </p>
      </>
    );
  const playingCount = room.players.filter((player) => !player.hasLeft).length;
  return (
    <div className="room game-pass-the-salt">
      <TopBar
        onSwitchLocale={props.onSwitchLocale}
        isInRoom
        roomMeta={
          room.phase === 'lobby'
            ? undefined
            : `${text.roomTitle(room.code)} · ${text.playingCount(playingCount)}`
        }
      />
      {!isConnected && (
        <p role="status" className="status">
          {text.reconnecting}
        </p>
      )}
      {room.phase === 'lobby' && (
        <LobbyScreen
          room={room}
          isConnected={isConnected}
          onStart={(language) => start('secret-missions', { language })}
        />
      )}
      {room.phase === 'running' && room.game && (
        <MissionScreen
          room={room}
          view={room.game.view}
          isConnected={isConnected}
          onCaught={() => act({ type: 'caught' })}
          onEnd={end}
        />
      )}
      {room.game?.view.results && (
        <ResultsScreen
          room={room}
          results={room.game.view.results}
          isConnected={isConnected}
          onNewRound={newRound}
        />
      )}
      {!hasLeft(room) && (
        <ConfirmButton
          className="button quiet"
          label={text.leave}
          question={text.leaveQuestion}
          warning={isHost(room) ? text.leaveWarningHost : text.leaveWarning}
          confirmLabel={text.leaveConfirm}
          disabled={!isConnected}
          onConfirm={leave}
        />
      )}
      {problem && <p role="alert">{text.errors[problem]}</p>}
    </div>
  );
}

interface TopBarProps {
  onSwitchLocale: (locale: Locale) => void;
  isInRoom?: boolean;
  roomMeta?: string;
}

function TopBar({ onSwitchLocale, isInRoom, roomMeta }: TopBarProps) {
  const { text } = useI18n();

  return (
    <header className="topbar">
      {isInRoom && (
        <p className="topbar-meta">
          <span className="wordmark">{text.appName}</span>
          {roomMeta}
        </p>
      )}
      <LocaleSwitch onSwitch={onSwitchLocale} />
    </header>
  );
}
