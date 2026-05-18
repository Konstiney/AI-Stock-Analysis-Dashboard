# AI 股票分析面板 - 详细产品需求文档

## 1. 项目概述

### 1.1 项目背景
构建一个全栈AI股票分析应用，用户可以输入股票代码获取实时行情数据，并通过LLM进行智能分析，获得专业的投资建议。

### 1.2 目标用户
- 个人投资者
- 股票学习者
- 需要快速获取股票分析的用户

### 1.3 核心目标
- 提供快速、准确的股票数据分析
- 利用AI给出清晰的投资建议
- 历史数据可追溯

---

## 2. Brainstorm 讨论记录

### 2.1 功能扩展讨论

| 讨论点 | 决定 | 原因 |
|--------|------|------|
| 是否支持多股票市场？ | 优先支持A股，预留美股接口 | 免费API限制，A股用户基数大 |
| 历史查询记录功能？ | 必须实现 | 方便用户追踪分析历史 |
| 分析结果缓存？ | 实现，缓存30分钟 | 减少API调用成本，提升性能 |
| 用户认证系统？ | 基础版不实现，预留扩展 | 48小时时间限制，优先核心功能 |
| 数据可视化？ | 实现基础K线/趋势图 | 提升用户体验，更直观 |
| 多语言支持？ | 仅中文 | 目标用户明确 |

### 2.2 技术选型讨论

| 层面 | 选择 | 备选方案 | 选择原因 |
|------|------|----------|----------|
| 前端框架 | React + TypeScript | Vue | 组件生态丰富，AI工具支持好 |
| UI组件库 | Ant Design | Tailwind UI | 快速开发，内置数据分析组件 |
| 后端框架 | Node.js + Express | Python FastAPI | 团队熟悉度高，部署简单 |
| 数据库 | Supabase (PostgreSQL) | MongoDB | 题目要求，实时订阅功能 |
| AI模型 | Claude API | OpenAI GPT | JSON格式化能力强 |
| 股票API | 新浪财经API | Alpha Vantage | 免费，A股数据全 |
| 部署 | Render.com | Vercel | 题目要求，支持全栈部署 |

### 2.3 风险与应对

| 风险点 | 影响 | 应对措施 |
|--------|------|----------|
| 免费股票API限制 | 高 | 实现缓存机制，预留多个API源切换 |
| LLM返回非标准JSON | 高 | 严格Prompt工程 + 容错解析逻辑 |
| CORS跨域问题 | 中 | 后端配置CORS中间件 |
| Supabase连接失败 | 中 | 本地备用存储方案（开发阶段） |

---

## 3. 功能需求详细说明

### 3.1 核心功能模块

#### 3.1.1 股票数据获取模块
- **功能描述**: 根据用户输入的股票代码获取实时行情
- **输入**: 股票代码（如：000001、AAPL）
- **输出**: 股票名称、当前价格、涨跌幅、成交量、市值等
- **API源**: 新浪财经API（免费，无需Key）
- **错误处理**: 代码不存在、网络超时、API限制

#### 3.1.2 AI分析模块
- **功能描述**: 调用LLM分析股票数据
- **触发方式**: 用户点击"AI分析"按钮
- **LLM要求**:
  - 必须返回严格JSON格式
  - 包含字段：summary（分析总结）、sentiment（情绪：Bullish/Neutral/Bearish）、risk_level（风险等级：Low/Medium/High）
  - 中文回复
- **Prompt设计**:
```
你是一位专业的股票分析师。请基于以下股票数据进行分析：

股票代码：{code}
股票名称：{name}
当前价格：{price}
涨跌幅：{change}%
成交量：{volume}
市盈率：{pe}

请严格按照以下JSON格式返回分析结果，不要包含任何其他文字：
{
  "summary": "对该股票的详细分析总结，包括技术面和基本面评价",
  "sentiment": "Bullish/Neutral/Bearish 之一",
  "risk_level": "Low/Medium/High 之一",
  "reasoning": "给出判断的详细理由"
}
```

#### 3.1.3 数据存储模块
- **功能描述**: 将分析结果持久化存储
- **存储位置**: Supabase (PostgreSQL)
- **存储内容**:
  - 查询时间
  - 股票代码
  - 股票数据快照
  - AI分析结果
- **查询功能**: 展示最近10条分析历史

