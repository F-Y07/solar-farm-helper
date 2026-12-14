#!/usr/bin/env bash
# 一键构建并部署到 Surge（免费前端托管）
# 用法：bash deploy-surge.sh [自定义域名，默认 solar-farm-helper.surge.sh]
# 首次运行会提示注册/登录 Surge（邮箱 + 密码），按提示完成即可
set -e
cd "$(dirname "$0")"

DOMAIN="${1:-solar-farm-helper.surge.sh}"

echo "==> 1/3 安装 surge（如未安装）"
if ! command -v surge >/dev/null 2>&1; then
  npm install -g surge
fi

echo "==> 2/3 生产构建（相对路径资源，Surge 根路径可直接用）"
npm run build

echo "==> 3/3 发布到 Surge"
cd dist
surge --project ./ --domain "$DOMAIN"

echo "完成：https://$DOMAIN"
