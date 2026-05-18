# 数据库设置指南

## 问题诊断

数据库无法正常使用通常有以下原因：

1. **表名不匹配** - 已修复 ✅
2. **字段名不匹配** - 已修复 ✅
3. **Supabase 未配置** - 需要设置环境变量
4. **表结构未创建** - 需要在 Supabase 中执行 SQL

---

## Supabase 设置步骤

### 1. 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 登录并点击 "New Project"
3. 设置项目名称和密码
4. 等待项目创建完成

### 2. 获取 API 凭证

在项目 Dashboard 中：

1. 点击左侧 **Project Settings** → **API**
2. 复制以下信息：
   - **Project URL** - 如 `https://xxxxxxxxxxxx.supabase.co`
   - **anon public** - 如 `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### 3. 创建数据表

1. 点击左侧 **SQL Editor**
2. 点击 **New query**
3. 粘贴以下 SQL 并执行：

```sql
-- 创建股票分析历史表
CREATE TABLE IF NOT EXISTS stock_analysis (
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

-- 创建索引
CREATE INDEX idx_stock_analysis_stock_code ON stock_analysis(stock_code);
CREATE INDEX idx_stock_analysis_created_at ON stock_analysis(created_at DESC);

-- 启用 RLS (行级安全)
ALTER TABLE stock_analysis ENABLE ROW LEVEL SECURITY;

-- 允许匿名用户读写 (演示用途)
CREATE POLICY "Allow public read access"
    ON stock_analysis
    FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Allow public insert access"
    ON stock_analysis
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);
```

### 4. 配置环境变量

在本地 `.env` 文件或 Render Dashboard 中设置：

```env
SUPABASE_URL=https://你的项目ID.supabase.co
SUPABASE_ANON_KEY=你的匿名密钥
```

### 5. 验证数据库连接

重启后端服务，查看控制台输出：
- 如果没有 "Supabase credentials not configured" 警告，说明配置成功
- 访问 `/api/history` 应该返回空数组 `[]` 或历史记录

---

## 故障排除

### 问题 1: "Supabase credentials not configured"

**原因**: 环境变量未设置

**解决**:
```bash
# 检查环境变量
echo $SUPABASE_URL
echo $SUPABASE_ANON_KEY

# 如果不存在，添加到 .env 文件
```

### 问题 2: "relation 'stock_analysis' does not exist"

**原因**: 数据库表未创建

**解决**: 在 Supabase SQL Editor 中执行上面的建表 SQL

### 问题 3: "new row violates row-level security policy"

**原因**: RLS 策略未正确设置

**解决**: 在 SQL Editor 中执行：
```sql
-- 检查 RLS 是否启用
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname = 'stock_analysis';

-- 检查策略
SELECT * FROM pg_policies WHERE tablename = 'stock_analysis';
```

### 问题 4: Render 部署后数据库连接失败

**原因**: Supabase 在项目创建后需要初始化

**解决**:
1. 在 Render Dashboard 中确认环境变量已设置
2. 检查 Supabase URL 是否正确（不要有多余空格）
3. 在 Supabase Dashboard 中检查数据库是否已启用

---

## 数据库设计

### 表结构: stock_analysis

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键，自动生成 |
| created_at | TIMESTAMP | 创建时间 |
| stock_code | VARCHAR(20) | 股票代码，如 000001 |
| stock_name | VARCHAR(100) | 股票名称，如 平安银行 |
| current_price | DECIMAL(10,2) | 当前价格 |
| change_percent | DECIMAL(5,2) | 涨跌幅百分比 |
| volume | BIGINT | 成交量 |
| market_cap | BIGINT | 市值 |
| pe_ratio | DECIMAL(8,2) | 市盈率 |
| ai_summary | TEXT | AI 分析摘要 |
| ai_sentiment | VARCHAR(20) | 情绪：Bullish/Neutral/Bearish |
| ai_risk_level | VARCHAR(20) | 风险：Low/Medium/High |
| ai_reasoning | TEXT | AI 推理过程 |

---

## 注意事项

1. **演示模式**: 当前配置允许匿名用户读写，仅用于演示
2. **生产环境**: 建议添加用户认证，限制数据访问
3. **免费额度**: Supabase 免费版有 500MB 数据库限制
4. **备份**: 定期导出数据，防止意外丢失

---

## 快速检查清单

- [ ] 创建了 Supabase 项目
- [ ] 获取了 Project URL
- [ ] 获取了 anon public key
- [ ] 执行了建表 SQL
- [ ] 设置了环境变量
- [ ] 重启了后端服务
- [ ] 测试了 /api/history 接口
