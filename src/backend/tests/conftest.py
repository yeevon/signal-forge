from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from backend.config import settings
from backend.main import app

FILE_ID = 7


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
