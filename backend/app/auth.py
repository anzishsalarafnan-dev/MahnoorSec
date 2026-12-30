import os
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import User

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
hasher = PasswordHasher()
oauth2 = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")
DUMMY = hasher.hash("not-a-real-password")


@router.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == form.username.lower()))
    try:
        hasher.verify(user.password_hash if user else DUMMY, form.password)
    except VerificationError:
        user = None
    if not user:
        raise HTTPException(401, "Wrong email or password")
    expires = datetime.now(timezone.utc) + timedelta(minutes=30)
    token = jwt.encode({"sub": str(user.id), "exp": expires}, os.environ["JWT_SECRET"], "HS256")
    return {"access_token": token, "token_type": "bearer"}


def current_user(token: str = Depends(oauth2), db: Session = Depends(get_db)) -> User:
    try:
        data = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Please log in again")
    user = db.get(User, int(data["sub"]))
    if not user:
        raise HTTPException(401, "Please log in again")
    return user


@router.get("/me")
def me(user: User = Depends(current_user)):
    return {"id": user.id, "email": user.email}
