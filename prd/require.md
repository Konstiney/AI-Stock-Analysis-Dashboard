# 面试题：AI 股票分析面板（精简版）

## 任务
使用 AI 工具（Cursor/Claude Code）构建一个全栈应用，调用 LLM 分析股票数据。

## 核心功能
1.  **数据**：用户输入股票代码，调用免费 API 获取行情数据。
2.  **AI 分析**：点击按钮，调用 LLM API 分析数据。必须让 LLM 返回严格 JSON 格式（包含：summary（总结）、sentiment（情绪: Bullish/Neutral/Bearish）、risk_level（风险））。
3.  **存储**：将数据存入 Supabase。

## 技术红线
- 前端：不限
- 后端：不限
- 部署：Render.com
- 代码：GitHub 提交

## 交付（必须包含在 README 中）
1.  在线访问 URL。
2.  Prompt 截图/代码：展示你是如何写 Prompt 强制 LLM 只吐 JSON 不乱说话的。
3.  Debug 记录：写一条你用 AI 工具解决 Bug（如 CORS、部署失败、JSON 解析报错）的例子。

## 时限
48 小时

附加要求
以url提交，请将面试题中要求的 Prompt 截图/代码、Debug 记录 以及项目的完整技术栈说明，全部规范地写在另一个链接中。也就是提交两个url给我。