const express = require('express');
const router = express.Router();
const { fetchSinaStock } = require('../services/sinaStock');

router.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Invalid stock code. Must be 6 digits.' });
    }
    const data = await fetchSinaStock(code);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
