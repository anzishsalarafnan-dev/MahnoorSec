import hashlib

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/api/v1/health").json() == {"status": "ok"}


def test_hash():
    res = client.post("/api/v1/forensics/hash", files={"file": ("a.txt", b"hello")})
    assert res.json()["sha256"] == hashlib.sha256(b"hello").hexdigest()


def test_create_alert_needs_login():
    assert client.post("/api/v1/alerts", json={}).status_code == 401


def test_list_alerts_needs_login():
    assert client.get("/api/v1/alerts").status_code == 401
