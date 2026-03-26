interface HorizontalBarsProps {
  data: { name: string; value: number }[];
  color?: string;
  colors?: string[];
  labelWidth?: number;
}

export function HorizontalBars({ data, color, colors, labelWidth = 120 }: HorizontalBarsProps) {
  const max = Math.max(...data.map(d => d.value));

  return (
    <div>
      {data.map((d, i) => {
        const pct = max > 0 ? (d.value / max) * 100 : 0;
        const barColor = colors ? colors[i % colors.length] : (color || '#2563EB');
        return (
          <div className="bar-row" key={d.name}>
            <span className="bar-label" style={{ width: labelWidth }}>{d.name}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${pct}%`, background: barColor }}>
                <span className="bar-val">{d.value}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
