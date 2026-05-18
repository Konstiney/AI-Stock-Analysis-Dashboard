# Render.com 部署检查清单

## 部署前准备

- [x] 代码修复完成（中文编码、400错误）
- [x] 数据库修复完成（表名、字段名匹配）
- [x] render.yaml 配置正确
- [x] 环境变量文件配置完成 (.env.example)
- [x] .gitignore 已添加（排除敏感信息）
- [x] DEPLOY.md 部署文档已创建
- [x] DATABASE_SETUP.md 数据库设置文档已创建

## 环境变量设置（Render Dashboard）

### 后端服务 (ai-stock-analysis-api)

#### 必需变量

| 变量名 | 值 | 状态 |
|--------|-----|------|
| DEEPSEEK_API_KEY | 从 DeepSeek 平台获取 | ⬜ 待设置 |
| DEEPSEEK_BASE_URL | https://api.deepseek.com | ✅ 已配置 |
| PORT | 10000 | ✅ Render自动设置 |
| CORS_ORIGIN | https://ai-stock-analysis-frontend.onrender.com | ✅ 已配置 |
| NODE_ENV | production | ✅ 已配置 |

#### 可选变量（历史记录功能）

| 变量名 | 值 | 状态 |
|--------|-----|------|
| SUPABASE_URL | 从 Supabase 获取 | ⬜ 可选 |
| SUPABASE_ANON_KEY | 从 Supabase 获取 | ⬜ 可选 |

**注意**: 不配置数据库也可运行，历史记录功能将不可用。

### 前端服务 (ai-stock-analysis-frontend)

| 变量名 | 值 | 状态 |
|--------|-----|------|
| VITE_API_URL | https://ai-stock-analysis-api.onrender.com/api | ✅ 已配置 |

## 部署步骤

1. **推送代码到 Git 仓库**
   ```bash
   git add .
   git commit -m "Prepare for Render deployment"
   git push origin main
   ```

2. **登录 Render Dashboard**
   - 访问 https://dashboard.render.com
   - 点击 "New +" → "Blueprint"
   - 连接 Git 仓库

3. **配置环境变量**
   - 在后端服务设置中添加 `DEEPSEEK_API_KEY`
   - 确认其他变量已自动配置

4. **等待部署完成**
   - 后端部署约 2-3 分钟
   - 前端构建约 1-2 分钟

5. **验证部署**
   - 访问 https://ai-stock-analysis-frontend.onrender.com
   - 测试股票查询 (000001)
   - 测试 AI 分析功能

## 部署后检查

- [ ] 前端页面正常加载
- [ ] 股票查询返回正确数据（中文无乱码）
- [ ] AI 分析无 400 错误
- [ ] CORS 无跨域错误
- [ ] 响应式布局正常

## 故障排除

| 问题 | 解决方案 |
|------|----------|
| CORS 错误 | 检查 CORS_ORIGIN 是否包含 https:// |
| API 404 | 检查 VITE_API_URL 末尾是否有 /api |
| 构建失败 | 检查 Node.js 版本 >= 18 |
| 股票乱码 | 确认后端使用 iconv-lite 解码 |
| 数据库连接失败 | 检查 SUPABASE_URL 和 SUPABASE_ANON_KEY |
| 历史记录保存失败 | 确认 Supabase 表已创建，RLS 策略已设置 |

## 访问地址

部署完成后应用将位于：

- **前端**: https://ai-stock-analysis-frontend.onrender.com
- **后端 API**: https://ai-stock-analysis-api.onrender.com
- **健康检查**: https://ai-stock-analysis-api.onrender.com/api/health

---

**部署准备完成！请按上述步骤在 Render Dashboard 中完成部署。**
