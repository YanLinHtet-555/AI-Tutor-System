from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.quiz import GenerateQuizRequest, QuizOut
from app.services import quiz_service
from app.dependencies import get_current_user

router = APIRouter(prefix="/quizzes", tags=["Quizzes"])


@router.post("/generate", response_model=QuizOut, status_code=201)
async def generate_quiz(req: GenerateQuizRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        return await quiz_service.generate_quiz(db, req.topic_id, current_user.id, req.difficulty, req.question_count, req.question_type)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Quiz generation failed: {e}")


@router.get("", response_model=list[QuizOut])
def list_quizzes(topic_id: int | None = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return quiz_service.get_user_quizzes(db, current_user.id, topic_id)


@router.get("/{quiz_id}", response_model=QuizOut)
def get_quiz(quiz_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    quiz = quiz_service.get_quiz(db, quiz_id)
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz
