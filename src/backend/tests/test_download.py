import psycopg

URL = "/api/download_test"


def test_returns_the_original_file_and_its_name(client, cursor):
    # \xb0 is a degree sign that isn't valid UTF-8, plus Windows line endings.
    content = b"time,temp \xb0C\r\n0,21.5\r\n"
    cursor.fetchone.return_value = ("run 1.csv", content)

    response = client.get(URL, params={"id": 7})

    assert response.status_code == 200
    assert response.content == content
    assert response.headers["content-type"].startswith("text/csv")
    assert response.headers["content-disposition"] == "attachment; filename*=UTF-8''run%201.csv"
    _, values = cursor.execute.call_args.args
    assert values == [7]


def test_lets_the_page_read_the_file_name(client, cursor):
    # Without this header the browser hides Content-Disposition from the front end.
    cursor.fetchone.return_value = ("run_1.csv", b"a,b\n1,2\n")

    response = client.get(URL, params={"id": 7}, headers={"Origin": "http://localhost:5173"})

    assert response.headers["access-control-expose-headers"] == "Content-Disposition"


def test_reports_file_not_found(client, cursor):
    cursor.fetchone.return_value = None

    response = client.get(URL, params={"id": 999})

    assert response.status_code == 404
    assert response.json()["detail"] == "File not found"


def test_rejects_id_that_is_not_a_number(client, cursor):
    assert client.get(URL, params={"id": "abc"}).status_code == 422
    cursor.execute.assert_not_called()


def test_reports_database_error(client, cursor):
    cursor.execute.side_effect = psycopg.OperationalError("connection lost")

    response = client.get(URL, params={"id": 7})

    assert response.status_code == 400
    assert response.json()["detail"] == "Error retrieving file"
