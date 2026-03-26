import {
  Radar, RadarChart as RechartsRadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip,
} from 'recharts';

interface RadarSeries {
  dataKey: string;
  name: string;
  color: string;
}

interface RadarChartProps {
  data: Record<string, string | number>[];
  series: RadarSeries[];
  height?: number;
  domain?: [number, number];
}

export function RadarChartComponent({ data, series, height = 320, domain = [0, 100] }: RadarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsRadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
        <PolarGrid stroke="#e5e7eb" />
        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: 'var(--ink-light)' }} />
        <PolarRadiusAxis domain={domain} tick={{ fontSize: 9 }} axisLine={false} />
        <Tooltip contentStyle={{ fontSize: 12 }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
        {series.map(s => (
          <Radar
            key={s.dataKey}
            dataKey={s.dataKey}
            name={s.name}
            stroke={s.color}
            fill={s.color}
            fillOpacity={0.12}
            strokeWidth={2}
          />
        ))}
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
}
