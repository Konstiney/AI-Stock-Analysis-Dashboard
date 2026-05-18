-- ============================================================
-- Seed Data for AI Stock Analysis App
-- Run this after schema.sql to populate test data
-- ============================================================

INSERT INTO stock_analysis (
    stock_code, stock_name, current_price, change_percent,
    volume, market_cap, pe_ratio, ai_summary,
    ai_sentiment, ai_risk_level, ai_reasoning
) VALUES
(
    'AAPL', 'Apple Inc.', 195.89, 1.25,
    52000000, 3000000000000, 32.45,
    'Apple shows strong momentum with iPhone 16 launch cycle. Services revenue continues to grow steadily, providing a high-margin recurring revenue stream.',
    'Bullish', 'Low',
    'Strong brand moat, consistent cash flow, growing services segment, reasonable valuation relative to growth.'
),
(
    'TSLA', 'Tesla Inc.', 248.50, -2.15,
    98000000, 790000000000, 72.30,
    'Tesla faces margin pressure from price cuts and increased EV competition globally. Energy storage business shows promise but remains small.',
    'Neutral', 'Medium',
    'Leading EV position but margin compression, competition intensifying, regulatory risks in key markets.'
),
(
    'NVDA', 'NVIDIA Corporation', 875.28, 3.42,
    45000000, 2150000000000, 65.80,
    'NVIDIA continues to dominate AI chip market with unmatched data center GPU demand. Blackwell architecture rollout expected to sustain growth.',
    'Bullish', 'Medium',
    'AI infrastructure spending boom, near-monopoly in training chips, but high valuation and geopolitical export restrictions pose risks.'
),
(
    'MSFT', 'Microsoft Corporation', 420.55, 0.85,
    22000000, 3120000000000, 36.20,
    'Microsoft Azure growth remains solid. Copilot integration across Office suite driving new revenue streams. Enterprise moat remains strong.',
    'Bullish', 'Low',
    'Diversified revenue, cloud leadership, AI integration across product lines, stable enterprise customer base.'
),
(
    'BABA', 'Alibaba Group', 78.35, -1.50,
    15000000, 198000000000, 15.60,
    'Alibaba faces regulatory headwinds in China and slowing domestic consumption. Cloud division growth decelerating.',
    'Bearish', 'High',
    'Regulatory uncertainty in China, weak consumer spending, intense competition from PDD and JD, delisting risk overhang.'
);
