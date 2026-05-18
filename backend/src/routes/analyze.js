const express = require('express');
const router = express.Router();
const { analyzeStock } = require('../services/deepseek');
const { safeJsonParse, validateAnalysisResult } = require('../utils/jsonParser');
const { fetchSinaStock } = require('../services/sinaStock');

router.post('/', async (req, res) => {
  try {
    const { stockCode, stockData } = req.body;

    let data = stockData;
    if (!data && stockCode) {
      if (!/^\d{6}$/.test(stockCode)) {
        return res.status(400).json({ error: 'Invalid stock code. Must be 6 digits.' });
      }
      data = await fetchSinaStock(stockCode);
    }

    if (!data) {
      return res.status(400).json({ error: 'stockCode or stockData is required' });
    }

    const rawResponse = await analyzeStock(data);
    const parsed = safeJsonParse(rawResponse);
    const validated = validateAnalysisResult(parsed);

    res.json({
      success: true,
      data: validated,
      meta: {
        stockName: data.name,
        stockCode: stockCode || null,
        analyzedAt: new Date().toISOString()
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
