import { useState } from 'react';
import { MIN_PLAYERS, taskLanguage, type RoomView, type TaskLanguage } from '../shared/protocol';
import { useI18n } from './i18n';
import { inviteUrl } from './invite';
import { InviteQr } from './InviteQr';
import { isHost } from './players';

interface LobbyScreenProps {
  room: RoomView;
  isConnected: boolean;
  onStart: (language: TaskLanguage) => void;
}

export function LobbyScreen({ room, isConnected, onStart }: LobbyScreenProps) {
  const link = inviteUrl(location.origin, room.code);
  const { locale, text } = useI18n();
  const [language, setLanguage] = useState<TaskLanguage>(locale);
  const playingCount = room.players.filter((player) => !player.hasLeft).length;
  const hasEnoughPlayers = playingCount >= MIN_PLAYERS;

  return (
    <main>
      <h1 className="display">{text.roomTitle(room.code)}</h1>
      <p className="invite">
        {text.invite} <a href={link}>{link}</a>
      </p>
      <InviteQr link={link} label={text.inviteQr} />
      <h2 className="list-heading">
        {text.playersTitle}
        <span className="row-count">{room.players.length}</span>
      </h2>
      <ul className="rows">
        {room.players.map((player) => (
          <li key={player.id} className={player.hasLeft ? 'is-gone' : undefined}>
            <span className="row-name">{player.name}</span>
            <span className="row-meta">
              {[
                player.id === room.you && text.you,
                player.isHost && text.host,
                player.hasLeft && text.notPlayingLabel,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </li>
        ))}
      </ul>
      {isHost(room) && hasEnoughPlayers && (
        <div className="actions">
          <label>
            {text.taskLanguage}
            <select
              value={language}
              onChange={(event) => setLanguage(taskLanguage.parse(event.target.value))}
            >
              {taskLanguage.options.map((option) => (
                <option key={option} value={option}>
                  {text.languageNames[option]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button primary"
            disabled={!isConnected}
            onClick={() => onStart(language)}
          >
            {text.start}
          </button>
        </div>
      )}
      {!hasEnoughPlayers && <p className="hint">{text.waitingForPlayers(MIN_PLAYERS)}</p>}
      {!isHost(room) && hasEnoughPlayers && <p className="hint">{text.waitingForHost}</p>}
    </main>
  );
}
