from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_skeleton_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["success"] is True


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["data"]["status"] == "ok"
