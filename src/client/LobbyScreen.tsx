import { useState } from 'react';
import { MIN_PLAYERS, type GameId, type RoomView } from '../shared/protocol';
import { GamePicker } from './GamePicker';
import { GameRules } from './GameRules';
import { clientGames, gameIds } from './games';
import { useI18n } from './i18n';
import { inviteUrl } from './invite';
import { InviteQr } from './InviteQr';
import { startChoice } from './lobbyGames';
import { isHost } from './players';

interface LobbyScreenProps {
  room: RoomView;
  isConnected: boolean;
  onChoose: (game: GameId) => void;
  onStart: (game: GameId, options: unknown) => void;
}

export function LobbyScreen({ room, isConnected, onChoose, onStart }: LobbyScreenProps) {
  const link = inviteUrl(location.origin, room.code);
  const { text } = useI18n();
  // The host's own tap shows at once instead of after the server's echo; everyone else follows the room.
  const [tapped, setTapped] = useState<GameId>();
  const { showList, active } = startChoice(gameIds, tapped ?? room.nextGame ?? undefined);
  const game = active ? clientGames[active] : undefined;
  const playingCount = room.players.filter((player) => !player.hasLeft).length;
  const hasEnoughPlayers = playingCount >= MIN_PLAYERS;

  return (
    <main className={game?.accentClass}>
      <h1 className="display">{text.roomTitle(room.code)}</h1>
      {/* Open while people are still arriving; it closes once there are enough to play. */}
      <details className="disclosure" open={!hasEnoughPlayers}>
        <summary>{text.inviteToggle}</summary>
        <div className="disclosure-body">
          <p className="invite">
            {text.invite} <a href={link}>{link}</a>
          </p>
          <InviteQr link={link} label={text.inviteQr} />
        </div>
      </details>
      <h2 className="list-heading">
        {text.playersTitle}
        <span className="row-count">{room.players.length}</span>
      </h2>
      <ul className="rows player-rows">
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
      {isHost(room) && showList && (
        <GamePicker
          games={gameIds.map((id) => {
            const { accentClass, Mark } = clientGames[id];
            return { id, ...text.games[id], accentClass, mark: <Mark /> };
          })}
          selected={active}
          onSelect={(id) => {
            setTapped(id);
            onChoose(id);
          }}
        />
      )}
      {!isHost(room) && active && (
        <section>
          <h2>{text.nextGame}</h2>
          <ul className="rows stacked">
            <li>
              <span className="row-name">{text.games[active].name}</span>
              <span className="row-detail">{text.games[active].blurb}</span>
            </li>
          </ul>
        </section>
      )}
      {active && <GameRules game={active} />}
      {isHost(room) && hasEnoughPlayers && active && game && (
        <game.StartForm
          playerCount={playingCount}
          isConnected={isConnected}
          onStart={(options) => onStart(active, options)}
        />
      )}
      {!hasEnoughPlayers && <p className="hint">{text.waitingForPlayers(MIN_PLAYERS)}</p>}
      {!isHost(room) && hasEnoughPlayers && <p className="hint">{text.waitingForHost}</p>}
    </main>
  );
}
