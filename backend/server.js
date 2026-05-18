const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const iconv = require('iconv-lite');
const { createClient } = require('@supabase/supabase-js');
const Anthropic = require('@anthropic-ai/sdk');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Initialize clients
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY
);

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get stock data from Sina Finance API
app.get('/api/stock/:code', async (req, res) => {
  try {
    const { code } = req.params;

    // Validate stock code
    if (!code || !/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid stock code. Must be 6 digits.'
      });
    }

    // Determine exchange (sh=上海, sz=深圳)
    const exchange = code.startsWith('6') ? 'sh' : 'sz';
    const sinaCode = `${exchange}${code}`;

    // Call Sina API
    const response = await axios.get(`https://hq.sinajs.cn/list=${sinaCode}`, {
      responseType: 'arraybuffer',
      headers: {
        'Referer': 'https://finance.sina.com.cn',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 10000
    });

    // Decode GBK to UTF-8
    const data = iconv.decode(response.data, 'GBK');

    // Parse Sina response
    // Format: var hq_str_sh600000="浦发银行,10.50,10.48,10.55,10.60,10.45,10.54,10.55,1234567,13000000,...
    const match = data.match(/var hq_str_\w+="([^"]+)";/);

    if (!match || !match[1]) {
      return res.status(404).json({
        success: false,
        error: 'Stock not found'
      });
    }

    const parts = match[1].split(',');

    if (parts.length < 10) {
      return res.status(404).json({
        success: false,
        error: 'Invalid stock data'
      });
    }

    // Parse data
    const stockData = {
      code: code,
      name: parts[0],
      open: parseFloat(parts[1]),
      close: parseFloat(parts[2]),
      price: parseFloat(parts[3]),
      high: parseFloat(parts[4]),
      low: parseFloat(parts[5]),
      buy: parseFloat(parts[6]),
      sell: parseFloat(parts[7]),
      volume: parseInt(parts[8]),
      amount: parseFloat(parts[9]),
      // Calculate change percent
      change: parseFloat((parseFloat(parts[3]) - parseFloat(parts[2])).toFixed(2)),
      changePercent: parseFloat((((parseFloat(parts[3]) - parseFloat(parts[2])) / parseFloat(parts[2])) * 100).toFixed(2))
    };

    res.json({
      success: true,
      data: stockData
    });

  } catch (error) {
    console.error('Stock API Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stock data',
      message: error.message
    });
  }
});

// AI Analysis endpoint
app.post('/api/analyze', async (req, res) => {
  try {
    const { code, stockData } = req.body;

    if (!code || !stockData) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: code, stockData'
      });
    }

    // Construct prompt for Claude
    const prompt = `你是一位专业的股票分析师。请基于以下股票数据进行分析：

股票代码：${code}
股票名称：${stockData.name}
当前价格：${stockData.price} 元
开盘价：${stockData.open} 元
最高价：${stockData.high} 元
最低价：${stockData.low} 元
涨跌幅：${stockData.changePercent}%
成交量：${(stockData.volume / 10000).toFixed(2)} 万手
成交金额：${(stockData.amount / 100000000).toFixed(2)} 亿元

请严格按照以下JSON格式返回分析结果，不要包含任何其他文字，只返回JSON：
{
  "summary": "对该股票的详细分析总结，包括技术面和基本面评价，100-150字",
  "sentiment": "Bullish/Neutral/Bearish 之一",
  "risk_level": "Low/Medium/High 之一",
  "reasoning": "给出判断的详细理由，包括技术面分析、风险评估等，100-150字"
}`;

    // Call Claude API
    const message = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      temperature: 0.3,
      messages: [
        { role: 'user', content: prompt }
      ]
    });

    // Parse JSON response
    let analysisResult;
    try {
      const responseText = message.content[0].text;

      // Try to extract JSON from response (handle cases where Claude adds markdown)
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }

      // Validate required fields
      const requiredFields = ['summary', 'sentiment', 'risk_level', 'reasoning'];
      for (const field of requiredFields) {
        if (!analysisResult[field]) {
          throw new Error(`Missing required field: ${field}`);
        }
      }

      // Validate enum values
      const validSentiments = ['Bullish', 'Neutral', 'Bearish'];
      const validRiskLevels = ['Low', 'Medium', 'High'];

      if (!validSentiments.includes(analysisResult.sentiment)) {
        analysisResult.sentiment = 'Neutral';
      }
      if (!validRiskLevels.includes(analysisResult.risk_level)) {
        analysisResult.risk_level = 'Medium';
      }

    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      // Fallback response
      analysisResult = {
        summary: `基于当前数据，${stockData.name}(${code})股价为${stockData.price}元，涨跌幅${stockData.changePercent}%。`,
        sentiment: stockData.changePercent > 0 ? 'Bullish' : stockData.changePercent < 0 ? 'Bearish' : 'Neutral',
        risk_level: 'Medium',
        reasoning: `当前市场波动${Math.abs(stockData.changePercent)}%，建议关注后续走势。`
      };
    }

    res.json({
      success: true,
      data: analysisResult
    });

  } catch (error) {
    console.error('AI Analysis Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'AI analysis failed',
      message: error.message
    });
  }
});

// Get history
app.get('/api/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const { data, error } = await supabase
      .from('stock_analysis')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: data || []
    });

  } catch (error) {
    console.error('History API Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch history',
      message: error.message
    });
  }
});

// Save analysis to history
app.post('/api/history', async (req, res) => {
  try {
    const {
      stock_code,
      stock_name,
      current_price,
      change_percent,
      volume,
      market_cap,
      pe_ratio,
      ai_summary,
      ai_sentiment,
      ai_risk_level,
      ai_reasoning
    } = req.body;

    const { data, error } = await supabase
      .from('stock_analysis')
      .insert([{
        stock_code,
        stock_name,
        current_price,
        change_percent,
        volume,
        market_cap,
        pe_ratio,
        ai_summary,
        ai_sentiment,
        ai_risk_level,
        ai_reasoning
      }])
      .select();

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: data[0]
    });

  } catch (error) {
    console.error('Save History Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to save analysis',
      message: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