#### 3.1.4 历史记录模块
- **功能描述**: 展示用户的查询历史
- **展示内容**:
  - 股票代码和名称
  - 查询时间
  - 当时的AI情绪判断
  - 点击查看详情

### 3.2 用户界面需求

#### 3.2.1 页面布局
```
+------------------+------------------+
|                  |                  |
|   股票查询区     |    分析结果区    |
|   + 数据展示     |    + AI建议      |
|                  |    + 风险等级    |
+------------------+------------------+
|                                     |
|          历史记录区                 |
|                                     |
+-------------------------------------+
```

#### 3.2.2 组件清单
1. **搜索栏组件**
   - 股票代码输入框（带格式校验）
   - 查询按钮
   - 加载状态

2. **股票数据卡片**
   - 股票名称和代码
   - 当前价格（红绿涨跌标识）
   - 涨跌幅百分比
   - 成交量、市值等关键指标

3. **AI分析结果卡片**
   - 分析总结文本
   - 情绪标签（看涨/看跌/中性）带颜色标识
   - 风险等级标签（低/中/高）
   - 分析理由展开

4. **历史记录列表**
   - 时间线形式展示
   - 支持点击查看详情
   - 分页或滚动加载

### 3.3 交互流程

```
用户输入股票代码 → 点击查询 → 调用股票API获取数据
                                      ↓
                         展示股票数据卡片 ← 失败显示错误提示
                                      ↓
用户点击AI分析按钮 → 调用LLM API → 解析JSON响应
                                      ↓
                         展示AI分析结果 ← 失败显示重试按钮
                                      ↓
                         存储到Supabase
                                      ↓
                         更新历史记录列表
```

---

## 4. 技术架构

### 4.1 系统架构图

```
+----------------+     +----------------+     +------------------+
|     前端       |     |     后端       |     |     外部服务     |
|  (React SPA)   |<--->|  (Express.js)  |<--->|   新浪财经API    |
|                |     |                |     |   Claude API     |
|  - 搜索界面    |     |  - 股票API代理 |     |   Supabase       |
|  - 数据展示    |     |  - AI分析接口  |     |                  |
|  - 历史记录    |     |  - 数据存储    |     |                  |
+----------------+     +----------------+     +------------------+
```

### 4.2 技术栈详细说明

| 层级 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 前端 | React | ^18.0 | UI框架 |
| 前端 | TypeScript | ^5.0 | 类型安全 |
| 前端 | Ant Design | ^5.0 | UI组件库 |
| 前端 | Recharts | ^2.0 | 数据可视化 |
| 前端 | Axios | ^1.6 | HTTP请求 |
| 后端 | Node.js | ^20.0 | 运行环境 |
| 后端 | Express | ^4.18 | Web框架 |
| 后端 | @anthropic-ai/sdk | ^0.24 | Claude API |
| 后端 | @supabase/supabase-js | ^2.0 | 数据库 |
| 后端 | cors | ^2.8 | 跨域处理 |
| 后端 | dotenv | ^16.0 | 环境变量 |

---

## 5. 数据库设计

### 5.1 表结构

#### stock_analysis 表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | uuid | 主键 | PRIMARY KEY, DEFAULT gen_random_uuid() |
| created_at | timestamptz | 创建时间 | DEFAULT now() |
| stock_code | varchar(20) | 股票代码 | NOT NULL, INDEX |
| stock_name | varchar(100) | 股票名称 | NOT NULL |
| current_price | decimal(10,2) | 当前价格 | NOT NULL |
| change_percent | decimal(5,2) | 涨跌幅 | |
| volume | bigint | 成交量 | |
| market_cap | bigint | 市值 | |
| pe_ratio | decimal(8,2) | 市盈率 | |
| ai_summary | text | AI分析总结 | |
| ai_sentiment | varchar(20) | AI情绪判断 | CHECK IN ('Bullish', 'Neutral', 'Bearish') |
| ai_risk_level | varchar(20) | AI风险等级 | CHECK IN ('Low', 'Medium', 'High') |
| ai_reasoning | text | AI分析理由 | |

### 5.2 SQL建表语句

```sql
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

CREATE INDEX idx_stock_code ON stock_analysis(stock_code);
CREATE INDEX idx_created_at ON stock_analysis(created_at DESC);
```

---

## 6. API接口设计

### 6.1 后端API端点

