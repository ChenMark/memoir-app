#!/bin/bash
# AI服务启动脚本

echo "启动忆往昔AI服务（Mock模式）..."
cd "$(dirname "$0")"

# 检查Python环境
if ! command -v python &> /dev/null; then
    echo "错误：未找到Python，请安装Python 3.10+"
    exit 1
fi

# 安装依赖（如果未安装）
if [ ! -d "venv" ]; then
    echo "创建虚拟环境..."
    python -m venv venv
    echo "安装依赖..."
    source venv/Scripts/activate 2>/dev/null || source venv/bin/activate 2>/dev/null
    pip install -r requirements.txt
fi

# 启动服务
echo "启动AI服务 on http://localhost:8000..."
source venv/Scripts/activate 2>/dev/null || source venv/bin/activate 2>/dev/null
python main.py
