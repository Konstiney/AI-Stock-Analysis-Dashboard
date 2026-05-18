const Anthropic = require('@anthropic-ai/sdk');

// 检查API Key是否配置
const apiKey = process.env.ANTHROPIC_API_KEY;

let anthropic = null;
if (apiKey) {
  anthropic = new Anthropic({
    apiKey: apiKey,
  });
}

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
  // 如果没有配置API Key，返回模拟数据
  if (!anthropic) {
    console.log('ANTHROPIC_API_KEY not configured, using mock analysis');
    return JSON.stringify(generateMockAnalysis(stockData));
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',  // 使用稳定版本的模型
      max_tokens: 1024,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: `${ANALYSIS_PROMPT}\n\n股票数据:\n${JSON.stringify(stockData, null, 2)}`
        }
      ]
    });

    return message.content[0].text;
  } catch (error) {
    console.error('Anthropic API error:', error.message);
    // API调用失败时返回模拟数据
    return JSON.stringify(generateMockAnalysis(stockData));
  }
}

module.exports = { analyzeStock, ANALYSIS_PROMPT, generateMockAnalysis };
