import { useEffect, useState } from 'react';
import type { Admission, ErrorReason, GameId, RoomView } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { GameRules } from './GameRules';
import { HomeScreen } from './HomeScreen';
import {
  I18nContext,
  messagesFor,
  pickLocale,
  saveLocale,
  savedLocale,
  useI18n,
  type Locale,
  type Messages,
} from './i18n';
import { forgetIdentity, restoreIdentity, saveIdentity } from './identity';
import { inviteUrl } from './invite';
import { clientGames } from './games';
import { LobbyScreen } from './LobbyScreen';
import { LocaleSwitch } from './LocaleSwitch';
import { hasLeft, isHost } from './players';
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
  const { room, isConnected, problem, choose, start, act, end, newRound, leave } = useRoom(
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
  const game = room.game ? clientGames[room.game.id] : undefined;
  const runningGameId = room.phase === 'running' ? room.game?.id : undefined;
  return (
    <div className={game ? `room ${game.accentClass}` : 'room'}>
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
        <LobbyScreen room={room} isConnected={isConnected} onChoose={choose} onStart={start} />
      )}
      {game && room.phase === 'running' && (
        <game.RunningScreen
          room={room}
          isConnected={isConnected}
          onAction={act}
          onEnd={end}
          onNewRound={newRound}
        />
      )}
      {game && room.phase === 'ended' && (
        <game.ResultsScreen
          room={room}
          isConnected={isConnected}
          onAction={act}
          onEnd={end}
          onNewRound={newRound}
        />
      )}
      {runningGameId && <GameRules game={runningGameId} />}
      {!hasLeft(room) && (
        <ConfirmButton
          className="button quiet"
          label={text.leave}
          question={text.leaveQuestion}
          warning={leaveWarning(text, room, runningGameId)}
          confirmLabel={text.leaveConfirm}
          disabled={!isConnected}
          onConfirm={leave}
        />
      )}
      {problem && <p role="alert">{text.errors[problem]}</p>}
    </div>
  );
}

function leaveWarning(text: Messages, room: RoomView, runningGameId: GameId | undefined) {
  if (isHost(room)) return text.leaveWarningHost;
  return runningGameId ? text.games[runningGameId].leaveWarning : text.leaveWarning;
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
