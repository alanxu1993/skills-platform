#!/bin/bash

# Skills Platform - 重启脚本
# 用法: bash restart.sh

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
PORT=3002

echo "========================================"
echo "  Skills Platform 重启脚本"
echo "========================================"

# 1. 进入项目目录
cd "$APP_DIR" || { echo "❌ 项目目录不存在: $APP_DIR"; exit 1; }
echo "📂 项目目录: $APP_DIR"

# 2. 关闭旧进程
OLD_PID=$(lsof -ti:$PORT 2>/dev/null)
if [ -n "$OLD_PID" ]; then
  echo "🔴 端口 $PORT 被占用 (PID: $OLD_PID)，正在关闭..."
  kill -9 "$OLD_PID" 2>/dev/null
  sleep 2
fi

# 3. 拉取最新代码
if [ -d ".git" ]; then
  echo "🔄 拉取最新代码..."
  git pull 2>/dev/null || echo "   ⚠️ 拉取失败，跳过"
fi

# 4. 安装依赖
echo "📦 安装依赖..."
npm install 2>/dev/null || echo "   ⚠️ 安装依赖失败，跳过"

# 5. 构建
echo "🔨 构建项目..."
npm run build
if [ $? -ne 0 ]; then
  echo "❌ 构建失败，请检查错误"
  exit 1
fi

# 6. 后台启动
echo "🚀 启动生产服务器 (端口: $PORT)..."
nohup npm run start > .server.log 2>&1 &
echo "✅ 服务已启动: http://localhost:$PORT"
echo "📄 日志: $APP_DIR/.server.log"