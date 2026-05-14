import asyncio
from datetime import date, timedelta
from sqlalchemy import func
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, Query
from sqlalchemy.orm import Session
from app.database import get_db, SessionLocal
from app.models.user import User
from app.models.chat import ChatSession
from app.models.learning_path import UserTopicMastery
from app.models.quiz_attempt import QuizAttempt
from app.models.subject import Topic
from app.schemas.chat import ChatSessionCreate, ChatSessionOut, ChatSessionWithMessages
from app.services import chat_service, claude_service
from app.dependencies import get_current_user, get_user_from_token_string

router = APIRouter(prefix="/chat", tags=["Chat"])


@router.get("/sessions", response_model=list[ChatSessionOut])
def get_sessions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return chat_service.get_user_sessions(db, current_user.id)


@router.post("/sessions", response_model=ChatSessionOut, status_code=201)
def create_session(data: ChatSessionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return chat_service.get_or_create_session(db, current_user.id, topic_id=data.topic_id, title=data.title)


@router.get("/sessions/{session_id}", response_model=ChatSessionWithMessages)
def get_session(session_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    session = db.query(ChatSession).filter_by(id=session_id, user_id=current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.delete("/sessions/{session_id}")
def delete_session(session_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not chat_service.delete_session(db, session_id, current_user.id):
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session deleted"}


def _compute_streak(dates: list[date]) -> int:
    if not dates:
        return 0
    sorted_dates = sorted(set(dates), reverse=True)
    today = date.today()
    streak, expected = 0, today
    for d in sorted_dates:
        if d == expected:
            streak += 1
            expected -= timedelta(days=1)
        else:
            break
    return streak


def _build_student_context(db: Session, user_id: int, subject_name: str | None) -> dict:
    level = claude_service._detect_level(subject_name or "")

    avg_score_val = db.query(func.avg(QuizAttempt.score)).filter(
        QuizAttempt.user_id == user_id,
        QuizAttempt.score.isnot(None),
    ).scalar()
    avg_score = round(float(avg_score_val), 1) if avg_score_val is not None else None

    attempt_dates = db.query(func.date(QuizAttempt.submitted_at)).filter(
        QuizAttempt.user_id == user_id,
        QuizAttempt.score.isnot(None),
    ).distinct().order_by(func.date(QuizAttempt.submitted_at).desc()).limit(30).all()
    streak = _compute_streak([r[0] for r in attempt_dates])

    weak_rows = (
        db.query(Topic.name)
        .join(UserTopicMastery, UserTopicMastery.topic_id == Topic.id)
        .filter(
            UserTopicMastery.user_id == user_id,
            UserTopicMastery.mastery_score < 60,
        )
        .order_by(UserTopicMastery.mastery_score.asc())
        .limit(5)
        .all()
    )
    weak_topics = [r[0] for r in weak_rows]

    return {
        "level": level,
        "avg_score": avg_score,
        "streak_days": streak,
        "weak_topics": weak_topics,
    }


@router.websocket("/ws/{session_id}")
async def websocket_chat(websocket: WebSocket, session_id: int, token: str = Query(...)):
    user = get_user_from_token_string(token)
    if not user:
        await websocket.close(code=4001)
        return

    await websocket.accept()

    def load_context():
        db = SessionLocal()
        try:
            session = db.query(ChatSession).filter_by(id=session_id, user_id=user.id).first()
            if not session:
                return None, None, None
            topic_name = session.topic.name if session.topic else None
            subject_name = session.topic.subject.name if session.topic else None
            messages = chat_service.get_session_messages(db, session_id)
            student_context = _build_student_context(db, user.id, subject_name)
            return messages, topic_name, student_context
        finally:
            db.close()

    def save_msg(role, content, input_tokens=0, output_tokens=0, cache_read=0):
        db = SessionLocal()
        try:
            chat_service.save_message(db, session_id, role, content, input_tokens, output_tokens, cache_read)
        finally:
            db.close()

    try:
        while True:
            data = await websocket.receive_json()
            content = data.get("content", "").strip()
            mode = data.get("mode")
            if not content:
                continue

            messages, topic_name, student_context = await asyncio.to_thread(load_context)
            if messages is None:
                await websocket.send_json({"type": "error", "detail": "Session not found"})
                continue

            await asyncio.to_thread(save_msg, "user", content)
            messages.append({"role": "user", "content": content})

            full_response = ""
            usage_info = {}

            async for chunk in claude_service.stream_tutor_response(
                messages, topic_name, mode=mode, student_context=student_context
            ):
                if chunk["type"] == "delta":
                    full_response += chunk["content"]
                    await websocket.send_json({"type": "delta", "content": chunk["content"]})
                elif chunk["type"] == "done":
                    usage_info = chunk
                    await websocket.send_json({
                        "type": "done",
                        "input_tokens": chunk.get("input_tokens", 0),
                        "output_tokens": chunk.get("output_tokens", 0),
                    })

            await asyncio.to_thread(
                save_msg, "assistant", full_response,
                usage_info.get("input_tokens", 0),
                usage_info.get("output_tokens", 0),
                usage_info.get("cache_read_input_tokens", 0),
            )

    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await websocket.send_json({"type": "error", "detail": str(e)})
        except Exception:
            pass
