import os
from fastapi.testclient import TestClient

os.environ["DB_PROVIDER"] = "demo"
os.environ["DEMO_SQLITE_PATH"] = ":memory:"

from api.main import app  # noqa: E402

client = TestClient(app)


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["ok"] is True
    assert data["provider"] == "demo"


def test_sql_reset_and_execute():
    reset_res = client.post("/api/db/reset")
    assert reset_res.status_code == 200
    assert reset_res.json()["ok"] is True

    sql_res = client.post(
        "/api/sql/execute",
        json={"sql": "SELECT roll_no, name FROM students ORDER BY roll_no;"},
    )
    assert sql_res.status_code == 200
    data = sql_res.json()
    assert data["ok"] is True
    assert data["results"][0]["columns"] == ["roll_no", "name"]
    assert len(data["results"][0]["rows"]) == 3


def test_python_execute():
    res = client.post(
        "/api/python/execute",
        json={"code": "print('hello', 2 + 3)"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["ok"] is True
    assert "hello 5" in data["stdout"]
