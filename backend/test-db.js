// 数据库连接测试脚本
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY;

console.log('Testing Supabase connection...\n');
console.log('SUPABASE_URL:', supabaseUrl ? '✓ Set' : '✗ Not set');
console.log('SUPABASE_KEY:', supabaseKey ? '✓ Set (length: ' + supabaseKey.length + ')' : '✗ Not set');

if (!supabaseUrl || !supabaseKey) {
  console.error('\n✗ Missing Supabase credentials!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    // Test 1: 查询表结构
    console.log('\n[Test 1] Checking table exists...');
    const { data: tableData, error: tableError } = await supabase
      .from('stock_analysis')
      .select('*')
      .limit(1);

    if (tableError) {
      console.error('✗ Table error:', tableError.message);
      if (tableError.message.includes('does not exist')) {
        console.log('\n  → Table "stock_analysis" does not exist!');
        console.log('  → Please run the SQL in Supabase SQL Editor:');
        console.log('  → database/schema.sql');
      }
      return;
    }
    console.log('✓ Table "stock_analysis" exists');

    // Test 2: 查询数据
    console.log('\n[Test 2] Querying data...');
    const { data, error } = await supabase
      .from('stock_analysis')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) {
      console.error('✗ Query error:', error.message);
      return;
    }

    console.log('✓ Query successful');
    console.log('  Records found:', data.length);

    if (data.length > 0) {
      console.log('\n  Latest record:');
      console.log('  - Stock:', data[0].stock_code, data[0].stock_name);
      console.log('  - Time:', data[0].created_at);
    }

    // Test 3: 插入测试数据
    console.log('\n[Test 3] Inserting test record...');
    const testRecord = {
      stock_code: 'TEST',
      stock_name: 'Test Stock',
      current_price: 100.00,
      change_percent: 0.00,
      ai_summary: 'Database connection test',
      ai_sentiment: 'Neutral',
      ai_risk_level: 'Low',
      ai_reasoning: 'Test record for verifying database connection'
    };

    const { data: insertData, error: insertError } = await supabase
      .from('stock_analysis')
      .insert([testRecord])
      .select()
      .single();

    if (insertError) {
      console.error('✗ Insert error:', insertError.message);
      if (insertError.message.includes('row-level security')) {
        console.log('\n  → RLS policy not configured correctly');
        console.log('  → Please check RLS policies in Supabase');
      }
      return;
    }

    console.log('✓ Insert successful');
    console.log('  Inserted ID:', insertData.id);

    // Test 4: 删除测试数据
    console.log('\n[Test 4] Cleaning up test record...');
    const { error: deleteError } = await supabase
      .from('stock_analysis')
      .delete()
      .eq('id', insertData.id);

    if (deleteError) {
      console.error('✗ Delete error:', deleteError.message);
    } else {
      console.log('✓ Cleanup successful');
    }

    console.log('\n=================================');
    console.log('✅ All database tests passed!');
    console.log('=================================');

  } catch (err) {
    console.error('\n✗ Unexpected error:', err.message);
    console.error(err.stack);
  }
}

testConnection();
