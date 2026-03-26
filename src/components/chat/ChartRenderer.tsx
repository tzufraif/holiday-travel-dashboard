import type { ExecutedChart } from '../../chat/types';
import { SimpleBarChart } from '../charts/SimpleBarChart';
import { DonutChart } from '../charts/DonutChart';
import { HorizontalBars } from '../charts/HorizontalBars';
import { SimpleLineChart } from '../charts/SimpleLineChart';
import { RatingBars } from '../charts/RatingBars';
import { GroupedBarChart } from '../charts/GroupedBarChart';

interface Props {
  result: ExecutedChart;
}

export function ChartRenderer({ result }: Props) {
  switch (result.component) {
    case 'SimpleBarChart':
      return <SimpleBarChart {...result.props} />;
    case 'DonutChart':
      return <DonutChart {...result.props} />;
    case 'HorizontalBars':
      return <HorizontalBars {...result.props} />;
    case 'SimpleLineChart':
      return <SimpleLineChart {...result.props} />;
    case 'RatingBars':
      return <RatingBars {...result.props} />;
    case 'GroupedBarChart':
      return <GroupedBarChart {...result.props} />;
    case 'text':
      return <p className="chat-text-answer">{result.text}</p>;
    default:
      return null;
  }
}
