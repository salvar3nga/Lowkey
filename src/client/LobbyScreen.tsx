import { MIN_PLAYERS, type RoomView } from '../shared/protocol';
import { en } from './i18n/en';
import { inviteUrl } from './invite';
import { isHost } from './players';

interface LobbyScreenProps {
  room: RoomView;
  isConnected: boolean;
  onStart: () => void;
}

export function LobbyScreen({ room, isConnected, onStart }: LobbyScreenProps) {
  const link = inviteUrl(location.origin, room.code);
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
        <button type="button" disabled={!isConnected} onClick={onStart}>
          {en.start}
        </button>
      )}
      {!hasEnoughPlayers && <p>{en.waitingForPlayers(MIN_PLAYERS)}</p>}
      {!isHost(room) && hasEnoughPlayers && <p>{en.waitingForHost}</p>}
    </main>
  );
}
