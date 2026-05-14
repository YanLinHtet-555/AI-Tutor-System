import re
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.quiz import Quiz
from app.models.quiz_attempt import QuizAttempt, QuizAnswer
from app.models.learning_path import UserTopicMastery
from app.utils.exceptions import NotFoundError

EMA_ALPHA = 0.3


def _detect_type(question: dict) -> str:
    if "options" in question:
        return "mcq"
    if "steps" in question:
        return "math"
    if "starter_code" in question:
        return "coding"
    if "model_answer" in question:
        return "short_answer"
    return "mcq"


def _match_math(user: str, correct: str) -> bool:
    """Numerically compare math answers, stripping variable names and whitespace."""
    def normalize(s: str) -> str:
        s = s.lower().strip()
        # Remove "x =" prefix style answers
        s = re.sub(r'^[a-z]\s*=\s*', '', s)
        s = s.strip()
        return s

    u, c = normalize(user), normalize(correct)
    if not u:
        return False
    if u == c:
        return True
    try:
        return abs(float(u) - float(c)) < 0.001
    except (ValueError, TypeError):
        # Try stripping any trailing units or labels
        u2 = re.sub(r'[^0-9.\-]', '', u)
        c2 = re.sub(r'[^0-9.\-]', '', c)
        try:
            return bool(u2 and c2 and abs(float(u2) - float(c2)) < 0.001)
        except (ValueError, TypeError):
            return False


def _match_keywords(text: str, keywords: list[str], threshold: float) -> bool:
    if not text.strip():
        return False
    if not keywords:
        return len(text.strip()) > 15
    text_lower = text.lower()
    matched = sum(1 for k in keywords if k.lower() in text_lower)
    return (matched / len(keywords)) >= threshold


def _grade_question(question: dict, answer: dict) -> bool:
    q_type = _detect_type(question)
    if q_type == "mcq":
        return question.get("correct_option") == answer.get("selected_option", -1)
    if q_type == "math":
        return _match_math(answer.get("text_answer") or "", str(question.get("final_answer", "")))
    if q_type == "short_answer":
        return _match_keywords(answer.get("text_answer") or "", question.get("key_concepts", []), 0.5)
    if q_type == "coding":
        return _match_keywords(answer.get("text_answer") or "", question.get("key_concepts", []), 0.4)
    return False


def grade_attempt(
    db: Session,
    quiz_id: int,
    user_id: int,
    answers: list[dict],
    time_taken_seconds: int,
) -> QuizAttempt:
    quiz = db.query(Quiz).filter_by(id=quiz_id).first()
    if not quiz:
        raise NotFoundError("Quiz not found")

    correct_count = 0
    answer_records = []

    for answer in answers:
        q_idx = answer["question_index"]
        question = next((q for q in quiz.questions if q["index"] == q_idx), None)
        is_correct = _grade_question(question, answer) if question else False
        if is_correct:
            correct_count += 1
        answer_records.append({
            "question_index": q_idx,
            "selected_option": answer.get("selected_option", -1),
            "is_correct": is_correct,
        })

    score = (correct_count / len(quiz.questions)) * 100 if quiz.questions else 0.0

    attempt = QuizAttempt(
        quiz_id=quiz_id,
        user_id=user_id,
        score=score,
        time_taken_seconds=time_taken_seconds,
        submitted_at=datetime.utcnow(),
    )
    db.add(attempt)
    db.flush()

    for ar in answer_records:
        db.add(QuizAnswer(attempt_id=attempt.id, **ar))

    mastery = db.query(UserTopicMastery).filter_by(user_id=user_id, topic_id=quiz.topic_id).first()
    if mastery:
        mastery.mastery_score = EMA_ALPHA * score + (1 - EMA_ALPHA) * mastery.mastery_score
        mastery.attempt_count += 1
        mastery.last_attempted_at = datetime.utcnow()
    else:
        db.add(UserTopicMastery(
            user_id=user_id,
            topic_id=quiz.topic_id,
            mastery_score=score,
            attempt_count=1,
            last_attempted_at=datetime.utcnow(),
        ))

    db.commit()
    db.refresh(attempt)
    return attempt
