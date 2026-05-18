@echo off
chcp 65001 >nul
echo ==========================================
echo   AI 股票分析面板 - 服务启动工具
echo ==========================================
echo.

:: 设置环境变量
set "PORT=3007"
set "SUPABASE_URL=https://yempdhiordqziuxstnwp.supabase.co"
set "SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllbXBkaGlvcmRxeml1eHN0bndwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjcwNTYsImV4cCI6MjA5NDY0MzA1Nn0.TUDVMUadDvtlhxi9WqWxKsVsFkt1O30rPsUWDPKTElY"
set "DEEPSEEK_API_KEY=sk-bc35911fb3624893becbe4399bfa8c29"
set "DEEPSEEK_BASE_URL=https://api.deepseek.com"
set "CORS_ORIGIN=http://localhost:5179"
set "NODE_ENV=development"

echo [1/4] 停止现有 Node 进程...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul
echo ✓ 已清理
echo.

echo [2/4] 启动后端服务 (端口 3007)...
cd /d "D:\AI股票分析面板\backend"
start "Backend Server" cmd /k "node src/index.js"
echo ✓ 后端启动中...
echo.

timeout /t 3 /nobreak >nul

echo [3/4] 启动前端服务 (端口 5179)...
cd /d "D:\AI股票分析面板\frontend"
start "Frontend Server" cmd /k "npm run dev"
echo ✓ 前端启动中...
echo.

timeout /t 5 /nobreak >nul

echo [4/4] 服务状态检查...
echo.
echo 后端地址: http://localhost:3007
echo 前端地址: http://localhost:5179
echo.
echo 请等待 5-10 秒让服务完全启动
echo 然后按任意键测试数据库连接...
pause >nul

echo.
echo ==========================================
echo 测试数据库连接...
echo ==========================================
curl -s http://localhost:3007/api/health
curl -s http://localhost:3007/api/history
echo.
pause
