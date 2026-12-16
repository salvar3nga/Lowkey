interface PlaceListProps {
  places: string[];
  crossed: string[];
  onToggle: (place: string) => void;
}

export function PlaceList({ places, crossed, onToggle }: PlaceListProps) {
  return (
    <ul className="place-list">
      {places.map((place) => (
        <li key={place}>
          <button
            type="button"
            className="place-option"
            aria-pressed={crossed.includes(place)}
            onClick={() => onToggle(place)}
          >
            {place}
          </button>
        </li>
      ))}
    </ul>
  );
}
