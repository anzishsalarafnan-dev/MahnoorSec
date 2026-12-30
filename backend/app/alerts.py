from typing import Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.db import get_db
from app.models import Alert

router = APIRouter(prefix="/api/v1/alerts", tags=["alerts"])


class AlertIn(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    severity: Literal["Critical", "High", "Medium", "Low"]
    asset: str = Field(min_length=1, max_length=100)


class AlertOut(AlertIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: str


@router.get("", response_model=list[AlertOut])
def list_alerts(db: Session = Depends(get_db), user=Depends(current_user)):
    return db.scalars(select(Alert).order_by(Alert.id.desc()).limit(100)).all()


@router.post("", response_model=AlertOut, status_code=201)
def create_alert(data: AlertIn, db: Session = Depends(get_db), user=Depends(current_user)):
    alert = Alert(**data.model_dump())
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert
