from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import get_db, SessionLocal
from app.models.user import User
from app.utils.jwt import verify_token

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    payload = verify_token(credentials.credentials, "access")
    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")
    return user


def require_role(roles: list[str]):
    def check_role(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
        return current_user
    return check_role


def get_user_from_token_string(token: str) -> User | None:
    """For WebSocket authentication via query parameter."""
    try:
        payload = verify_token(token, "access")
        user_id = payload.get("sub")
        if user_id is None:
            return None
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.id == int(user_id), User.is_active == True).first()
            return user
        finally:
            db.close()
    except Exception:
        return None
