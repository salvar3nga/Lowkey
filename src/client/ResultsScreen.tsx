import type { Results, RoomView } from '../shared/protocol';
import { en } from './i18n/en';
import { isHost, missionText, nameOf } from './players';

interface ResultsScreenProps {
  room: RoomView;
  results: Results;
  isConnected: boolean;
  onNewRound: () => void;
}

export function ResultsScreen({ room, results, isConnected, onNewRound }: ResultsScreenProps) {
  const winnerNames = results.winners.map((id) => nameOf(room, id));

  return (
    <main>
      <h1>{en.resultsTitle}</h1>
      <p>{winnerNames.length > 0 ? en.winners(winnerNames) : en.noWinner}</p>
      <h2>{en.scoresTitle}</h2>
      <ul>
        {results.scores.map(({ id, eliminations }) => (
          <li key={id}>
            {nameOf(room, id)}
            {room.players.find((player) => player.id === id)?.hasLeft && ` (${en.leftLabel})`}:{' '}
            {eliminations}
          </li>
        ))}
      </ul>
      <h2>{en.unfinishedTitle}</h2>
      {results.unfinished.length === 0 ? (
        <p>{en.noUnfinished}</p>
      ) : (
        <ul>
          {results.unfinished.map((mission) => (
            <li key={mission.hunter}>
              {en.wasAfter(nameOf(room, mission.hunter), nameOf(room, mission.target))}{' '}
              {missionText(room, mission)}
            </li>
          ))}
        </ul>
      )}
      {isHost(room) ? (
        <button type="button" disabled={!isConnected} onClick={onNewRound}>
          {en.newRound}
        </button>
      ) : (
        <p>{en.waitingForNewRound}</p>
      )}
    </main>
  );
}
