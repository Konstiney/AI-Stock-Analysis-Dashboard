-- ============================================================
-- Supabase Database Schema for AI Stock Analysis App
-- ============================================================

-- Drop table if exists (for clean setup)
DROP TABLE IF EXISTS stock_analysis;

-- Create the main stock analysis table
CREATE TABLE stock_analysis (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    stock_code VARCHAR(20) NOT NULL,
    stock_name VARCHAR(100) NOT NULL,
    current_price DECIMAL(10,2) NOT NULL,
    change_percent DECIMAL(5,2),
    volume BIGINT,
    market_cap BIGINT,
    pe_ratio DECIMAL(8,2),
    ai_summary TEXT,
    ai_sentiment VARCHAR(20) CHECK (ai_sentiment IN ('Bullish', 'Neutral', 'Bearish')),
    ai_risk_level VARCHAR(20) CHECK (ai_risk_level IN ('Low', 'Medium', 'High')),
    ai_reasoning TEXT
);

-- Create index for faster lookups by stock code
CREATE INDEX idx_stock_analysis_stock_code ON stock_analysis(stock_code);

-- Create index for sorting by created_at
CREATE INDEX idx_stock_analysis_created_at ON stock_analysis(created_at DESC);

-- ============================================================
-- Row Level Security (RLS) Policies
-- Allow anonymous (public) read/write for demo purposes
-- ============================================================

-- Enable RLS on the table
ALTER TABLE stock_analysis ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to read all records
CREATE POLICY "Allow public read access"
    ON stock_analysis
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Policy: Allow anyone to insert records
CREATE POLICY "Allow public insert access"
    ON stock_analysis
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Policy: Allow anyone to update records
CREATE POLICY "Allow public update access"
    ON stock_analysis
    FOR UPDATE
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

-- Policy: Allow anyone to delete records
CREATE POLICY "Allow public delete access"
    ON stock_analysis
    FOR DELETE
    TO anon, authenticated
    USING (true);

-- ============================================================
-- Sample Data (Optional - for testing)
-- ============================================================

INSERT INTO stock_analysis (
    stock_code, stock_name, current_price, change_percent,
    volume, market_cap, pe_ratio, ai_summary,
    ai_sentiment, ai_risk_level, ai_reasoning
) VALUES (
    'AAPL', 'Apple Inc.', 195.89, 1.25,
    52000000, 3000000000000, 32.45,
    'Apple shows strong momentum with iPhone 16 launch cycle. Services revenue continues to grow.',
    'Bullish', 'Low',
    'Strong brand moat, consistent cash flow, growing services segment, reasonable valuation.'
);

INSERT INTO stock_analysis (
    stock_code, stock_name, current_price, change_percent,
    volume, market_cap, pe_ratio, ai_summary,
    ai_sentiment, ai_risk_level, ai_reasoning
) VALUES (
    'TSLA', 'Tesla Inc.', 248.50, -2.15,
    98000000, 790000000000, 72.30,
    'Tesla faces margin pressure from price cuts and increased EV competition globally.',
    'Neutral', 'Medium',
    'Leading EV position but margin compression, competition intensifying, regulatory risks.'
);
