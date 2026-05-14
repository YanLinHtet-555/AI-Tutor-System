from pydantic import BaseModel
from datetime import datetime


class ChatSessionCreate(BaseModel):
    topic_id: int | None = None
    title: str = "New Chat"


class ChatSessionOut(BaseModel):
    id: int
    user_id: int
    topic_id: int | None
    title: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MessageOut(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatSessionWithMessages(ChatSessionOut):
    messages: list[MessageOut] = []
