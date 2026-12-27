import hashlib
from unittest.mock import MagicMock

import psycopg
import pytest
from fastapi.testclient import TestClient

from backend.config import settings
from backend.main import app

URL = "/api/upload_file"
TEN_MB = 10 * 1024 * 1024


@pytest.fixture
def cursor():
    """Stands in for the database cursor, so no test touches Postgres."""
    db = MagicMock()
    app.dependency_overrides[settings.get_db] = lambda: db
    yield db.cursor.return_value.__enter__.return_value
    app.dependency_overrides.clear()


@pytest.fixture
def client(cursor):
    # No "with" here: that would open the real connection pool.
    return TestClient(app)


def upload(client, name, content):
    return client.post(URL, files={"item": (name, content)})


def test_saves_csv_unchanged(client, cursor):
    # \xb0 is a degree sign that isn't valid UTF-8, plus Windows line endings.
    content = b"time,temp \xb0C\r\n0,21.5\r\n"

    response = upload(client, "run_1.csv", content)

    assert response.status_code == 200
    cursor.execute.assert_called_once()
    _, values = cursor.execute.call_args.args
    assert values[:4] == (
        "run_1.csv",
        len(content),
        hashlib.sha256(content).hexdigest(),
        content,
    )


def test_accepts_uppercase_extension(client, cursor):
    assert upload(client, "RUN_1.CSV", b"a,b\n1,2\n").status_code == 200
    cursor.execute.assert_called_once()


def test_rejects_file_that_is_not_csv(client, cursor):
    response = upload(client, "photo.png", b"not a csv")

    assert response.status_code == 415
    assert response.json()["detail"] == "Invalid file type must be a csv"
    cursor.execute.assert_not_called()


def test_accepts_file_of_exactly_10_mb(client, cursor):
    assert upload(client, "big.csv", b"x" * TEN_MB).status_code == 200
    cursor.execute.assert_called_once()


def test_rejects_file_over_10_mb(client, cursor):
    response = upload(client, "too_big.csv", b"x" * (TEN_MB + 1))

    assert response.status_code == 413
    assert response.json()["detail"] == "File size must be 10MB or smaller"
    cursor.execute.assert_not_called()


def test_reports_database_error(client, cursor):
    cursor.execute.side_effect = psycopg.OperationalError("connection lost")

    response = upload(client, "run_1.csv", b"a,b\n1,2\n")

    assert response.status_code == 500
    assert response.json()["detail"] == "Could not save file"
