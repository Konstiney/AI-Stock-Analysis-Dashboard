function safeJsonParse(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Invalid input: expected non-empty string');
  }

  let cleaned = text.trim();

  const codeBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (codeBlockMatch) {
    cleaned = codeBlockMatch[1].trim();
  }

  cleaned = cleaned.replace(/^\s*\{\s*\n?\s*"/, '{"');
  cleaned = cleaned.replace(/\}\s*$/, '}');

  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
    cleaned = cleaned.slice(jsonStart, jsonEnd + 1);
  }

  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const fixed = cleaned
      .replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3')
      .replace(/'/g, '"');
    try {
      return JSON.parse(fixed);
    } catch {
      throw new Error(`JSON parse failed: ${err.message}. Cleaned text: ${cleaned.slice(0, 200)}`);
    }
  }
}

function validateAnalysisResult(obj) {
  const required = ['summary', 'sentiment', 'risk_level', 'reasoning'];
  for (const key of required) {
    if (!(key in obj)) {
      throw new Error(`Missing required field: ${key}`);
    }
  }
  const validSentiments = ['Bullish', 'Neutral', 'Bearish'];
  const validRisks = ['Low', 'Medium', 'High'];
  if (!validSentiments.includes(obj.sentiment)) {
    throw new Error(`Invalid sentiment: ${obj.sentiment}`);
  }
  if (!validRisks.includes(obj.risk_level)) {
    throw new Error(`Invalid risk_level: ${obj.risk_level}`);
  }
  return obj;
}

module.exports = { safeJsonParse, validateAnalysisResult };
