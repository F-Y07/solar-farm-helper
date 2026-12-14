@echo off
chcp 65001 >nul
title 节气农事助手 - 一键启动
cd /d "%~dp0"

echo.
echo  ================================================
echo    节气农事助手 · 顺时而作
echo    一键启动（首次运行需联网安装依赖）
echo  ================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  [错误] 未检测到 Node.js。
  echo  请先安装 Node.js 18 或更高版本：https://nodejs.org/
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  Node.js 版本: %NODE_VER%

if not exist "node_modules" (
  echo.
  echo  首次运行，正在安装依赖（约 1-2 分钟）...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo  [错误] 依赖安装失败，请检查网络后重新双击本文件。
    pause
    exit /b 1
  )
) else (
  echo  依赖已存在，跳过安装。
)

echo.
echo  正在启动本地服务...
echo  浏览器会自动打开 http://localhost:5173
echo  停止服务：在本窗口按 Ctrl + C
echo.
echo  提示：未配置 Supabase 时自动使用本地存储，全部功能仍可演示。
echo.

start "" /b cmd /c "timeout /t 6 >nul & explorer http://localhost:5173"
call npm run dev
pause
