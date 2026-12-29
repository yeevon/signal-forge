"""One test per endpoint against the real Postgres database, so it must be running."""

from datetime import datetime
from uuid import uuid4

import psycopg
import pytest
from fastapi.testclient import TestClient

from backend.config import settings
from backend.main import app

CONTENT = b"time,temp \xb0C\r\n0,21.5\r\n"


@pytest.fixture
def db():
    """A real connection whose changes are undone after each test."""
    conn = psycopg.connect(settings.pool.conninfo, connect_timeout=5)
    app.dependency_overrides[settings.get_db] = lambda: conn
    yield conn
    app.dependency_overrides.clear()
    conn.rollback()
    conn.close()


@pytest.fixture
def client(db):
    return TestClient(app)


@pytest.fixture
def run(client):
    """Uploads a run under a unique file name and returns the details sent."""
    details = {
        "run_date": "2026-12-27T15:30:00Z",
        "test_stand": "Stand A",
        "test_type": "hot fire",
        "tester": "Sam",
    }
    filename = f"integration_{uuid4()}.csv"
    response = client.post(
        "/api/upload_file", files={"item": (filename, CONTENT)}, data=details
    )
    assert response.status_code == 200
    return details | {"filename": filename}


def test_health(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_upload_saves_the_file_and_run_details(db, run):
    row = db.execute(
        "SELECT rcf.file_content, rd.test_stand, rd.test_type, rd.tester, rd.component_tested, rd.notes "
        "FROM raw_csv_file AS rcf JOIN run_data AS rd ON rcf.id = rd.csv_file_id "
        "WHERE rcf.filename = %s",
        [run["filename"]],
    ).fetchone()

    assert row == (CONTENT, "Stand A", "hot fire", "Sam", None, None)


def test_get_data_finds_the_uploaded_run(client, run):
    # Uses every filter except component, which this run doesn't have.
    params = {
        "file_name": run["filename"],
        "run_date": run["run_date"],
        "test_stand": run["test_stand"],
        "test_type": run["test_type"],
        "tester": run["tester"],
    }

    response = client.get("/api/get_data", params=params)

    assert response.status_code == 200
    [found] = response.json()
    assert found["filename"] == run["filename"]
    assert datetime.fromisoformat(found["run_date"]) == datetime.fromisoformat(run["run_date"])


def test_download_returns_the_uploaded_file_unchanged(client, run):
    [found] = client.get("/api/get_data", params={"file_name": run["filename"]}).json()

    response = client.get("/api/download_test", params={"id": found["id"]})

    assert response.status_code == 200
    assert response.content == CONTENT
    assert run["filename"] in response.headers["content-disposition"]
