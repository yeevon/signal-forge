import hashlib
from datetime import UTC, datetime
from unittest.mock import MagicMock

import psycopg
import pytest
from fastapi.testclient import TestClient

from backend.config import settings
from backend.main import app

URL = "/api/upload_file"
TEN_MB = 10 * 1024 * 1024
FILE_ID = 7
RUN_DETAILS = {
    "run_date": "2026-12-27T15:30:00Z",
    "test_stand": "Stand A",
    "test_type": "hot fire",
    "tester": "Sam",
    "component_tested": "Engine 1",
    "notes": "Nominal run",
}


@pytest.fixture
def cursor():
    """Stands in for the database cursor, so no test touches Postgres."""
    db = MagicMock()
    app.dependency_overrides[settings.get_db] = lambda: db
    cur = db.cursor.return_value.__enter__.return_value
    cur.fetchone.return_value = (FILE_ID,)
    yield cur
    app.dependency_overrides.clear()


@pytest.fixture
def client(cursor):
    # No "with" here: that would open the real connection pool.
    return TestClient(app)


def upload(client, name, content, details=RUN_DETAILS):
    return client.post(URL, files={"item": (name, content)}, data=details)


def saved_values(cursor, table):
    """Returns the values of the one INSERT made into the given table."""
    inserts = [
        call.args[1]
        for call in cursor.execute.call_args_list
        if call.args[0].startswith(f"INSERT INTO {table} ")
    ]
    assert len(inserts) == 1
    return inserts[0]


def test_saves_csv_unchanged(client, cursor):
    # \xb0 is a degree sign that isn't valid UTF-8, plus Windows line endings.
    content = b"time,temp \xb0C\r\n0,21.5\r\n"

    response = upload(client, "run_1.csv", content)

    assert response.status_code == 200
    assert saved_values(cursor, "raw_csv_file")[:4] == (
        "run_1.csv",
        len(content),
        hashlib.sha256(content).hexdigest(),
        content,
    )


def test_accepts_uppercase_extension(client, cursor):
    assert upload(client, "RUN_1.CSV", b"a,b\n1,2\n").status_code == 200
    assert saved_values(cursor, "raw_csv_file")


def test_rejects_file_that_is_not_csv(client, cursor):
    response = upload(client, "photo.png", b"not a csv")

    assert response.status_code == 415
    assert response.json()["detail"] == "Invalid file type must be a csv"
    cursor.execute.assert_not_called()


def test_accepts_file_of_exactly_10_mb(client, cursor):
    assert upload(client, "big.csv", b"x" * TEN_MB).status_code == 200
    assert saved_values(cursor, "raw_csv_file")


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


def test_saves_run_details_linked_to_the_file(client, cursor):
    response = upload(client, "run_1.csv", b"a,b\n1,2\n")

    assert response.status_code == 200
    assert saved_values(cursor, "run_data") == (
        FILE_ID,
        datetime(2026, 12, 27, 15, 30, tzinfo=UTC),
        "Stand A",
        "hot fire",
        "Sam",
        "Engine 1",
        "Nominal run",
    )


@pytest.mark.parametrize("field", ["run_date", "test_stand", "test_type", "tester"])
def test_rejects_missing_required_field(client, cursor, field):
    details = {k: v for k, v in RUN_DETAILS.items() if k != field}

    response = upload(client, "run_1.csv", b"a,b\n1,2\n", details)

    assert response.status_code == 422
    assert [error["loc"] for error in response.json()["detail"]] == [["body", field]]
    cursor.execute.assert_not_called()


def test_saves_empty_optional_fields_as_null(client, cursor):
    # The form sends "" for a field the user left empty.
    details = RUN_DETAILS | {"component_tested": "", "notes": ""}

    response = upload(client, "run_1.csv", b"a,b\n1,2\n", details)

    assert response.status_code == 200
    assert saved_values(cursor, "run_data")[-2:] == (None, None)


def test_reports_database_error_when_saving_run_details(client, cursor):
    def fail_on_run_data(query, values):
        if "run_data" in query:
            raise psycopg.OperationalError("connection lost")

    cursor.execute.side_effect = fail_on_run_data

    response = upload(client, "run_1.csv", b"a,b\n1,2\n")

    assert response.status_code == 500
    assert response.json()["detail"] == "Could not update run data"
