from sqlalchemy.orm import Session
from app.models.quiz import Quiz
from app.models.subject import Topic
from app.models.learning_path import UserTopicMastery
from app.services import claude_service
from app.utils.exceptions import NotFoundError


def _detect_level(subject_name: str) -> str:
    if subject_name.startswith("Kid "):
        return "kid"
    if subject_name.startswith("High School "):
        return "high_school"
    university_subjects = {"Calculus", "Linear Algebra", "Economics", "Psychology"}
    if subject_name.startswith("University ") or subject_name in university_subjects:
        return "university"
    return "graduate"


async def generate_quiz(
    db: Session,
    topic_id: int,
    user_id: int,
    difficulty: str,
    question_count: int,
    question_type: str = "mcq",
) -> Quiz:
    topic = db.query(Topic).filter_by(id=topic_id).first()
    if not topic:
        raise NotFoundError("Topic not found")

    # Adaptive difficulty: override only when user chose "medium" (the default)
    mastery = db.query(UserTopicMastery).filter_by(user_id=user_id, topic_id=topic_id).first()
    if mastery and difficulty == "medium":
        if mastery.mastery_score < 30:
            difficulty = "easy"
        elif mastery.mastery_score > 75:
            difficulty = "hard"
        # Fast learners: many attempts + still improving → push harder
        elif mastery.attempt_count >= 3 and mastery.mastery_score > 60:
            difficulty = "hard"

    user_level = _detect_level(topic.subject.name)

    questions = await claude_service.generate_quiz_questions(
        topic_name=topic.name,
        subject_name=topic.subject.name,
        difficulty=difficulty,
        question_count=question_count,
        question_type=question_type,
        user_level=user_level,
    )

    quiz = Quiz(
        topic_id=topic_id,
        generated_by_id=user_id,
        difficulty=difficulty,
        question_count=len(questions),
        questions=questions,
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)
    return quiz


def get_quiz(db: Session, quiz_id: int) -> Quiz | None:
    return db.query(Quiz).filter_by(id=quiz_id).first()


def get_user_quizzes(db: Session, user_id: int, topic_id: int | None = None) -> list[Quiz]:
    query = db.query(Quiz).filter_by(generated_by_id=user_id)
    if topic_id:
        query = query.filter_by(topic_id=topic_id)
    return query.order_by(Quiz.created_at.desc()).all()
