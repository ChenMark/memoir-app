from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import chat
import uvicorn

app = FastAPI(
    title="忆往昔AI服务",
    description="AI对话服务 - Mock模式",
    version="0.1.0"
)

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 路由
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])

@app.get("/health")
async def health_check():
    return {"status": "ok", "mode": "mock"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
