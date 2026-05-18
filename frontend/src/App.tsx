import { useState, useEffect } from 'react';
import { SearchBar } from './components/SearchBar';
import { StockCard } from './components/StockCard';
import { AIAnalysisCard } from './components/AIAnalysisCard';
import { HistoryList } from './components/HistoryList';
import { stockApi } from './services/api';
import { StockData, AIAnalysis, HistoryItem } from './types';

function App() {
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await stockApi.getHistory(10);
      if (response.success && response.data) {
        setHistory(response.data);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  };

  const handleSearch = async (code: string) => {
    setLoading(true);
    setError(null);
    setStockData(null);
    setAnalysis(null);

    try {
      const response = await stockApi.getStock(code);
      if (response.success && response.data) {
        setStockData(response.data);
      } else {
        setError(response.error || '获取股票数据失败');
      }
    } catch (err: any) {
      setError(err.message || '网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!stockData) return;

    setAnalyzing(true);
    setError(null);

    try {
      const response = await stockApi.analyze(stockData.code, stockData);
      if (response.success && response.data) {
        setAnalysis(response.data);
        // Save to history
        await stockApi.saveHistory({
          stock_code: stockData.code,
          stock_name: stockData.name,
          current_price: stockData.price,
          change_percent: stockData.changePercent,
          volume: stockData.volume,
          market_cap: 0,
          pe_ratio: 0,
          ai_summary: response.data.summary,
          ai_sentiment: response.data.sentiment,
          ai_risk_level: response.data.risk_level,
          ai_reasoning: response.data.reasoning,
        });
        // Reload history
        loadHistory();
      } else {
        setError(response.error || 'AI分析失败');
      }
    } catch (err: any) {
      setError(err.message || 'AI分析服务暂时不可用');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    // Populate with historical data
    setStockData({
      code: item.stock_code,
      name: item.stock_name,
      price: item.current_price,
      change: 0,
      changePercent: item.change_percent,
      volume: item.volume,
      amount: 0,
      open: 0,
      close: 0,
      high: 0,
      low: 0,
      buy: 0,
      sell: 0,
    });
    setAnalysis({
      summary: item.ai_summary,
      sentiment: item.ai_sentiment,
      risk_level: item.ai_risk_level,
      reasoning: item.ai_reasoning,
    });
  };

  return (
    <div className="container">
      <header className="header">
        <h1>📈 AI 股票分析面板</h1>
        <p>智能 AI 驱动的股票数据分析工具</p>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {error && (
        <div className="error-message" style={{ marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      )}

      {stockData && (
        <div className="main-grid">
          <StockCard data={stockData} />
          <AIAnalysisCard
            analysis={analysis}
            loading={analyzing}
            onAnalyze={handleAnalyze}
          />
        </div>
      )}

      <div className="history-section">
        <h2 className="section-title">最近分析记录</h2>
        <HistoryList history={history} onSelect={handleSelectHistory} />
      </div>
    </div>
  );
}

export default App;
