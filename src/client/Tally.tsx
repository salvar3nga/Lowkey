const STROKE_GAP = 7;
const GROUP_GAP = 12;
const HEIGHT = 22;

export function Tally({ count }: { count: number }) {
  const groups = Array.from({ length: Math.ceil(count / 5) }, (_, group) =>
    Math.min(5, count - group * 5),
  );
  const groupWidth = 3 * STROKE_GAP + GROUP_GAP;
  const width = Math.max(0, groups.length * groupWidth - GROUP_GAP + 4);

  return (
    <svg className="tally" width={width} height={HEIGHT} aria-hidden="true">
      {groups.map((strokes, group) => {
        const left = 2 + group * groupWidth;
        return (
          <g key={group}>
            {Array.from({ length: Math.min(strokes, 4) }, (_, i) => (
              <line
                key={i}
                x1={left + i * STROKE_GAP}
                y1={3}
                x2={left + i * STROKE_GAP - 1}
                y2={HEIGHT - 3}
              />
            ))}
            {strokes === 5 && (
              <line x1={left - 2} y1={HEIGHT - 5} x2={left + 3 * STROKE_GAP + 2} y2={5} />
            )}
          </g>
        );
      })}
    </svg>
  );
}
