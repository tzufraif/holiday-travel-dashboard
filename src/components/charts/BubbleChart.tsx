import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer, Tooltip, ZAxis, Cell,
} from 'recharts';

interface BubblePoint {
  name: string;
  x: number;
  y: number;
  z: number;
  color: string;
}

interface BubbleChartProps {
  data: BubblePoint[];
  xLabel: string;
  yLabel: string;
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
}

export function BubbleChart({ data, xLabel, yLabel, height = 300, xDomain, yDomain }: BubbleChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0ece5" />
        <XAxis
          type="number" dataKey="x" name={xLabel}
          tick={{ fontSize: 11 }} domain={xDomain}
          label={{ value: xLabel, position: 'bottom', fontSize: 11, fill: 'var(--ink-muted)', offset: 0 }}
        />
        <YAxis
          type="number" dataKey="y" name={yLabel}
          tick={{ fontSize: 11 }} domain={yDomain}
          label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 11, fill: 'var(--ink-muted)', offset: 10 }}
        />
        <ZAxis type="number" dataKey="z" range={[200, 900]} />
        <Tooltip
          cursor={{ strokeDasharray: '3 3' }}
          content={({ payload }) => {
            if (!payload?.length) return null;
            const d = payload[0].payload as BubblePoint;
            return (
              <div style={{
                background: 'var(--card-bg)', borderRadius: 8, padding: '10px 14px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)', fontSize: 12,
              }}>
                <div style={{ fontWeight: 700, marginBottom: 4, color: d.color }}>{d.name}</div>
                <div>{xLabel}: {d.x}%</div>
                <div>{yLabel}: {d.y}%</div>
                <div>Segment: n={d.z}</div>
              </div>
            );
          }}
        />
        <Scatter data={data}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.color} fillOpacity={0.7} stroke={d.color} strokeWidth={2} />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
