# 数据库问题修复报告

## 修复时间
2026-05-18

## 发现的问题

### 问题 1: 表名不匹配 ❌
- **schema.sql** 定义的表名: `stock_analysis`
- **supabase.js** 使用的表名: `analysis_history`
- **影响**: 数据无法正确插入/查询

### 问题 2: 字段名不匹配 ❌
- **数据库表字段**: `ai_summary`, `ai_sentiment`, `ai_risk_level`, `ai_reasoning`
- **后端路由使用**: `summary`, `sentiment`, `risk_level`, `reasoning`
- **影响**: 保存历史记录时数据丢失

### 问题 3: 环境变量名不一致 ❌
- **render.yaml**: `SUPABASE_SERVICE_KEY`
- **supabase.js**: `SUPABASE_ANON_KEY`
- **影响**: Render 部署后数据库连接失败

### 问题 4: 未配置时抛出错误 ❌
- **影响**: 数据库未配置时，整个应用无法使用历史功能

---

## 修复内容

### 1. 修复表名 (supabase.js)
```javascript
// 修改前
.from('analysis_history')

// 修改后
.from('stock_analysis')
```

### 2. 修复字段名 (history.js)
```javascript
// 修改前
const record = {
  stock_code,
  stock_name: stock_name || null,
  summary,
  sentiment,
  risk_level,
  reasoning: reasoning || null
};

// 修改后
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
```

### 3. 支持多种密钥 (supabase.js)
```javascript
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_KEY;
```

### 4. 优雅降级 (history.js)
- GET /api/history: 数据库未配置时返回空数组
- POST /api/history: 数据库未配置时返回警告但不报错

---

## 修改的文件

| 文件 | 修改内容 |
|------|----------|
| `backend/src/services/supabase.js` | 修复表名、支持多种密钥、优雅处理未配置 |
| `backend/src/routes/history.js` | 修复字段名映射、优雅降级处理 |
| `render.yaml` | SUPABASE_SERVICE_KEY → SUPABASE_ANON_KEY |
| `.env.example` | 更新数据库环境变量说明 |

---

## 如何使用数据库

### 选项 1: 不使用数据库 (默认)
应用可以正常运行，只是历史记录功能不可用。控制台会显示警告但不影响其他功能。

### 选项 2: 使用 Supabase 数据库
1. 访问 [supabase.com](https://supabase.com) 创建项目
2. 获取 Project URL 和 Anon Key
3. 在 SQL Editor 中执行 `database/schema.sql` 创建表
4. 设置环境变量：
   ```env
   SUPABASE_URL=https://你的项目ID.supabase.co
   SUPABASE_ANON_KEY=你的匿名密钥
   ```

---

## 验证修复

### 本地测试
```bash
# 不配置数据库时
curl http://localhost:3007/api/history
# 预期返回: {"success":true,"data":[],"message":"Database not configured"}

# 配置数据库后
curl http://localhost:3007/api/history
# 预期返回: {"success":true,"data":[...历史记录...]}
```

### Render 部署
1. 在 Render Dashboard 设置环境变量
2. 部署后访问健康检查: `https://你的API地址/api/health`
3. 测试历史记录: `https://你的API地址/api/history`

---

## 状态

- ✅ 表名已修复
- ✅ 字段名已修复
- ✅ 环境变量名已统一
- ✅ 未配置时优雅降级
- ✅ 已创建详细设置文档 DATABASE_SETUP.md

**修复完成！**
