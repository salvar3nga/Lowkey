import type { RoomView } from '../../../shared/protocol';
import { useI18n } from '../../i18n';
import { NewRoundAction } from '../../NewRoundAction';
import { missionText, nameOf } from '../../players';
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
      <h1 className="display">{text.secretMissions.resultsTitle}</h1>
      <p className="winners">
        {winnerNames.length > 0
          ? text.secretMissions.winners(winnerNames)
          : text.secretMissions.noWinner}
      </p>
      <h2>{text.secretMissions.scoresTitle}</h2>
      <ul className="rows scores">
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
      <h2>{text.secretMissions.unfinishedTitle}</h2>
      {results.unfinished.length === 0 ? (
        <p className="hint">{text.secretMissions.noUnfinished}</p>
      ) : (
        <ul className="rows stacked">
          {results.unfinished.map((mission) => (
            <li key={mission.hunter}>
              <span className="row-name">
                {text.secretMissions.wasAfter(
                  nameOf(room, mission.hunter),
                  nameOf(room, mission.target),
                )}
              </span>
              <span className="row-detail">{missionText(room, mission)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="actions">
        <NewRoundAction room={room} isConnected={isConnected} onNewRound={onNewRound} />
      </div>
    </main>
  );
}
