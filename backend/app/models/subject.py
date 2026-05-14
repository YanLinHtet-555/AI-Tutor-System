from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.models.base import Base, TimestampMixin


class Subject(Base, TimestampMixin):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    description = Column(Text)
    created_by_id = Column(Integer, ForeignKey("users.id"))

    topics = relationship(
        "Topic", back_populates="subject",
        cascade="all, delete-orphan",
        order_by="Topic.order_index",
    )
    created_by = relationship("User")


class Topic(Base, TimestampMixin):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    order_index = Column(Integer, nullable=False, default=0)
    parent_topic_id = Column(Integer, ForeignKey("topics.id"), nullable=True)

    subject = relationship("Subject", back_populates="topics")
    parent_topic = relationship("Topic", remote_side="Topic.id")
    quizzes = relationship("Quiz", back_populates="topic")
    mastery_records = relationship("UserTopicMastery", back_populates="topic")
    learning_path_items = relationship("LearningPathItem", back_populates="topic")
