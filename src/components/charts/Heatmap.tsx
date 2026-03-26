interface HeatmapProps {
  /** Row labels (e.g., age groups) */
  rows: string[];
  /** Column labels (e.g., factor names) */
  cols: string[];
  /** values[rowIdx][colIdx] — the cell value */
  values: number[][];
  /** Min and max for the color scale */
  domain?: [number, number];
  /** Color at min */
  colorLow?: string;
  /** Color at max */
  colorHigh?: string;
  /** Format cell value for display */
  formatValue?: (v: number) => string;
}

function interpolateColor(low: [number, number, number], high: [number, number, number], t: number): string {
  const r = Math.round(low[0] + (high[0] - low[0]) * t);
  const g = Math.round(low[1] + (high[1] - low[1]) * t);
  const b = Math.round(low[2] + (high[2] - low[2]) * t);
  return `rgb(${r},${g},${b})`;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function Heatmap({
  rows,
  cols,
  values,
  domain,
  colorLow = '#EFF6FF',
  colorHigh = '#2563EB',
  formatValue = v => v.toFixed(2),
}: HeatmapProps) {
  const allVals = values.flat();
  const min = domain?.[0] ?? Math.min(...allVals);
  const max = domain?.[1] ?? Math.max(...allVals);
  const range = max - min || 1;
  const low = hexToRgb(colorLow);
  const high = hexToRgb(colorHigh);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 11 }}>
        <thead>
          <tr>
            <th style={{ padding: '6px 8px', textAlign: 'start', color: 'var(--ink-muted)', fontWeight: 600 }} />
            {cols.map(c => (
              <th key={c} style={{
                padding: '6px 6px', textAlign: 'center', color: 'var(--ink-light)',
                fontWeight: 600, fontSize: 10, whiteSpace: 'nowrap',
              }}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={row}>
              <td style={{
                padding: '6px 8px', fontWeight: 600, color: 'var(--ink-light)',
                whiteSpace: 'nowrap', fontSize: 11,
              }}>
                {row}
              </td>
              {cols.map((col, ci) => {
                const val = values[ri]?.[ci] ?? 0;
                const t = (val - min) / range;
                const bg = interpolateColor(low, high, t);
                const textColor = t > 0.55 ? 'white' : 'var(--ink)';
                return (
                  <td key={col} style={{
                    padding: '8px 6px', textAlign: 'center',
                    background: bg, color: textColor,
                    fontWeight: 700, fontSize: 11,
                    borderRadius: 3, border: '2px solid var(--card-bg)',
                  }}>
                    {formatValue(val)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
