@echo off
chcp 65001 >nul
echo ==========================================
echo   AI 股票分析面板 - Render.com 部署助手
echo ==========================================
echo.

echo [1/4] 检查项目结构...
if not exist "frontend\package.json" (
    echo 错误: 找不到前端 package.json
    exit /b 1
)
if not exist "backend\package.json" (
    echo 错误: 找不到后端 package.json
    exit /b 1
)
echo 项目结构检查通过
echo.

echo [2/4] 检查 render.yaml...
if not exist "render.yaml" (
    echo 错误: 找不到 render.yaml
    exit /b 1
)
echo render.yaml 存在
echo.

echo [3/4] 检查环境变量配置...
if not exist "backend\.env" (
    echo 警告: backend\.env 不存在，将使用 Render 环境变量
) else (
    echo backend\.env 存在
)
echo.

echo [4/4] 部署准备就绪！
echo.
echo ==========================================
echo 部署步骤:
echo ==========================================
echo.
echo 1. 确保代码已推送到 GitHub/GitLab
echo 2. 访问 https://dashboard.render.com
echo 3. 点击 "New +" -^> "Blueprint"
echo 4. 连接您的 Git 仓库
echo 5. Render 将自动读取 render.yaml 并创建服务
echo 6. 在 Render Dashboard 中设置环境变量:
echo.
echo    后端 (ai-stock-analysis-api):
echo    - DEEPSEEK_API_KEY=您的DeepSeek密钥
echo.
echo    前端 (ai-stock-analysis-frontend):
echo    - VITE_API_URL 已自动配置
echo.
echo ==========================================
echo 部署后访问地址:
echo ==========================================
echo 前端: https://ai-stock-analysis-frontend.onrender.com
echo 后端: https://ai-stock-analysis-api.onrender.com
echo.
echo 按任意键打开 Render Dashboard...
pause >nul
start https://dashboard.render.com
