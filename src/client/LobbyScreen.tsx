import { useState } from 'react';
import { MIN_PLAYERS, taskLanguage, type RoomView, type TaskLanguage } from '../shared/protocol';
import { useI18n } from './i18n';
import { inviteUrl } from './invite';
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
      <h1>{text.roomTitle(room.code)}</h1>
      <p>
        {text.invite} <a href={link}>{link}</a>
      </p>
      <h2>{text.playersTitle(room.players.length)}</h2>
      <ul>
        {room.players.map((player) => (
          <li key={player.id}>
            {player.name}
            {player.id === room.you && ` (${text.you})`}
            {player.isHost && ` (${text.host})`}
            {player.hasLeft && ` (${text.notPlayingLabel})`}
          </li>
        ))}
      </ul>
      {isHost(room) && hasEnoughPlayers && (
        <>
          <label>
            {text.taskLanguage}{' '}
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
          <button type="button" disabled={!isConnected} onClick={() => onStart(language)}>
            {text.start}
          </button>
        </>
      )}
      {!hasEnoughPlayers && <p>{text.waitingForPlayers(MIN_PLAYERS)}</p>}
      {!isHost(room) && hasEnoughPlayers && <p>{text.waitingForHost}</p>}
    </main>
  );
}
