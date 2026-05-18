import type { FC } from 'react';
import { StockData } from '../types';

interface StockCardProps {
  data: StockData;
}

export const StockCard: FC<StockCardProps> = ({ data }) => {
  const isUp = data.changePercent >= 0;

  return (
    <div className="glass-card fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>{data.name}</h2>
          <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{data.code}</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className={`price-display ${isUp ? 'price-up' : 'price-down'}`}>
            ¥{data.price.toFixed(2)}
          </div>
          <div className={`change-display ${isUp ? 'price-up' : 'price-down'}`}>
            {isUp ? '▲' : '▼'} {Math.abs(data.change).toFixed(2)} ({Math.abs(data.changePercent).toFixed(2)}%)
          </div>
        </div>
      </div>

      <div className="stock-info-grid">
        <div className="info-item">
          <span className="info-label">今开</span>
          <span className="info-value">¥{data.open.toFixed(2)}</span>
        </div>
        <div className="info-item">
          <span className="info-label">昨收</span>
          <span className="info-value">¥{data.close.toFixed(2)}</span>
        </div>
        <div className="info-item">
          <span className="info-label">最高</span>
          <span className="info-value">¥{data.high.toFixed(2)}</span>
        </div>
        <div className="info-item">
          <span className="info-label">最低</span>
          <span className="info-value">¥{data.low.toFixed(2)}</span>
        </div>
        <div className="info-item">
          <span className="info-label">成交量</span>
          <span className="info-value">{(data.volume / 10000).toFixed(2)}万手</span>
        </div>
        <div className="info-item">
          <span className="info-label">成交额</span>
          <span className="info-value">{(data.amount / 100000000).toFixed(2)}亿</span>
        </div>
      </div>
    </div>
  );
};
