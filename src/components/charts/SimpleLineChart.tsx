import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

interface SimpleLineChartProps {
  data: { name: string; value: number }[];
  color: string;
  height?: number;
  yDomain?: [number, number];
  formatValue?: (v: number) => string;
  filled?: boolean;
}

export function SimpleLineChart({
  data,
  color,
  height = 260,
  yDomain,
  formatValue,
  filled = true,
}: SimpleLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0ece5" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11 }} domain={yDomain} tickFormatter={formatValue} />
        <Tooltip formatter={(v) => formatValue ? formatValue(Number(v)) : String(v)} />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          fill={filled ? color + '22' : 'none'}
          strokeWidth={3}
          dot={{ r: 5, fill: color }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
