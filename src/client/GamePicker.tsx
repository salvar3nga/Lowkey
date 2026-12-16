import { useI18n } from './i18n';

interface GameOption<Id extends string> {
  id: Id;
  name: string;
  blurb: string;
  meta: string;
}

interface GamePickerProps<Id extends string> {
  games: GameOption<Id>[];
  selected: Id | undefined;
  onSelect: (id: Id) => void;
}

export function GamePicker<Id extends string>({ games, selected, onSelect }: GamePickerProps<Id>) {
  const { text } = useI18n();

  return (
    <section>
      <h2>{text.chooseGame}</h2>
      <ul className="rows game-picker">
        {games.map((game) => (
          <li key={game.id}>
            <button
              type="button"
              className="game-option"
              aria-pressed={game.id === selected}
              onClick={() => onSelect(game.id)}
            >
              <span className="row-name">{game.name}</span>
              <span className="row-detail">{game.blurb}</span>
              <span className="row-meta">{game.meta}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
