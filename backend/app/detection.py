from functools import lru_cache

import numpy as np
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sklearn.ensemble import IsolationForest

from app.auth import current_user

router = APIRouter(prefix="/api/v1/ai", tags=["ai"])


class Activity(BaseModel):
    failed_logins: int = Field(ge=0)
    requests_per_minute: int = Field(ge=0)
    megabytes_out: float = Field(ge=0)


@lru_cache
def model() -> IsolationForest:
    rng = np.random.default_rng(42)
    normal = np.column_stack([
        rng.poisson(1, 2000),
        rng.normal(60, 15, 2000).clip(0),
        rng.normal(20, 6, 2000).clip(0),
    ])
    return IsolationForest(contamination=0.02, random_state=42).fit(normal)


def detect(a: Activity) -> dict:
    row = [[a.failed_logins, a.requests_per_minute, a.megabytes_out]]
    return {
        "anomaly": bool(model().predict(row)[0] == -1),
        "score": round(float(-model().score_samples(row)[0]), 3),
        "trained_on": "simulated data",
    }


@router.post("/analyze")
def analyze(activity: Activity, user=Depends(current_user)):
    return detect(activity)
