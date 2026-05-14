from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import create_tables
from app.routers import auth, users, subjects, chat, quiz, quiz_attempt, analytics, learning_path


def seed_admin():
    from app.database import SessionLocal
    from app.models.user import User
    from app.services.auth_service import hash_password

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == "admin@gmail.com").first()
        if not user:
            user = User(
                email="admin@gmail.com",
                username="admin",
                full_name="Administrator",
                hashed_password=hash_password("admin123"),
                role="admin",
                is_active=True,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        return user
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    admin = seed_admin()
    if admin:
        from app.seed import seed_subjects
        seed_subjects(admin.id)
    yield


app = FastAPI(
    title="AI Tutor System API",
    description="Personalized AI tutoring platform powered by Claude",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(subjects.router)
app.include_router(chat.router)
app.include_router(quiz.router)
app.include_router(quiz_attempt.router)
app.include_router(analytics.router)
app.include_router(learning_path.router)


@app.get("/health")
def health():
    return {"status": "healthy", "version": "1.0.0"}
