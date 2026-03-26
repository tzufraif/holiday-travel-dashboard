import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { PALETTE } from '../../utils/chartHelpers';

interface SimpleBarChartProps {
  data: { name: string; value: number }[];
  colors?: string[];
  color?: string;
  height?: number;
  horizontal?: boolean;
  yDomain?: [number, number];
  formatValue?: (v: number) => string;
  barRadius?: number;
}

export function SimpleBarChart({
  data,
  colors,
  color,
  height = 240,
  horizontal = false,
  yDomain,
  formatValue,
  barRadius = 8,
}: SimpleBarChartProps) {
  const colorList = colors || (color ? data.map(() => color) : PALETTE);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={horizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 5, right: 10, left: horizontal ? 10 : 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#f0ece5" horizontal={!horizontal} vertical={horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" tick={{ fontSize: 11 }} domain={yDomain} tickFormatter={formatValue} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
          </>
        ) : (
          <>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} domain={yDomain} tickFormatter={formatValue} />
          </>
        )}
        <Tooltip formatter={(v) => formatValue ? formatValue(Number(v)) : String(v)} />
        <Bar dataKey="value" radius={[barRadius, barRadius, 0, 0]} barSize={horizontal ? 22 : undefined}>
          {data.map((_, i) => (
            <Cell key={i} fill={colorList[i % colorList.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
