from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.services import analytics_service
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/me")
def get_my_analytics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return analytics_service.get_performance_summary(db, current_user.id)


@router.get("/students/{student_id}")
def get_student_analytics(
    student_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(["teacher", "admin"])),
):
    return analytics_service.get_performance_summary(db, student_id)
