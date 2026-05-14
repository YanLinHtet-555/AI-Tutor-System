from pydantic import BaseModel
from datetime import datetime


class AnswerIn(BaseModel):
    question_index: int
    selected_option: int = -1  # -1 for open-ended question types
    text_answer: str | None = None  # for short_answer, math, coding


class AttemptIn(BaseModel):
    quiz_id: int
    answers: list[AnswerIn]
    time_taken_seconds: int


class AnswerOut(BaseModel):
    question_index: int
    selected_option: int
    is_correct: bool

    model_config = {"from_attributes": True}


class AttemptOut(BaseModel):
    id: int
    quiz_id: int
    user_id: int
    score: float
    time_taken_seconds: int
    submitted_at: datetime
    answers: list[AnswerOut] = []

    model_config = {"from_attributes": True}
