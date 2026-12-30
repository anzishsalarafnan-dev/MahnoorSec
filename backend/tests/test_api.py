import hashlib

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/api/v1/health").json() == {"status": "ok"}


def test_hash():
    res = client.post("/api/v1/forensics/hash", files={"file": ("a.txt", b"hello")})
    assert res.json()["sha256"] == hashlib.sha256(b"hello").hexdigest()
