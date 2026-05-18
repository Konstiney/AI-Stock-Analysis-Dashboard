import axios from 'axios';
import { StockData, AIAnalysis, HistoryItem, ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const stockApi = {
  // Get stock data by code
  getStock: async (code: string): Promise<ApiResponse<StockData>> => {
    const response = await api.get(`/stock/${code}`);
    return response.data;
  },

  // Get AI analysis
  analyze: async (code: string, stockData: StockData): Promise<ApiResponse<AIAnalysis>> => {
    const response = await api.post('/analyze', { stockCode: code, stockData });
    return response.data;
  },

  // Get history
  getHistory: async (limit: number = 10): Promise<ApiResponse<HistoryItem[]>> => {
    const response = await api.get(`/history?limit=${limit}`);
    return response.data;
  },

  // Save to history
  saveHistory: async (data: {
    stock_code: string;
    stock_name: string;
    current_price: number;
    change_percent: number;
    volume: number;
    market_cap?: number;
    pe_ratio?: number;
    ai_summary: string;
    ai_sentiment: string;
    ai_risk_level: string;
    ai_reasoning: string;
  }): Promise<ApiResponse<HistoryItem>> => {
    const response = await api.post('/history', data);
    return response.data;
  },
};
