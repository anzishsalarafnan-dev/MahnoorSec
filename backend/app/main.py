import hashlib

from fastapi import FastAPI, HTTPException, UploadFile
from pydantic import BaseModel

MAX_BYTES = 10 * 1024 * 1024

app = FastAPI(title="MahnoorSec API", version="0.1.0")


class HashResult(BaseModel):
    filename: str
    size: int
    sha256: str


@app.get("/api/v1/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/v1/forensics/hash", response_model=HashResult)
async def hash_file(file: UploadFile) -> HashResult:
    digest, size = hashlib.sha256(), 0
    while chunk := await file.read(64 * 1024):
        size += len(chunk)
        if size > MAX_BYTES:
            raise HTTPException(413, "File is larger than 10 MB")
        digest.update(chunk)
    return HashResult(filename=file.filename or "unknown", size=size, sha256=digest.hexdigest())

from app.alerts import router as alerts_router

app.include_router(alerts_router)

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization"],
)

from app.auth import router as auth_router

app.include_router(auth_router)

from app.detection import router as ai_router

app.include_router(ai_router)
