from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.services import learning_path_service
from app.dependencies import get_current_user

router = APIRouter(prefix="/learning-path", tags=["Learning Path"])


@router.get("/me")
def get_my_path(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = learning_path_service.get_path(db, current_user.id)
    generated_at = items[0]["generated_at"] if items else datetime.utcnow()
    return {"generated_at": generated_at, "items": items}


@router.post("/recalculate")
def recalculate(
    subject_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    learning_path_service.recalculate(db, current_user.id, subject_id)
    items = learning_path_service.get_path(db, current_user.id)
    generated_at = items[0]["generated_at"] if items else datetime.utcnow()
    return {"generated_at": generated_at, "items": items}
