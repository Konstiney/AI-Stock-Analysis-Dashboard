# AI 股票分析面板

> 智能 AI 驱动的股票数据分析工具 | 玻璃拟态设计风格

## 🌐 在线访问

- **应用地址**: https://ai-stock-analysis-frontend.onrender.com
- **API 地址**: https://ai-stock-analysis-api.onrender.com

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

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + TypeScript + Vite |
| 后端 | Node.js + Express |
| AI | DeepSeek API |
| 数据库 | Supabase (PostgreSQL) |
| 部署 | Render.com |

---

## 🤖 AI Prompt 设计

### 强制 JSON 输出的 Prompt

```javascript
const prompt = `你是一位专业的股票分析师。请基于以下股票数据进行分析：

股票代码：${code}
股票名称：${name}
当前价格：${price} 元
涨跌幅：${changePercent}%
成交量：${volume}

请严格按照以下JSON格式返回分析结果，不要包含任何其他文字，只返回JSON：
{
  "summary": "对该股票的详细分析总结，100-150字",
  "sentiment": "Bullish/Neutral/Bearish 之一",
  "risk_level": "Low/Medium/High 之一",
  "reasoning": "给出判断的详细理由，100-150字"
}`;
```

### JSON 解析容错处理

```javascript
// 处理 Claude 可能的格式问题（Markdown 包裹、多余字符等）
const jsonMatch = responseText.match(/\{[\s\S]*\}/);
if (jsonMatch) {
  analysisResult = JSON.parse(jsonMatch[0]);
}

// 验证必填字段
const requiredFields = ['summary', 'sentiment', 'risk_level', 'reasoning'];
for (const field of requiredFields) {
  if (!analysisResult[field]) {
    throw new Error(`Missing required field: ${field}`);
  }
}

// 验证枚举值，无效时设置默认值
const validSentiments = ['Bullish', 'Neutral', 'Bearish'];
const validRiskLevels = ['Low', 'Medium', 'High'];

if (!validSentiments.includes(analysisResult.sentiment)) {
  analysisResult.sentiment = 'Neutral';
}
```

---

## 🐛 Debug 记录

### 问题 1: CORS 跨域错误

**现象**: 前端调用后端 API 时浏览器报错：`Access-Control-Allow-Origin`

**解决**:
```javascript
const cors = require('cors');
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 问题 2: 新浪财经 API 返回乱码

**现象**: 股票名称显示为乱码

**原因**: 新浪 API 返回 GBK 编码，需要转码

**解决**:
```javascript
const iconv = require('iconv-lite');
const response = await axios.get(url, { responseType: 'arraybuffer' });
const data = iconv.decode(response.data, 'GBK');
```

### 问题 3: AI 偶尔返回非标准 JSON

**现象**: JSON.parse 报错

**解决**: 使用正则提取 JSON 部分 + 设置 fallback 默认值

---

## 🚀 本地开发

### 1. 克隆项目

```bash
git clone https://github.com/yourusername/ai-stock-analysis.git
cd ai-stock-analysis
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

```bash
cp .env.example .env
# 编辑 .env 填入你的 API Key
```

### 4. 启动服务

```bash
# 后端 (端口 3000)
cd backend
npm run dev

# 前端 (端口 5173)
cd frontend
npm run dev
```

---

## 📁 项目结构

```
├── backend/           # Express 后端
│   ├── server.js      # 主服务入口
│   └── package.json
├── frontend/          # React 前端
│   ├── src/
│   │   ├── components/  # UI 组件
│   │   ├── services/    # API 服务
│   │   ├── styles/      # 玻璃拟态样式
│   │   └── App.tsx      # 主应用
│   └── package.json
├── database/          # 数据库脚本
│   ├── schema.sql     # 建表 SQL
│   └── setup-guide.md
├── prd/               # 需求文档
├── design/            # 设计文档
└── render.yaml        # Render 部署配置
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

---

## 📝 API 接口

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/stock/:code | 获取股票数据 |
| POST | /api/analyze | AI 分析股票 |
| GET | /api/history | 获取历史记录 |
| POST | /api/history | 保存分析记录 |

---

## 📄 许可证

MIT License
