from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.quiz_attempt import QuizAttempt
from app.models.quiz import Quiz
from app.models.subject import Topic, Subject
from app.models.learning_path import UserTopicMastery


def get_performance_summary(db: Session, user_id: int) -> dict:
    attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.user_id == user_id, QuizAttempt.score.isnot(None))
        .all()
    )
    total = len(attempts)
    overall_avg = round(sum(a.score for a in attempts) / total, 2) if attempts else 0.0

    return {
        "overall_avg_score": overall_avg,
        "total_attempts": total,
        "current_streak_days": _streak(attempts),
        "by_subject": _by_subject(db, user_id),
        "by_topic": _by_topic(db, user_id),
        "score_over_time": _over_time(attempts),
    }


def _streak(attempts: list) -> int:
    if not attempts:
        return 0
    dates = sorted({a.submitted_at.date() for a in attempts}, reverse=True)
    today = datetime.utcnow().date()
    streak, expected = 0, today
    for d in dates:
        if d == expected:
            streak += 1
            expected -= timedelta(days=1)
        else:
            break
    return streak


def _by_subject(db: Session, user_id: int) -> list[dict]:
    rows = (
        db.query(
            Subject.id,
            Subject.name,
            func.avg(QuizAttempt.score).label("avg_score"),
            func.count(QuizAttempt.id).label("cnt"),
        )
        .join(Quiz, Quiz.id == QuizAttempt.quiz_id)
        .join(Topic, Topic.id == Quiz.topic_id)
        .join(Subject, Subject.id == Topic.subject_id)
        .filter(QuizAttempt.user_id == user_id, QuizAttempt.score.isnot(None))
        .group_by(Subject.id, Subject.name)
        .all()
    )
    return [
        {"subject_id": r.id, "subject_name": r.name, "avg_score": round(r.avg_score, 2), "attempt_count": r.cnt}
        for r in rows
    ]


def _by_topic(db: Session, user_id: int) -> list[dict]:
    rows = (
        db.query(UserTopicMastery, Topic.name, Subject.name.label("subj"))
        .join(Topic, Topic.id == UserTopicMastery.topic_id)
        .join(Subject, Subject.id == Topic.subject_id)
        .filter(UserTopicMastery.user_id == user_id)
        .order_by(UserTopicMastery.mastery_score.asc())
        .all()
    )
    return [
        {
            "topic_id": r.UserTopicMastery.topic_id,
            "topic_name": r.name,
            "subject_name": r.subj,
            "mastery_score": round(r.UserTopicMastery.mastery_score, 2),
            "attempt_count": r.UserTopicMastery.attempt_count,
        }
        for r in rows
    ]


def _over_time(attempts: list) -> list[dict]:
    by_date: dict[str, list[float]] = {}
    for a in attempts:
        d = a.submitted_at.date().isoformat()
        by_date.setdefault(d, []).append(a.score)
    return [
        {"date": d, "avg_score": round(sum(v) / len(v), 2)}
        for d, v in sorted(by_date.items())
    ]
