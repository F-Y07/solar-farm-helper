#!/usr/bin/env bash
# 节气农事助手 一键启动（macOS / Linux）
set -e
cd "$(dirname "$0")"

echo "================================================"
echo "  节气农事助手 · 顺时而作"
echo "  一键启动（首次运行需联网安装依赖）"
echo "================================================"
echo

if ! command -v node >/dev/null 2>&1; then
  echo "[错误] 未检测到 Node.js，请先安装 Node.js 18+：https://nodejs.org/"
  exit 1
fi

echo "Node.js 版本: $(node -v)"

if [ ! -d node_modules ]; then
  echo "首次运行，正在安装依赖..."
  npm install --no-audit --no-fund
else
  echo "依赖已存在，跳过安装。"
fi

echo
echo "正在启动本地服务..."
echo "请打开 http://localhost:5173"
echo "停止服务：按 Ctrl + C"
echo
echo "提示：未配置 Supabase 时自动使用本地存储，全部功能仍可演示。"
echo

# 尝试自动打开浏览器（macOS 用 open，Linux 用 xdg-open）
( sleep 5; (command -v open >/dev/null 2>&1 && open http://localhost:5173) || (command -v xdg-open >/dev/null 2>&1 && xdg-open http://localhost:5173) || true ) &

npm run dev
