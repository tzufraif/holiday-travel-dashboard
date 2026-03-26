import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { PALETTE } from '../../utils/chartHelpers';

interface DonutChartProps {
  data: { name: string; value: number }[];
  colors?: string[];
  height?: number;
  legendPosition?: 'bottom' | 'right';
}

export function DonutChart({
  data,
  colors = PALETTE,
  height = 220,
  legendPosition = 'bottom',
}: DonutChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy={legendPosition === 'right' ? '50%' : '45%'}
          innerRadius="50%"
          outerRadius="80%"
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={colors[i % colors.length]} stroke="none" />
          ))}
        </Pie>
        <Tooltip formatter={(v) => String(v)} />
        <Legend
          layout={legendPosition === 'right' ? 'vertical' : 'horizontal'}
          align={legendPosition === 'right' ? 'right' : 'center'}
          verticalAlign={legendPosition === 'right' ? 'middle' : 'bottom'}
          iconType="circle"
          iconSize={10}
          wrapperStyle={{ fontSize: 11 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
