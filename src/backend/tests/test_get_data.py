import psycopg

URL = "/api/get_data"
RUN = {
    "id": 7,
    "run_date": "2026-12-27T15:30:00Z",
    "filename": "run_1.csv",
    "test_stand": "Stand A",
    "test_type": "hot fire",
    "component_tested": None,
    "tester": "Sam",
    "notes": None,
}


def test_returns_every_run_when_no_filter_is_given(client, cursor):
    cursor.fetchall.return_value = [RUN]

    response = client.get(URL)

    assert response.status_code == 200
    assert response.json() == [RUN]
    query, _ = cursor.execute.call_args.args
    assert "WHERE" not in query


def test_filters_by_every_value_given(client, cursor):
    cursor.fetchall.return_value = []

    response = client.get(URL, params={"file_name": "run_1.csv", "tester": "Sam"})

    assert response.status_code == 200
    query, values = cursor.execute.call_args.args
    assert query.endswith(" WHERE rcf.filename=%(rcf.filename)s AND rd.tester=%(rd.tester)s;")
    assert values["rcf.filename"] == "run_1.csv"
    assert values["rd.tester"] == "Sam"


def test_returns_empty_list_when_nothing_matches(client, cursor):
    cursor.fetchall.return_value = []

    response = client.get(URL, params={"tester": "nobody"})

    assert response.status_code == 200
    assert response.json() == []


def test_reports_database_error(client, cursor):
    cursor.execute.side_effect = psycopg.OperationalError("connection lost")

    response = client.get(URL)

    assert response.status_code == 400
    assert response.json()["detail"] == "Unable to retieve any data"
