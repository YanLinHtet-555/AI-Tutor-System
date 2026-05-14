from pydantic import BaseModel
from datetime import datetime


class LearningPathItemOut(BaseModel):
    order: int
    topic_id: int
    topic_name: str
    subject_id: int
    subject_name: str
    mastery_score: float
    reason: str


class LearningPathOut(BaseModel):
    generated_at: datetime
    items: list[LearningPathItemOut]
