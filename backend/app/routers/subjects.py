from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.subject import Subject, Topic
from app.models.user import User
from app.schemas.subject import SubjectCreate, SubjectOut, TopicCreate, TopicOut, SubjectWithTopics
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/subjects", tags=["Subjects"])


@router.get("", response_model=list[SubjectWithTopics])
def list_subjects(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Subject).all()


@router.post("", response_model=SubjectOut, status_code=201)
def create_subject(
    data: SubjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["teacher", "admin"])),
):
    if db.query(Subject).filter_by(name=data.name).first():
        raise HTTPException(status_code=409, detail="Subject already exists")
    subject = Subject(name=data.name, description=data.description, created_by_id=current_user.id)
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return subject


@router.delete("/{subject_id}", status_code=204)
def delete_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(["admin"])),
):
    subject = db.query(Subject).filter_by(id=subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    db.delete(subject)
    db.commit()


@router.get("/{subject_id}/topics", response_model=list[TopicOut])
def list_topics(subject_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Topic).filter_by(subject_id=subject_id).order_by(Topic.order_index).all()


@router.post("/topics", response_model=TopicOut, status_code=201)
def create_topic(
    data: TopicCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(["teacher", "admin"])),
):
    topic = Topic(**data.model_dump())
    db.add(topic)
    db.commit()
    db.refresh(topic)
    return topic


@router.delete("/topics/{topic_id}", status_code=204)
def delete_topic(
    topic_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(["admin"])),
):
    topic = db.query(Topic).filter_by(id=topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    db.delete(topic)
    db.commit()
