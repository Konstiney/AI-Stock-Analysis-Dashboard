# Render.com 部署指南

## 概述

本文档指导您如何将 AI 股票分析面板部署到 Render.com。

## 部署架构

- **前端**: 静态站点 (Static Site) - React + Vite
- **后端**: Web Service (Node.js) - Express API

## 前置准备

1. 一个 [Render.com](https://render.com) 账号
2. 项目代码已推送到 GitHub/GitLab 仓库
3. DeepSeek API 密钥

## 部署步骤

### 方式一：使用 Blueprint (推荐)

1. 在 Render Dashboard 中点击 **New +**
2. 选择 **Blueprint**
3. 连接您的 Git 仓库
4. Render 会自动读取 `render.yaml` 配置并创建服务
5. 配置环境变量 (见下方)

### 方式二：手动创建服务

#### 1. 部署后端 API

1. 点击 **New +** → **Web Service**
2. 连接 Git 仓库
3. 配置如下：
   - **Name**: `ai-stock-analysis-api`
   - **Runtime**: `Node`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

4. 添加环境变量：
   ```
   NODE_ENV=production
   PORT=10000
   DEEPSEEK_API_KEY=您的API密钥
   DEEPSEEK_BASE_URL=https://api.deepseek.com
   CORS_ORIGIN=https://ai-stock-analysis-frontend.onrender.com
   ```

#### 2. 部署前端

1. 点击 **New +** → **Static Site**
2. 连接 Git 仓库
3. 配置如下：
   - **Name**: `ai-stock-analysis-frontend`
   - **Runtime**: `Static Site`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

4. 添加环境变量：
   ```
   VITE_API_URL=https://ai-stock-analysis-api.onrender.com/api
   ```

5. 添加重写规则 (Redirects/Rewrites)：
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite`

## 环境变量配置

### 后端必需变量

| 变量名 | 说明 | 来源 |
|--------|------|------|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥 | [DeepSeek 平台](https://platform.deepseek.com) |
| `DEEPSEEK_BASE_URL` | DeepSeek API 地址 | `https://api.deepseek.com` |
| `PORT` | 服务端口 | Render 自动设置 `10000` |
| `CORS_ORIGIN` | 允许的前端域名 | `https://ai-stock-analysis-frontend.onrender.com` |

### 后端可选变量（数据库）

| 变量名 | 说明 | 是否必需 |
|--------|------|----------|
| `SUPABASE_URL` | Supabase 数据库 URL | 仅历史记录功能 |
| `SUPABASE_ANON_KEY` | Supabase 匿名密钥 | 仅历史记录功能 |

**注意**: 数据库是可选的。如果不配置，应用仍可正常运行，只是历史记录功能不可用。要启用数据库：
1. 在 [Supabase](https://supabase.com) 创建项目
2. 执行 `database/schema.sql` 创建表
3. 获取 URL 和 Anon Key 填入环境变量
4. 详见 [DATABASE_SETUP.md](DATABASE_SETUP.md)

### 前端变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `VITE_API_URL` | 后端 API 地址 | `https://ai-stock-analysis-api.onrender.com/api` |

## 健康检查

后端服务配置了健康检查端点：
- **URL**: `https://ai-stock-analysis-api.onrender.com/api/health`
- **预期响应**: `{"status":"ok","timestamp":"..."}`

## 部署后验证

1. 访问前端地址：`https://ai-stock-analysis-frontend.onrender.com`
2. 输入股票代码 `000001` 测试查询
3. 点击 "AI 分析" 测试分析功能
4. 检查浏览器控制台是否有 CORS 错误

## 常见问题

### 1. CORS 错误

如果看到 CORS 错误，检查：
- 后端 `CORS_ORIGIN` 环境变量是否正确设置为前端域名
- 是否包含 `https://` 前缀

### 2. API 请求失败

检查：
- 前端 `VITE_API_URL` 是否正确
- 后端服务是否已成功部署并运行
- 健康检查端点是否返回 OK

### 3. 股票数据乱码

股票数据乱码问题已在后端修复，使用 `iconv-lite` 正确解码新浪财经的 GBK 编码数据。

### 4. 数据库连接失败

**现象**: 历史记录功能不可用，控制台显示 "Supabase not configured"

**解决**:
1. 确认已在 Supabase 创建项目
2. 确认已执行 `database/schema.sql` 创建表
3. 检查环境变量 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY` 是否正确设置
4. 检查 Supabase RLS 策略是否允许匿名访问
5. 详见 [DATABASE_SETUP.md](DATABASE_SETUP.md)

### 5. 构建失败

前端构建需要 Node.js >= 18，确保 Render 环境设置正确。

## 更新部署

推送代码到 Git 仓库后，Render 会自动重新部署。您也可以在 Render Dashboard 中手动触发部署。

## 自定义域名 (可选)

1. 在 Render Dashboard 中选择服务
2. 点击 **Settings** → **Custom Domains**
3. 按照提示添加您的域名并配置 DNS

## 监控与日志

- 在 Render Dashboard 中查看服务日志
- 使用 **Events** 标签查看部署历史
- 使用 **Metrics** 标签查看资源使用情况

## 成本说明

- **Free Plan**: 包含 750 小时/月的运行时间，足够单个服务运行
- **注意**: Free Plan 服务会在 15 分钟无活动后休眠，首次访问可能需要几秒唤醒

## 技术支持

如有问题，请检查：
1. Render 服务日志
2. 浏览器开发者工具 Network 面板
3. 后端健康检查端点
