@echo off
chcp 65001 >nul
echo ==========================================
echo   AI 股票分析面板 - 后端服务重启工具
echo ==========================================
echo.

echo [1/3] 停止现有服务...
taskkill /F /IM node.exe 2>nul
echo.

echo [2/3] 等待端口释放...
timeout /t 2 /nobreak >nul
echo.

echo [3/3] 启动后端服务...
cd /d "D:\AI股票分析面板\backend"
set PORT=3007
set SUPABASE_URL=https://yempdhiordqziuxstnwp.supabase.co
set SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllbXBkaGlvcmRxeml1eHN0bndwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjcwNTYsImV4cCI6MjA5NDY0MzA1Nn0.TUDVMUadDvtlhxi9WqWxKsVsFkt1O30rPsUWDPKTElY
set DEEPSEEK_API_KEY=sk-bc35911fb3624893becbe4399bfa8c29
set DEEPSEEK_BASE_URL=https://api.deepseek.com
set CORS_ORIGIN=http://localhost:5179

node src/index.js
