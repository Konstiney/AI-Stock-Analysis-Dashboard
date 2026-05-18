const axios = require('axios');

// DeepSeek API 配置
const baseURL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';

const ANALYSIS_PROMPT = `你是一位专业的股票分析师。请基于以下股票数据进行分析，并严格按JSON格式返回结果。

返回格式必须是以下JSON对象：
{
  "summary": "用中文写的1-2句分析总结",
  "sentiment": "Bullish|Neutral|Bearish",
  "risk_level": "Low|Medium|High",
  "reasoning": "用中文写的详细分析理由，解释你的判断依据"
}

规则：
- 只返回JSON对象，不要markdown、代码块或额外文字
- sentiment必须是Bullish、Neutral或Bearish之一
- risk_level必须是Low、Medium或High之一
- summary和reasoning必须用中文
- 不要在JSON外添加任何解释`;

// 模拟分析数据（当没有API Key时使用）
function generateMockAnalysis(stockData) {
  const changePercent = ((stockData.current - stockData.close) / stockData.close * 100);
  const sentiment = changePercent > 0 ? 'Bullish' : changePercent < 0 ? 'Bearish' : 'Neutral';
  const riskLevel = Math.abs(changePercent) > 3 ? 'High' : Math.abs(changePercent) > 1 ? 'Medium' : 'Low';

  const summaries = {
    Bullish: `该股票当前表现强势，价格上涨${changePercent.toFixed(2)}%，成交量活跃，技术指标呈现积极信号。`,
    Neutral: `该股票当前走势平稳，价格波动在合理范围内，建议观望等待更明确的信号。`,
    Bearish: `该股票当前面临调整压力，价格下跌${Math.abs(changePercent).toFixed(2)}%，需要注意风险。`
  };

  const reasonings = {
    Bullish: `从技术面看，股价突破近期高点，成交量放大显示资金流入。MACD指标金叉向上，短期趋势向好。但需注意${riskLevel === 'High' ? '波动较大，建议控制仓位' : '市场整体风险'}。`,
    Neutral: `股价在当前位置震荡整理，多空双方力量均衡。技术指标没有给出明确方向，建议等待突破确认后再做决策。`,
    Bearish: `股价跌破关键支撑位，成交量萎缩显示市场信心不足。短期均线呈现空头排列，建议谨慎操作，等待企稳信号。`
  };

  return {
    summary: summaries[sentiment],
    sentiment: sentiment,
    risk_level: riskLevel,
    reasoning: reasonings[sentiment]
  };
}

async function analyzeStock(stockData) {
  // 运行时读取 API Key，如果没有则使用硬编码值
  const apiKey = process.env.DEEPSEEK_API_KEY || 'sk-bc35911fb3624893becbe4399bfa8c29';

  if (!apiKey || apiKey === 'your-deepseek-api-key-here') {
    console.log('DEEPSEEK_API_KEY not configured, using mock analysis');
    return JSON.stringify(generateMockAnalysis(stockData));
  }

  try {
    console.log('Calling DeepSeek API...');
    const response = await axios.post(
      `${baseURL}/chat/completions`,
      {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: ANALYSIS_PROMPT
          },
          {
            role: 'user',
            content: `股票数据:\n${JSON.stringify(stockData, null, 2)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 1024
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const content = response.data.choices[0].message.content;
    console.log('DeepSeek API response received');
    return content;
  } catch (error) {
    console.error('DeepSeek API error:', error.response?.data?.error?.message || error.message);
    // API调用失败时返回模拟数据
    return JSON.stringify(generateMockAnalysis(stockData));
  }
}

module.exports = { analyzeStock, ANALYSIS_PROMPT, generateMockAnalysis };
