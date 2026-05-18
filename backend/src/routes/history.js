const express = require('express');
const router = express.Router();
const { saveHistory, getHistory } = require('../services/supabase');

router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const data = await getHistory(limit);
    res.json({ success: true, data });
  } catch (err) {
    console.error('Get history error:', err.message);
    // If database not configured, return empty array instead of error
    if (err.message.includes('Supabase not configured')) {
      return res.json({ success: true, data: [], message: 'Database not configured' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      stock_code, stock_name, current_price, change_percent, volume,
      market_cap, pe_ratio, ai_summary, ai_sentiment, ai_risk_level, ai_reasoning
    } = req.body;

    if (!stock_code || !ai_summary || !ai_sentiment || !ai_risk_level) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const record = {
      stock_code,
      stock_name: stock_name || null,
      current_price: current_price || null,
      change_percent: change_percent || null,
      volume: volume || null,
      market_cap: market_cap || null,
      pe_ratio: pe_ratio || null,
      ai_summary,
      ai_sentiment,
      ai_risk_level,
      ai_reasoning: ai_reasoning || null
    };

    const data = await saveHistory(record);
    res.json({ success: true, data });
  } catch (err) {
    console.error('Save history error:', err.message);
    // If database not configured, return success but warn
    if (err.message.includes('Supabase not configured')) {
      return res.json({
        success: true,
        data: null,
        message: 'Analysis completed but not saved (database not configured)'
      });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
