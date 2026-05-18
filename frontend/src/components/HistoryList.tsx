import type { FC } from 'react';
import { HistoryItem } from '../types';

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
}

export const HistoryList: FC<HistoryListProps> = ({ history, onSelect }) => {
  const getSentimentClass = (sentiment: string) => {
    switch (sentiment) {
      case 'Bullish':
        return 'tag-bullish';
      case 'Bearish':
        return 'tag-bearish';
      default:
        return 'tag-neutral';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (history.length === 0) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '32px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>暂无分析历史</p>
      </div>
    );
  }

  return (
    <div className="history-grid">
      {history.map((item) => (
        <div
          key={item.id}
          className="glass-card history-item"
          onClick={() => onSelect(item)}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <h4 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '4px' }}>
                {item.stock_name}
              </h4>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                {item.stock_code}
              </span>
            </div>
            <span className={`tag ${getSentimentClass(item.ai_sentiment)}`} style={{ fontSize: '12px' }}>
              {item.ai_sentiment === 'Bullish' ? '看涨' : item.ai_sentiment === 'Bearish' ? '看跌' : '中性'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '16px', fontWeight: 700 }}>
              ¥{item.current_price}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {formatDate(item.created_at)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
