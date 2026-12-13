import type { RoomView } from '../shared/protocol';
import { en } from './i18n/en';
import { inviteUrl } from './invite';

export function LobbyScreen({ room }: { room: RoomView }) {
  const link = inviteUrl(location.origin, room.code);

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
          </li>
        ))}
      </ul>
    </main>
  );
}
