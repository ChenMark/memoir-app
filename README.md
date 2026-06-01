# 忆往昔 - AI回忆录助手

## 项目简介
AI驱动的回忆录写作助手，通过对话引导用户记录人生故事。

## 核心功能
- 🤖 AI对话引导式回忆录录入
- 📝 草稿管理与版本控制
- 📷 照片上传与存储
- ☁️ OSS备份
- 🔐 AES-GCM端到端加密

## 技术架构

### Monorepo结构
```
memoir-app/
├── apps/
│   ├── web/          # 前端 (React + TypeScript + Vite)
│   └── server/       # 后端API (Node.js + Express + TypeScript)
├── services/
│   └── ai-service/   # AI服务 (Python + FastAPI)
├── packages/
│   └── shared/       # 共享类型与工具
└── package.json      # Monorepo根配置
```

### 技术栈
- **前端**: React 18 + TypeScript + Vite + TailwindCSS
- **后端**: Node.js + Express + TypeScript + Prisma
- **AI服务**: Python + FastAPI + LangChain
- **数据库**: PostgreSQL
- **对象存储**: 阿里云OSS / AWS S3
- **认证**: JWT + bcrypt
- **加密**: AES-256-GCM

## 开发指南

### 环境要求
- Node.js >= 18
- Python >= 3.10
- PostgreSQL >= 14
- npm >= 9

### 安装依赖
```bash
# 安装所有依赖
npm install

# 或分别安装
cd apps/web && npm install
cd apps/server && npm install
cd services/ai-service && pip install -r requirements.txt
```

### 开发模式
```bash
# 同时启动所有服务
npm run dev

# 或分别启动
npm run dev:web      # 前端 (http://localhost:5173)
npm run dev:server   # 后端API (http://localhost:3000)
npm run dev:ai       # AI服务 (http://localhost:8000)
```

### 构建
```bash
npm run build
```

### 测试
```bash
npm run test
```

## 项目状态
🚧 **开发中** - 项目初始化阶段

## License
MIT
