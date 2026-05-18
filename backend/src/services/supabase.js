const { createClient } = require('@supabase/supabase-js');

// 优先使用环境变量，如果不存在则使用硬编码值（用于测试）
const supabaseUrl = process.env.SUPABASE_URL || 'https://yempdhiordqziuxstnwp.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllbXBkaGlvcmRxeml1eHN0bndwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjcwNTYsImV4cCI6MjA5NDY0MzA1Nn0.TUDVMUadDvtlhxi9WqWxKsVsFkt1O30rPsUWDPKTElY';

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials not configured. History features will be disabled.');
}

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

async function saveHistory(record) {
  if (!supabase) {
    console.warn('Supabase not configured, skipping history save');
    return null;
  }
  const { data, error } = await supabase
    .from('stock_analysis')
    .insert([record])
    .select()
    .single();
  if (error) {
    console.error('Supabase save error:', error);
    throw error;
  }
  return data;
}

async function getHistory(limit = 50) {
  if (!supabase) {
    console.warn('Supabase not configured, returning empty history');
    return [];
  }
  const { data, error } = await supabase
    .from('stock_analysis')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) {
    console.error('Supabase get error:', error);
    throw error;
  }
  return data || [];
}

module.exports = { supabase, saveHistory, getHistory };
