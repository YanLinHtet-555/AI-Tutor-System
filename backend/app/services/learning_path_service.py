from datetime import datetime
from sqlalchemy.orm import Session
from app.models.subject import Topic, Subject
from app.models.learning_path import UserTopicMastery, LearningPathItem

MASTERED = 85.0
LOW = 60.0


def recalculate(db: Session, user_id: int, subject_id: int | None = None) -> None:
    query = db.query(Topic).join(Subject)
    if subject_id:
        query = query.filter(Topic.subject_id == subject_id)
    topics = query.all()

    mastery_map = {
        m.topic_id: m
        for m in db.query(UserTopicMastery).filter_by(user_id=user_id).all()
    }

    now = datetime.utcnow()
    scored = []

    for topic in topics:
        mastery = mastery_map.get(topic.id)
        score = mastery.mastery_score if mastery else 0.0

        if score >= MASTERED:
            continue

        has_gap = _prereq_gap(topics, mastery_map, topic)

        if mastery and mastery.last_attempted_at:
            decay = min((now - mastery.last_attempted_at).days * 10, 100)
        else:
            decay = 50

        max_order = max((t.order_index for t in topics), default=1) or 1
        order_bonus = (1 - topic.order_index / max_order) * 100

        priority = (
            (100 - score) * 0.50
            + (0 if has_gap else 100) * 0.25
            + decay * 0.15
            + order_bonus * 0.10
        )

        scored.append((priority, topic, score, has_gap, _reason(score, has_gap, mastery)))

    scored.sort(key=lambda x: x[0], reverse=True)
    top = scored[:10]

    db.query(LearningPathItem).filter_by(user_id=user_id).delete()

    for order, (_, topic, _, _has_gap, reason) in enumerate(top, start=1):
        db.add(LearningPathItem(
            user_id=user_id,
            topic_id=topic.id,
            recommended_order=order,
            reason=reason,
            generated_at=now,
        ))

    db.commit()


def get_path(db: Session, user_id: int) -> list[dict]:
    items = (
        db.query(LearningPathItem)
        .filter_by(user_id=user_id)
        .order_by(LearningPathItem.recommended_order)
        .all()
    )
    if not items:
        return []

    mastery_map = {
        m.topic_id: m
        for m in db.query(UserTopicMastery).filter_by(user_id=user_id).all()
    }
    all_topics = db.query(Topic).all()

    result = []
    for item in items:
        mastery = mastery_map.get(item.topic_id)
        has_gap = _prereq_gap(all_topics, mastery_map, item.topic)
        result.append({
            "order": item.recommended_order,
            "topic_id": item.topic_id,
            "topic_name": item.topic.name,
            "subject_id": item.topic.subject_id,
            "subject_name": item.topic.subject.name,
            "mastery_score": round(mastery.mastery_score, 2) if mastery else 0.0,
            "reason": item.reason,
            "has_prereq_gap": has_gap,
            "generated_at": item.generated_at,
        })
    return result


def _prereq_gap(all_topics: list, mastery_map: dict, topic: Topic) -> bool:
    for t in all_topics:
        if t.subject_id == topic.subject_id and t.order_index < topic.order_index:
            m = mastery_map.get(t.id)
            if not m or m.mastery_score < LOW:
                return True
    return False


def _reason(score: float, has_gap: bool, mastery) -> str:
    if not mastery:
        if has_gap:
            return "New topic — complete prerequisite topics first"
        return "New topic — great place to start"
    if has_gap:
        return "Prerequisite topics not yet mastered"
    if score < 40:
        return "Very low mastery — needs significant practice"
    if score < 60:
        return "Below proficiency — review recommended"
    return "Approaching mastery — practice to solidify"
