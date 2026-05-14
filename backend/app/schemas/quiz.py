from pydantic import BaseModel
from datetime import datetime


class GenerateQuizRequest(BaseModel):
    topic_id: int
    difficulty: str = "medium"
    question_count: int = 10
    question_type: str = "mcq"  # mcq | short_answer | math | coding


class QuizOut(BaseModel):
    id: int
    topic_id: int
    generated_by_id: int
    difficulty: str
    question_count: int
    questions: list[dict]
    created_at: datetime

    model_config = {"from_attributes": True}
