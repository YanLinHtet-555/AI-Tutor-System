from pydantic import BaseModel
from datetime import datetime


class SubjectCreate(BaseModel):
    name: str
    description: str | None = None


class SubjectOut(BaseModel):
    id: int
    name: str
    description: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class TopicCreate(BaseModel):
    subject_id: int
    name: str
    description: str | None = None
    order_index: int = 0
    parent_topic_id: int | None = None


class TopicOut(BaseModel):
    id: int
    subject_id: int
    name: str
    description: str | None
    order_index: int
    parent_topic_id: int | None

    model_config = {"from_attributes": True}


class SubjectWithTopics(SubjectOut):
    topics: list[TopicOut] = []
