#!/bin/bash
set -e

PROJECT_DIR=$(cd "$(dirname "$0")" && pwd)
cd "$PROJECT_DIR"

echo "=== 1. 构建前端 ==="
cd restaurant-rating-system
npm install
npm run build
echo "前端构建完成，产物在 restaurant-rating-system/dist/"

echo "=== 2. 启动 Docker 服务 ==="
cd "$PROJECT_DIR"
docker compose -f docker-compose.yml up -d --build
echo "Docker 服务启动完成"

echo ""
echo "=== 部署完成 ==="
echo "访问地址: http://<服务器IP>"
echo ""
echo "常用命令:"
echo "  查看日志:   docker compose logs -f"
echo "  查看状态:   docker compose ps"
echo "  停止服务:   docker compose down"
echo "  重启服务:   docker compose restart"