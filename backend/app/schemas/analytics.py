from pydantic import BaseModel


class SubjectStat(BaseModel):
    subject_id: int
    subject_name: str
    avg_score: float
    attempt_count: int


class TopicStat(BaseModel):
    topic_id: int
    topic_name: str
    subject_name: str
    mastery_score: float
    attempt_count: int


class ScorePoint(BaseModel):
    date: str
    avg_score: float


class PerformanceSummary(BaseModel):
    overall_avg_score: float
    total_attempts: int
    current_streak_days: int
    by_subject: list[SubjectStat]
    by_topic: list[TopicStat]
    score_over_time: list[ScorePoint]
