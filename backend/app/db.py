import getpass
import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import DeclarativeBase, Session

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

engine = create_engine(URL.create(
    "postgresql+psycopg", username=getpass.getuser(),
    password=os.getenv("DB_PASSWORD"), host="localhost", database="mahnoorsec",
))


class Base(DeclarativeBase):
    pass


def get_db():
    with Session(engine) as session:
        yield session
