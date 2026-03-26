interface RatingBarsProps {
  data: { name: string; value: number }[];
  color: string;
}

export function RatingBars({ data, color }: RatingBarsProps) {
  const sorted = [...data].sort((a, b) => b.value - a.value);

  return (
    <div>
      {sorted.map(d => {
        const pct = (d.value / 5) * 100;
        return (
          <div className="rating-bar" key={d.name}>
            <span className="rating-label">{d.name}</span>
            <div className="rating-track">
              <div className="rating-fill" style={{ width: `${pct}%`, background: color }} />
            </div>
            <span className="rating-score" style={{ color }}>{d.value}</span>
          </div>
        );
      })}
    </div>
  );
}
