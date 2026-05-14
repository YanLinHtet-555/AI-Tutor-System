from sqlalchemy import Column, Integer, Float, ForeignKey, DateTime, String, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from app.models.base import Base


class UserTopicMastery(Base):
    __tablename__ = "user_topic_mastery"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id", ondelete="CASCADE"), nullable=False)
    mastery_score = Column(Float, default=0.0)
    attempt_count = Column(Integer, default=0)
    last_attempted_at = Column(DateTime, nullable=True)

    __table_args__ = (UniqueConstraint("user_id", "topic_id", name="uq_user_topic"),)

    user = relationship("User", back_populates="topic_mastery")
    topic = relationship("Topic", back_populates="mastery_records")


class LearningPathItem(Base):
    __tablename__ = "learning_path_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id", ondelete="CASCADE"), nullable=False)
    recommended_order = Column(Integer, nullable=False)
    reason = Column(String(255))
    generated_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="learning_path_items")
    topic = relationship("Topic", back_populates="learning_path_items")
