import { MIN_PLAYERS, type RoomView } from '../shared/protocol';
import { en } from './i18n/en';
import { inviteUrl } from './invite';

interface LobbyScreenProps {
  room: RoomView;
  isConnected: boolean;
  onStart: () => void;
}

export function LobbyScreen({ room, isConnected, onStart }: LobbyScreenProps) {
  const link = inviteUrl(location.origin, room.code);
  const isHost = room.players.some((player) => player.id === room.you && player.isHost);
  const hasEnoughPlayers = room.players.length >= MIN_PLAYERS;

  return (
    <main>
      <h1>{en.roomTitle(room.code)}</h1>
      {!isConnected && <p role="status">{en.reconnecting}</p>}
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
          </li>
        ))}
      </ul>
      {isHost && hasEnoughPlayers && (
        <button type="button" disabled={!isConnected} onClick={onStart}>
          {en.start}
        </button>
      )}
      {!hasEnoughPlayers && <p>{en.waitingForPlayers(MIN_PLAYERS)}</p>}
      {!isHost && hasEnoughPlayers && <p>{en.waitingForHost}</p>}
    </main>
  );
}
