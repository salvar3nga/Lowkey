import type { GameId } from '../shared/protocol';
import { ConfirmButton } from './ConfirmButton';
import { useI18n } from './i18n';

interface EndRoundButtonProps {
  game: GameId;
  isConnected: boolean;
  onEnd: () => void;
}

export function EndRoundButton({ game, isConnected, onEnd }: EndRoundButtonProps) {
  const { text } = useI18n();

  return (
    <ConfirmButton
      className="button plain"
      label={text.endRound}
      question={text.endQuestion}
      warning={text.games[game].endWarning}
      confirmLabel={text.endConfirm}
      disabled={!isConnected}
      onConfirm={onEnd}
    />
  );
}
