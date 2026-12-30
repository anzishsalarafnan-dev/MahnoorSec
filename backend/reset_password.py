from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import hasher
from app.db import engine
from app.models import User

email = input("Email: ").strip().lower()
password = input("New password (visible, min 12): ")
if len(password) < 12:
    raise SystemExit("Password too short")

with Session(engine) as db:
    user = db.scalar(select(User).where(User.email == email))
    if not user:
        raise SystemExit("User not found")
    user.password_hash = hasher.hash(password)
    db.commit()
print("Password updated")
