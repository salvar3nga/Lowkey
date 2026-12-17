import { useId, type ReactNode } from 'react';
import { useI18n } from './i18n';

interface GameOption<Id extends string> {
  id: Id;
  name: string;
  blurb: string;
  meta: string;
  accentClass: string;
  mark: ReactNode;
}

interface GamePickerProps<Id extends string> {
  games: GameOption<Id>[];
  selected: Id | undefined;
  onSelect: (id: Id) => void;
}

export function GamePicker<Id extends string>({ games, selected, onSelect }: GamePickerProps<Id>) {
  const { text } = useI18n();
  const headingId = useId();

  return (
    <section>
      <h2 id={headingId}>{text.chooseGame}</h2>
      <ul className="rows game-picker" role="radiogroup" aria-labelledby={headingId}>
        {games.map((game) => (
          <li key={game.id} role="none">
            <label className="game-option">
              <input
                type="radio"
                className="visually-hidden"
                name={headingId}
                value={game.id}
                checked={game.id === selected}
                onChange={() => onSelect(game.id)}
              />
              <span className={`game-mat ${game.accentClass}`} aria-hidden="true">
                {game.mark}
              </span>
              <span className="row-name">{game.name}</span>
              <span className="row-detail">{game.blurb}</span>
              <span className="row-meta">{game.meta}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
