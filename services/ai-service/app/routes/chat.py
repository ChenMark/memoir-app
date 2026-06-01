from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    user_id: Optional[str] = None
    memoir_id: Optional[str] = None

class ChatResponse(BaseModel):
    message: Message
    suggestions: Optional[List[str]] = None

@router.post("/send", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    """发送消息并获取AI回复（Mock模式）"""
    
    # Mock AI回复
    user_message = request.messages[-1].content if request.messages else ""
    
    # 简单的Mock逻辑：根据用户输入生成回复
    if "童年" in user_message:
        mock_reply = "我能理解你想回忆童年的想法。让我们一起探索那些珍贵的记忆吧。你还记得小时候最喜欢玩的 game 吗？"
        suggestions = ["记得，是捉迷藏", "记得，是跳皮筋", "不太记得了"]
    elif "大学" in user_message:
        mock_reply = "大学时光是很特别的经历。你的大学生活是怎样的？有没有特别难忘的课程或朋友？"
        suggestions = ["课程很紧张", "遇到了好朋友", "参加了很多社团"]
    else:
        mock_reply = f"我听到了你的分享："{user_message}"。能再多说一些吗？我对你的经历很感兴趣。"
        suggestions = ["好的，让我想想", "这个话题有点难", "我们聊点别的"]
    
    return ChatResponse(
        message=Message(role="assistant", content=mock_reply),
        suggestions=suggestions
    )

@router.get("/history/{user_id}")
async def get_chat_history(user_id: str, memoir_id: Optional[str] = None):
    """获取聊天历史（Mock）"""
    return {
        "user_id": user_id,
        "memoir_id": memoir_id,
        "messages": [
            {"role": "assistant", "content": "你好！我是你的回忆录助手。让我们一起记录你的人生故事吧。"},
            {"role": "user", "content": "我想聊聊我的童年。"},
            {"role": "assistant", "content": "太好了！童年是人生中最纯真的时光。你还记得你小时候的家是什么样子吗？"}
        ]
    }
