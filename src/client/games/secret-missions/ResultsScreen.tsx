import type { RoomView } from '../../../shared/protocol';
import { useI18n } from '../../i18n';
import { isHost, missionText, nameOf } from '../../players';
import { Tally } from './Tally';
import { secretMissionsViewOf } from './view';

interface ResultsScreenProps {
  room: RoomView;
  isConnected: boolean;
  onNewRound: () => void;
}

export function ResultsScreen({ room, isConnected, onNewRound }: ResultsScreenProps) {
  const { text } = useI18n();
  const results = secretMissionsViewOf(room)?.results;
  if (!results) return null;
  const winnerNames = results.winners.map((id) => nameOf(room, id));

  return (
    <main>
      <h1 className="display">{text.resultsTitle}</h1>
      <p className="winners">
        {winnerNames.length > 0 ? text.winners(winnerNames) : text.noWinner}
      </p>
      <h2>{text.scoresTitle}</h2>
      <ul className="rows">
        {results.scores.map(({ id, eliminations }) => (
          <li key={id}>
            <span className="row-name">
              {nameOf(room, id)}
              {room.players.find((player) => player.id === id)?.hasLeft && (
                <span className="row-meta"> {text.leftLabel}</span>
              )}
            </span>
            <span className="row-count">
              <Tally count={eliminations} />
              {eliminations}
            </span>
          </li>
        ))}
      </ul>
      <h2>{text.unfinishedTitle}</h2>
      {results.unfinished.length === 0 ? (
        <p className="hint">{text.noUnfinished}</p>
      ) : (
        <ul className="rows stacked">
          {results.unfinished.map((mission) => (
            <li key={mission.hunter}>
              <span className="row-name">
                {text.wasAfter(nameOf(room, mission.hunter), nameOf(room, mission.target))}
              </span>
              <span className="row-detail">{missionText(room, mission)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="actions">
        {isHost(room) ? (
          <button
            type="button"
            className="button primary"
            disabled={!isConnected}
            onClick={onNewRound}
          >
            {text.newRound}
          </button>
        ) : (
          <p className="hint">{text.waitingForNewRound}</p>
        )}
      </div>
    </main>
  );
}