| 方法 | 端点 | 描述 | 参数 | 响应 |
|------|------|------|------|------|
| GET | /api/stock/:code | 获取股票数据 | code: 股票代码 | 股票数据JSON |
| POST | /api/analyze | AI分析股票 | {code, stockData} | 分析结果JSON |
| GET | /api/history | 获取历史记录 | limit: 数量 | 历史记录数组 |
| POST | /api/history | 保存分析记录 | 分析数据 | 保存结果 |

### 6.2 接口详细说明

#### GET /api/stock/:code
**请求示例**:
```
GET /api/stock/000001
```

**成功响应**:
```json
{
  "success": true,
  "data": {
    "code": "000001",
    "name": "平安银行",
    "price": 10.25,
    "change": 2.5,
    "volume": 125000000,
    "marketCap": 198500000000,
    "pe": 5.8
  }
}
```

#### POST /api/analyze
**请求体**:
```json
{
  "code": "000001",
  "stockData": {
    "name": "平安银行",
    "price": 10.25,
    "change": 2.5
  }
}
```

**成功响应**:
```json
{
  "success": true,
  "data": {
    "summary": "该股票当前表现稳健...",
    "sentiment": "Bullish",
    "risk_level": "Medium",
    "reasoning": "基于当前技术面和基本面分析..."
  }
}
```

---

## 7. UI/UX设计规范

### 7.1 配色方案

| 用途 | 颜色值 | 说明 |
|------|--------|------|
| 主色调 | #1890ff | Ant Design 蓝色 |
| 上涨色 | #f5222d | 中国红（A股上涨） |
| 下跌色 | #52c41a | 绿色（A股下跌） |
| 看涨标签 | #cf1322 | 红色背景 |
| 看跌标签 | #389e0d | 绿色背景 |
| 中性标签 | #8c8c8c | 灰色背景 |
| 高风险 | #ff4d4f | 红色警示 |
| 中风险 | #faad14 | 黄色警示 |
| 低风险 | #52c41a | 绿色安全 |

### 7.2 响应式断点

| 设备 | 宽度 | 布局调整 |
|------|------|----------|
| 桌面 | >= 1200px | 双栏布局 |
| 平板 | 768px - 1199px | 双栏缩小 |
| 手机 | < 768px | 单栏堆叠 |

---

## 8. 部署方案

### 8.1 Render.com部署配置

**后端服务 (Web Service)**:
- 类型: Web Service
- 构建命令: `npm install && npm run build`
- 启动命令: `npm start`
- 环境变量: 配置Supabase和Claude API Key

**数据库**: Supabase (云端托管)

### 8.2 环境变量清单

```
# 后端 .env
ANTHROPIC_API_KEY=sk-ant-xxx
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJxxx
PORT=10000

# 前端 .env
REACT_APP_API_URL=https://your-app.onrender.com
```

---

## 9. 开发时间表

### 第一阶段：基础搭建 (8小时)
- [x] 项目初始化（前后端）
- [x] 搭建基础架构
- [x] Supabase数据库配置
- [x] 股票API接入测试

### 第二阶段：核心功能 (16小时)
- [ ] 股票查询功能
- [ ] AI分析接口
- [ ] 数据存储逻辑
- [ ] 前端UI实现
- [ ] 历史记录功能

### 第三阶段：优化完善 (12小时)
- [ ] 错误处理
- [ ] 加载状态
- [ ] 响应式适配
- [ ] 代码优化

### 第四阶段：部署文档 (12小时)
- [ ] Render部署
- [ ] README编写
- [ ] Prompt截图整理
- [ ] Debug记录编写

---

## 10. 交付清单

### 10.1 代码交付
- [ ] GitHub仓库URL
- [ ] 完整源代码
- [ ] package.json依赖配置

### 10.2 线上交付
- [ ] Render部署URL（应用访问）
- [ ] 文档URL（README或独立页面）

### 10.3 文档内容
- [ ] 在线访问URL
- [ ] Prompt截图/代码
- [ ] Debug记录（至少一个Bug解决案例）
- [ ] 技术栈说明

---

## 11. 附录

### 11.1 参考资源
- 新浪财经API文档
- Anthropic Claude API文档
- Supabase JavaScript客户端文档
- Render部署文档

### 11.2 限制与约束
- 免费API调用频率限制
- 48小时开发时限
- Supabase免费额度限制
- Claude API调用成本控制

---

**文档版本**: v1.0  
**创建日期**: 2026-05-18  
**最后更新**: 2026-05-18
