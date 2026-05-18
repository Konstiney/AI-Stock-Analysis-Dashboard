import { useState } from 'react';
import { AIAnalysis } from '../types';

interface AIAnalysisCardProps {
  analysis: AIAnalysis | null;
  loading: boolean;
  onAnalyze: () => void;
}

export const AIAnalysisCard: React.FC<AIAnalysisCardProps> = ({
  analysis,
  loading,
  onAnalyze,
}) => {
  const [showReasoning, setShowReasoning] = useState(false);

  const getSentimentTag = (sentiment: string) => {
    switch (sentiment) {
      case 'Bullish':
        return <span className="tag tag-bullish">看涨</span>;
      case 'Bearish':
        return <span className="tag tag-bearish">看跌</span>;
      default:
        return <span className="tag tag-neutral">中性</span>;
    }
  };

  const getRiskTag = (risk: string) => {
    switch (risk) {
      case 'High':
        return <span className="tag tag-risk-high">高风险</span>;
      case 'Low':
        return <span className="tag tag-risk-low">低风险</span>;
      default:
        return <span className="tag tag-risk-medium">中等风险</span>;
    }
  };

  if (!analysis) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤖</div>
        <h3 style={{ marginBottom: '16px' }}>AI 智能分析</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          点击按钮获取 AI 对当前股票的深度分析
        </p>
        <button className="glass-button" onClick={onAnalyze} disabled={loading}>
          {loading ? '分析中...' : '开始 AI 分析'}
        </button>
      </div>
    );
  }

  return (
    <div className="glass-card fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: 600 }}>🤖 AI 分析结果</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          {getSentimentTag(analysis.sentiment)}
          {getRiskTag(analysis.risk_level)}
        </div>
      </div>

      <div
        style={{
          padding: '16px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '8px',
          marginBottom: '16px',
          lineHeight: 1.8,
        }}
      >
        {analysis.summary}
      </div>

      <button
        className="glass-button secondary"
        onClick={() => setShowReasoning(!showReasoning)}
        style={{ width: '100%', marginBottom: showReasoning ? '16px' : 0 }}
      >
        {showReasoning ? '隐藏分析理由 ▲' : '查看分析理由 ▼'}
      </button>

      {showReasoning && (
        <div
          className="fade-in"
          style={{
            padding: '16px',
            background: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.8,
          }}
        >
          {analysis.reasoning}
        </div>
      )}
    </div>
  );
};
