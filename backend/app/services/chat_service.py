from sqlalchemy.orm import Session
from app.models.chat import ChatSession, ChatMessage


def get_or_create_session(
    db: Session,
    user_id: int,
    topic_id: int | None = None,
    title: str = "New Chat",
) -> ChatSession:
    session = ChatSession(user_id=user_id, topic_id=topic_id, title=title)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def get_session_messages(db: Session, session_id: int, limit: int = 50) -> list[dict]:
    messages = (
        db.query(ChatMessage)
        .filter_by(session_id=session_id)
        .order_by(ChatMessage.created_at.asc())
        .limit(limit)
        .all()
    )
    return [{"role": m.role, "content": m.content} for m in messages]


def save_message(
    db: Session,
    session_id: int,
    role: str,
    content: str,
    input_tokens: int = 0,
    output_tokens: int = 0,
    cache_read_input_tokens: int = 0,
) -> ChatMessage:
    msg = ChatMessage(
        session_id=session_id,
        role=role,
        content=content,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        cache_read_input_tokens=cache_read_input_tokens,
    )
    db.add(msg)

    if role == "user":
        session = db.query(ChatSession).filter_by(id=session_id).first()
        if session and session.title == "New Chat":
            session.title = content[:60] + ("..." if len(content) > 60 else "")

    db.commit()
    db.refresh(msg)
    return msg


def get_user_sessions(db: Session, user_id: int) -> list[ChatSession]:
    return (
        db.query(ChatSession)
        .filter_by(user_id=user_id)
        .order_by(ChatSession.updated_at.desc())
        .all()
    )


def delete_session(db: Session, session_id: int, user_id: int) -> bool:
    session = db.query(ChatSession).filter_by(id=session_id, user_id=user_id).first()
    if not session:
        return False
    db.delete(session)
    db.commit()
    return True
