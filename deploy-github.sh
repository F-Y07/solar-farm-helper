#!/usr/bin/env bash
# 一键初始化 Git 仓库并给出 GitHub Pages 推送命令
# 用法：bash deploy-github.sh <GitHub用户名> <仓库名>
# 运行后按输出提示在 GitHub 建仓库并 push，Actions 会自动部署 Pages
set -e
cd "$(dirname "$0")"

USER="${1:?请提供 GitHub 用户名，例如：bash deploy-github.sh 你的用户名 solar-farm-helper}"
REPO="${2:-solar-farm-helper}"

echo "==> 1/4 生产构建"
npm run build

echo "==> 2/4 初始化 Git 仓库"
if [ ! -d .git ]; then
  git init
  git config user.name "${GIT_AUTHOR:-$USER}"
  git config user.email "${GIT_EMAIL:-$USER@users.noreply.github.com}"
fi

echo "==> 3/4 提交代码"
git add .
git commit -m "deploy: 节气农事助手 Vue3 + Supabase" || echo "（无新变更，跳过提交）"
git branch -M main

echo "==> 4/4 推送到 GitHub"
echo ""
echo "请先在浏览器打开 https://github.com/new 新建仓库：$REPO（不要勾选 README/LICENSE）"
echo "然后执行下面两条命令："
echo ""
echo "  git remote add origin https://github.com/$USER/$REPO.git"
echo "  git push -u origin main"
echo ""
echo "推送后到仓库 Settings → Pages → Source 选 GitHub Actions，Actions 会自动发布。"
echo "访问地址：https://$USER.github.io/$REPO/"
