from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.quiz_attempt import QuizAttempt
from app.schemas.quiz_attempt import AttemptIn, AttemptOut
from app.services import grading_service, learning_path_service
from app.dependencies import get_current_user

router = APIRouter(prefix="/attempts", tags=["Quiz Attempts"])


@router.post("", response_model=AttemptOut, status_code=201)
def submit_attempt(req: AttemptIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    attempt = grading_service.grade_attempt(
        db, req.quiz_id, current_user.id,
        [a.model_dump() for a in req.answers],
        req.time_taken_seconds,
    )
    try:
        learning_path_service.recalculate(db, current_user.id)
    except Exception:
        pass
    return attempt


@router.get("", response_model=list[AttemptOut])
def list_attempts(quiz_id: int | None = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    query = db.query(QuizAttempt).filter_by(user_id=current_user.id)
    if quiz_id:
        query = query.filter_by(quiz_id=quiz_id)
    return query.order_by(QuizAttempt.submitted_at.desc()).all()


@router.get("/{attempt_id}", response_model=AttemptOut)
def get_attempt(attempt_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    attempt = db.query(QuizAttempt).filter_by(id=attempt_id, user_id=current_user.id).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")
    return attempt
