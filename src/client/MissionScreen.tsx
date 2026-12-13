import type { RoomView } from '../shared/protocol';
import { en } from './i18n/en';

export function MissionScreen({ room }: { room: RoomView }) {
  const { mission } = room;
  const targetName = room.players.find((player) => player.id === mission?.target)?.name ?? '';

  return (
    <main>
      <h1>{en.missionTitle}</h1>
      <p>{mission ? mission.task.replaceAll('{target}', targetName) : en.noMission}</p>
    </main>
  );
}
