# AI 股票分析面板

> 智能 AI 驱动的股票数据分析工具 | 玻璃拟态设计风格

## 🌐 在线访问

- **应用地址**: https://ai-stock-analysis-frontend-ib3w.onrender.com
- **API 地址**: https://ai-stock-analysis-api-ubax.onrender.com
- **GitHub**: https://github.com/Konstiney/AI-Stock-Analysis-Dashboard

---

## 📝 项目简介

本项目是一个全栈 AI 股票分析应用，用户可以输入股票代码获取实时行情数据，并通过 DeepSeek AI 进行智能分析，获得专业的投资建议（看涨/看跌/中性、风险等级）。

### 核心功能

1. **实时股票数据** - 输入股票代码获取当前行情（支持 A 股）
2. **AI 智能分析** - 调用 DeepSeek AI 分析股票，返回结构化 JSON 数据
3. **历史记录** - 自动保存分析记录，支持查看历史
4. **玻璃拟态 UI** - 现代化渐变背景 + 毛玻璃效果

---

## 🛠️ 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 前端 | React + TypeScript + Vite | ^18.0 |
| 后端 | Node.js + Express | ^20.0 |
| AI | DeepSeek API | deepseek-chat |
| 数据源 | 新浪财经 API | 免费版 |
| 数据库 | Supabase (PostgreSQL) | ^2.0 |
| 部署 | Render.com | 免费版 |

---

## 🤖 AI Prompt 设计

### 强制 JSON 输出的 Prompt

```javascript
const ANALYSIS_PROMPT = `你是一位专业的股票分析师。请基于以下股票数据进行分析，并严格按JSON格式返回结果。

返回格式必须是以下JSON对象：
{
  "summary": "用中文写的1-2句分析总结",
  "sentiment": "Bullish|Neutral|Bearish",
  "risk_level": "Low|Medium|High",
  "reasoning": "用中文写的详细分析理由，解释你的判断依据"
}

规则：
- 只返回JSON对象，不要markdown、代码块或额外文字
- sentiment必须是Bullish、Neutral或Bearish之一
- risk_level必须是Low、Medium或High之一
- summary和reasoning必须用中文
- 不要在JSON外添加任何解释`;
```

### 调用示例

```javascript
const response = await axios.post(
  'https://api.deepseek.com/chat/completions',
  {
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: ANALYSIS_PROMPT },
      { role: 'user', content: `股票数据:\n${JSON.stringify(stockData)}` }
    ],
    temperature: 0.3,
    max_tokens: 1024
  },
  {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  }
);
```

---

## 🐛 Debug 记录

### Bug 1: 股票名称乱码

**现象**: 股票名称显示为 "5个乱码字符" (ƽ������)

**原因**: 新浪财经 API 返回 GBK 编码，后端直接使用 UTF-8 解码

**解决** (backend/src/services/sinaStock.js):
```javascript
const iconv = require('iconv-lite');

// 使用二进制模式接收数据
const chunks = [];
res.on('data', chunk => chunks.push(chunk));
res.on('end', () => {
  // 将GBK编码转换为UTF-8
  const buffer = Buffer.concat(chunks);
  const data = iconv.decode(buffer, 'GBK');
  // ... 解析数据
});
```

### Bug 2: AI 分析返回 400 错误

**现象**: 点击 AI 分析按钮显示 "Request failed with status code 400"

**原因**: 前端发送 `{ code }`，但后端期望 `{ stockCode }`

**解决** (frontend/src/services/api.ts):
```typescript
// 修改前
const response = await api.post('/analyze', { code, stockData });

// 修改后
const response = await api.post('/analyze', { stockCode: code, stockData });
```

### Bug 3: 数据库表名不匹配

**现象**: 历史记录保存失败，提示表不存在

**原因**: schema.sql 定义表名为 `stock_analysis`，但代码使用 `analysis_history`

**解决** (backend/src/services/supabase.js):
```javascript
// 修改前
.from('analysis_history')

// 修改后
.from('stock_analysis')
```

### Bug 4: CORS 跨域错误

**现象**: 前端无法连接后端，浏览器报 CORS 错误

**原因**: Render 自动生成的域名与配置中的域名不匹配

**解决** (backend/src/index.js):
```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'https://ai-stock-analysis-frontend.onrender.com',
  'https://ai-stock-analysis-frontend-ib3w.onrender.com',  // 添加实际域名
  process.env.CORS_ORIGIN
].filter(Boolean);
```

### Bug 5: Supabase Key 格式错误

**现象**: 数据库连接报错 "invalid header value"

**原因**: 环境变量中的 SUPABASE_ANON_KEY 包含换行符

**解决** (backend/src/services/supabase.js):
```javascript
const supabaseKey = (process.env.SUPABASE_ANON_KEY || '').replace(/\s+/g, '');
```

---

## 🚀 本地开发

### 1. 克隆项目

```bash
git clone https://github.com/Konstiney/AI-Stock-Analysis-Dashboard.git
cd AI-Stock-Analysis-Dashboard
```

### 2. 安装依赖

