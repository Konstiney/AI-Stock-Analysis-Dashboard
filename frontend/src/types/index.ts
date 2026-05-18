export interface StockData {
  code: string;
  name: string;
  open: number;
  close: number;
  price: number;
  high: number;
  low: number;
  buy: number;
  sell: number;
  volume: number;
  amount: number;
  change: number;
  changePercent: number;
}

export interface AIAnalysis {
  summary: string;
  sentiment: 'Bullish' | 'Neutral' | 'Bearish';
  risk_level: 'Low' | 'Medium' | 'High';
  reasoning: string;
}

export interface HistoryItem {
  id: string;
  created_at: string;
  stock_code: string;
  stock_name: string;
  current_price: number;
  change_percent: number;
  volume: number;
  market_cap: number;
  pe_ratio: number;
  ai_summary: string;
  ai_sentiment: 'Bullish' | 'Neutral' | 'Bearish';
  ai_risk_level: 'Low' | 'Medium' | 'High';
  ai_reasoning: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
