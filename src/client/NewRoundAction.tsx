import type { RoomView } from '../shared/protocol';
import { useI18n } from './i18n';
import { isHost } from './players';

interface NewRoundActionProps {
  room: RoomView;
  isConnected: boolean;
  onNewRound: () => void;
}

export function NewRoundAction({ room, isConnected, onNewRound }: NewRoundActionProps) {
  const { text } = useI18n();
  if (!isHost(room)) return <p className="hint">{text.waitingForNewRound}</p>;

  return (
    <button type="button" className="button primary" disabled={!isConnected} onClick={onNewRound}>
      {text.newRound}
    </button>
  );
}
