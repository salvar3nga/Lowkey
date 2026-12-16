import type { GameId } from '../shared/protocol';
import { useI18n } from './i18n';

export function GameRules({ game }: { game: GameId }) {
  const { text } = useI18n();

  return (
    <details className="disclosure">
      <summary>{text.howToPlay}</summary>
      <ol>
        {text.games[game].rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
    </details>
  );
}