```bash
# 后端
cd backend
npm install

# 前端
cd ../frontend
npm install
```

### 3. 配置环境变量

**backend/.env**:
```env
# DeepSeek API
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com

# Supabase (可选，用于历史记录)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# 服务器配置
PORT=3007
CORS_ORIGIN=http://localhost:5173
```

**frontend/.env**:
```env
VITE_API_URL=/api
```

### 4. 启动服务

```bash
# 后端 (端口 3007)
cd backend
npm start

# 前端 (端口 5173)
cd frontend
npm run dev
```

访问 http://localhost:5173

---

## 🌐 Render.com 部署

### 使用 Blueprint 部署（推荐）

1. 访问 https://dashboard.render.com
2. 点击 **New +** → **Blueprint**
3. 连接 GitHub 仓库 `Konstiney/AI-Stock-Analysis-Dashboard`
4. Render 会自动读取 `render.yaml` 配置

### 环境变量配置

部署后需要在 Dashboard 中设置以下变量：

**后端服务 (ai-stock-analysis-api)**:
```
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
CORS_ORIGIN=https://your-frontend.onrender.com
```

**前端服务**: 无需额外配置，VITE_API_URL 已在 render.yaml 中设置

### 数据库设置

1. 在 [Supabase](https://supabase.com) 创建项目
2. 打开 SQL Editor，执行 `database/schema.sql`
3. 获取 Project URL 和 Anon Key，填入 Render 环境变量

---

## 📁 项目结构

```
├── backend/                 # Express 后端
│   ├── src/
│   │   ├── index.js        # 服务入口
│   │   ├── routes/         # API 路由
│   │   │   ├── stock.js    # 股票数据接口
│   │   │   ├── analyze.js  # AI 分析接口
│   │   │   └── history.js  # 历史记录接口
│   │   └── services/       # 业务逻辑
│   │       ├── sinaStock.js    # 新浪财经 API
│   │       ├── deepseek.js     # DeepSeek AI
│   │       └── supabase.js     # 数据库操作
│   └── package.json
├── frontend/                # React 前端
│   ├── src/
│   │   ├── App.tsx         # 主应用
│   │   ├── components/     # UI 组件
│   │   │   ├── SearchBar.tsx
│   │   │   ├── StockCard.tsx
│   │   │   ├── AIAnalysisCard.tsx
│   │   │   └── HistoryList.tsx
│   │   └── services/api.ts # API 客户端
│   └── package.json
├── database/                # 数据库脚本
│   └── schema.sql          # 建表 SQL
├── prd/                     # 需求文档
│   └── 计划PRD.md
├── render.yaml              # Render 部署配置
└── README.md                # 本文件
```

---

## 📊 API 接口

| 方法 | 端点 | 描述 | 参数 |
|------|------|------|------|
| GET | /api/stock/:code | 获取股票数据 | code: 股票代码 |
| POST | /api/analyze | AI 分析股票 | {stockCode, stockData} |
| GET | /api/history | 获取历史记录 | limit: 数量 |
| POST | /api/history | 保存分析记录 | 分析数据 |
| GET | /api/health | 健康检查 | - |

### 接口示例

**获取股票数据**:
```bash
GET /api/stock/000001
```

响应:
```json
{
  "success": true,
  "data": {
    "code": "000001",
    "name": "平安银行",
    "price": 10.86,
    "change": -0.13,
    "changePercent": -1.18,
    "volume": 85638157
  }
}
```

**AI 分析**:
```bash
POST /api/analyze
Content-Type: application/json

{
  "stockCode": "000001",
  "stockData": { ... }
}
```

响应:
```json
{
  "success": true,
  "data": {
    "summary": "平安银行今日股价小幅下跌...",
    "sentiment": "Neutral",
    "risk_level": "Medium",
    "reasoning": "股价下跌1.18%，成交量8563万手..."
  }
}
```

---

## 🎨 设计规范

### 玻璃拟态风格 (Glassmorphism)

```css
/* 背景渐变 */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* 玻璃卡片 */
background: rgba(255, 255, 255, 0.15);
backdrop-filter: blur(10px);
border: 1px solid rgba(255, 255, 255, 0.2);
border-radius: 16px;

/* 渐变色按钮 */
background: linear-gradient(90deg, #f093fb 0%, #f5576c 100%);
```

### 颜色标识

| 状态 | 颜色 |
|------|------|
| 上涨 | #52c41a (绿色) |
| 下跌 | #f5222d (红色) |
| 看涨 Bullish | #cf1322 |
| 看跌 Bearish | #389e0d |
| 中性 Neutral | #8c8c8c |

---

## ⚠️ 注意事项

1. **Render 免费版限制**: 服务 15 分钟无活动后会休眠，首次访问需等待 30-60 秒唤醒
2. **DeepSeek API**: 需要自行申请 API Key
3. **Supabase 免费版**: 数据库 500MB 限制，RLS 策略已配置允许匿名访问
4. **新浪财经 API**: 免费但可能不稳定，已添加 GBK 编码解码处理

---

## 📄 许可证

MIT License

---

**项目版本**: v1.0  
**最后更新**: 2026-05-18
