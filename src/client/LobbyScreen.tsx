import { MIN_PLAYERS, type GameId, type RoomView } from '../shared/protocol';
import { clientGames, firstGameId } from './games';
import { useI18n } from './i18n';
import { inviteUrl } from './invite';
import { InviteQr } from './InviteQr';
import { isHost } from './players';

interface LobbyScreenProps {
  room: RoomView;
  isConnected: boolean;
  onStart: (game: GameId, options: unknown) => void;
}

export function LobbyScreen({ room, isConnected, onStart }: LobbyScreenProps) {
  const link = inviteUrl(location.origin, room.code);
  const { text } = useI18n();
  const { StartForm } = clientGames[firstGameId];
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
        <StartForm isConnected={isConnected} onStart={(options) => onStart(firstGameId, options)} />
      )}
      {!hasEnoughPlayers && <p className="hint">{text.waitingForPlayers(MIN_PLAYERS)}</p>}
      {!isHost(room) && hasEnoughPlayers && <p className="hint">{text.waitingForHost}</p>}
    </main>
  );
}
