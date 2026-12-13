import type { Results, RoomView } from '../shared/protocol';
import { useI18n } from './i18n';
import { isHost, missionText, nameOf } from './players';

interface ResultsScreenProps {
  room: RoomView;
  results: Results;
  isConnected: boolean;
  onNewRound: () => void;
}

export function ResultsScreen({ room, results, isConnected, onNewRound }: ResultsScreenProps) {
  const { text } = useI18n();
  const winnerNames = results.winners.map((id) => nameOf(room, id));

  return (
    <main>
      <h1>{text.resultsTitle}</h1>
      <p>{winnerNames.length > 0 ? text.winners(winnerNames) : text.noWinner}</p>
      <h2>{text.scoresTitle}</h2>
      <ul>
        {results.scores.map(({ id, eliminations }) => (
          <li key={id}>
            {nameOf(room, id)}
            {room.players.find((player) => player.id === id)?.hasLeft &&
              ` (${text.leftLabel})`}: {eliminations}
          </li>
        ))}
      </ul>
      <h2>{text.unfinishedTitle}</h2>
      {results.unfinished.length === 0 ? (
        <p>{text.noUnfinished}</p>
      ) : (
        <ul>
          {results.unfinished.map((mission) => (
            <li key={mission.hunter}>
              {text.wasAfter(nameOf(room, mission.hunter), nameOf(room, mission.target))}{' '}
              {missionText(room, mission)}
            </li>
          ))}
        </ul>
      )}
      {isHost(room) ? (
        <button type="button" disabled={!isConnected} onClick={onNewRound}>
          {text.newRound}
        </button>
      ) : (
        <p>{text.waitingForNewRound}</p>
      )}
    </main>
  );
}
