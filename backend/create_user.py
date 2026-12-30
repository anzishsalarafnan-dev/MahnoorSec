from getpass import getpass

from sqlalchemy.orm import Session

from app.auth import hasher
from app.db import engine
from app.models import User

email = input("Email: ").strip().lower()
password = getpass("New password (min 12 characters): ")
if len(password) < 12:
    raise SystemExit("Password too short")

with Session(engine) as db:
    db.add(User(email=email, password_hash=hasher.hash(password)))
    db.commit()
print("User created")
