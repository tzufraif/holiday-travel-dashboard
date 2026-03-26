import type { ChatMessage as ChatMessageType } from '../../chat/types';
import { ChartRenderer } from './ChartRenderer';

interface Props {
  message: ChatMessageType;
}

export function ChatMessage({ message }: Props) {
  const isUser = message.role === 'user';
  const hasChart = !!message.chart && message.chart.component !== 'text';

  return (
    <div className={`chat-bubble ${isUser ? 'user' : 'assistant'} ${hasChart ? 'has-chart' : ''}`}>
      {message.loading && (
        <div className="chat-loading">
          <span /><span /><span />
        </div>
      )}

      {message.error && (
        <p className="chat-error">{message.error}</p>
      )}

      {message.text && (
        <p className="chat-text">{message.text}</p>
      )}

      {message.chart && (
        <div className="chat-chart-wrapper">
          <p className="chat-chart-title">{message.chart.title}</p>
          {message.chart.subtitle && (
            <p className="chat-chart-subtitle">{message.chart.subtitle}</p>
          )}
          <ChartRenderer result={message.chart} />
          {'summary' in message.chart && message.chart.summary && (
            <p className="chat-chart-summary">{message.chart.summary}</p>
          )}
        </div>
      )}
    </div>
  );
}
