import { useState } from 'react';
import { MIN_PLAYERS, taskLanguage, type RoomView, type TaskLanguage } from '../shared/protocol';
import { en } from './i18n/en';
import { inviteUrl } from './invite';
import { isHost } from './players';

interface LobbyScreenProps {
  room: RoomView;
  isConnected: boolean;
  onStart: (language: TaskLanguage) => void;
}

export function LobbyScreen({ room, isConnected, onStart }: LobbyScreenProps) {
  const link = inviteUrl(location.origin, room.code);
  const [language, setLanguage] = useState<TaskLanguage>('en');
  const playingCount = room.players.filter((player) => !player.hasLeft).length;
  const hasEnoughPlayers = playingCount >= MIN_PLAYERS;

  return (
    <main>
      <h1>{en.roomTitle(room.code)}</h1>
      <p>
        {en.invite} <a href={link}>{link}</a>
      </p>
      <h2>{en.playersTitle(room.players.length)}</h2>
      <ul>
        {room.players.map((player) => (
          <li key={player.id}>
            {player.name}
            {player.id === room.you && ` (${en.you})`}
            {player.isHost && ` (${en.host})`}
            {player.hasLeft && ` (${en.notPlayingLabel})`}
          </li>
        ))}
      </ul>
      {isHost(room) && hasEnoughPlayers && (
        <>
          <label>
            {en.taskLanguage}{' '}
            <select
              value={language}
              onChange={(event) => setLanguage(taskLanguage.parse(event.target.value))}
            >
              {taskLanguage.options.map((option) => (
                <option key={option} value={option}>
                  {en.languageNames[option]}
                </option>
              ))}
            </select>
          </label>
          <button type="button" disabled={!isConnected} onClick={() => onStart(language)}>
            {en.start}
          </button>
        </>
      )}
      {!hasEnoughPlayers && <p>{en.waitingForPlayers(MIN_PLAYERS)}</p>}
      {!isHost(room) && hasEnoughPlayers && <p>{en.waitingForHost}</p>}
    </main>
  );
}
