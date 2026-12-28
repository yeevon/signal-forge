import hashlib
import logging
from datetime import UTC, datetime
from typing import Annotated
from urllib.parse import quote

import psycopg
from fastapi import APIRouter, Depends, Form, HTTPException, Response, UploadFile
from psycopg.rows import TupleRow, dict_row

from backend.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/api/health")
def health_check():
    return {"status": "ok", "message": "FastAPI is connected"}


def upload_test_file(db: Annotated[psycopg.Connection, Depends(settings.get_db)], item: UploadFile) -> int:
    FILE_SIZE_LIMIT = 10_485_760
    QUERY =(
            "INSERT INTO raw_csv_file "
            "(filename, file_size_bytes, sha256_hash, file_content, uploaded_at) "
            "VALUES (%s, %s, %s, %s, %s) "
            "RETURNING id;"
        )

    if not (
            item.filename and 
            item.filename.lower().endswith(".csv")
        ): 
        raise HTTPException(status_code=415, detail="Invalid file type must be a csv")

    if item.size and item.size > FILE_SIZE_LIMIT:
        raise HTTPException(status_code=413, detail="File size must be 10MB or smaller")
    
    file_name = item.filename
    file_size_bytes = item.size
    file_content = item.file.read()
    sha256_hash = hashlib.sha256(file_content).hexdigest()
    upload_at = datetime.now(UTC)

    try:
        with db.cursor() as cur:
            cur.execute(QUERY, (file_name, file_size_bytes, sha256_hash, file_content, upload_at))

            id: TupleRow | None = cur.fetchone()
            if not id:
                raise RuntimeError("Unable to get DB ID for last upload")
            return id[0]
    except psycopg.Error as e:
            message = "Could not save file"
            logger.exception(message)
            raise HTTPException(status_code=500, detail=message) from e

def update_run_data(db: Annotated[psycopg.Connection, Depends(settings.get_db)], run_data: dict):
    QUERY =(
        "INSERT INTO run_data "
        "(csv_file_id, run_date, test_stand, test_type, tester, component_tested, notes) "
        "VALUES (%s, %s, %s, %s, %s, %s, %s);"
    )

    try:
        with db.cursor() as cur:
            cur.execute(QUERY, (
                run_data['csv_file_id'],
                run_data['run_date'],
                run_data['test_stand'],
                run_data['test_type'],
                run_data['tester'],
                run_data['component'],
                run_data['notes']
            ))
    except psycopg.Error as e:
        message = "Could not update run data"
        logger.exception(message)
        raise HTTPException(status_code=500, detail=message) from e
       

@router.post("/api/upload_file")
def upload(
        db: Annotated[psycopg.Connection, Depends(settings.get_db)], 
        item: UploadFile, 
        run_date: Annotated[datetime, Form()],
        test_stand: Annotated[str, Form()],
        test_type: Annotated[str, Form()],
        tester: Annotated[str, Form()],
        component_tested: Annotated[str | None, Form()] = None,
        notes: Annotated[str | None, Form()] = None
    ):

    fk_id = upload_test_file(db=db, item=item)
    run_data ={
        'csv_file_id': fk_id,
        'run_date': run_date,
        'test_stand': test_stand,
        'test_type': test_type,
        'tester': tester,
        'component': component_tested,
        'notes': notes
    }
    update_run_data(db, run_data)


@router.get("/api/get_data")
def get_data(
        db: Annotated[psycopg.Connection, Depends(settings.get_db)],
        file_name: str | None = None,
        run_date: datetime | None = None,
        test_stand: str | None = None,
        test_type: str | None = None,
        tester: str | None = None,
        component: str | None = None
    ) -> list:
    query = [(
        "SELECT rcf.id, rd.run_date, rcf.filename, rd.test_stand, rd.test_type, rd.component_tested, rd.tester, rd.notes "
        "FROM raw_csv_file AS rcf "
        "INNER JOIN run_data AS rd "
        "ON rcf.id = rd.csv_file_id"
        )
    ]

    search_params = {
        'rcf.filename': file_name, 
        'rd.run_date': run_date, 
        'rd.test_stand': test_stand, 
        'rd.test_type': test_type, 
        'rd.tester': tester, 
        'rd.component_tested': component
        }
    for k, v in search_params.items():
        if v:
            if len(query) == 1:
                q = f" WHERE {k}=%({k})s"
                query.append(q)
            else:
                q = f" AND {k}=%({k})s"
                query.append(q)
    query.append(';')
    q = "".join(query)

    try:
        with db.cursor(row_factory=dict_row) as cur:
            cur.execute(q, search_params) # type: ignore
            return  cur.fetchall()
    except psycopg.Error as e:
        message = "Unable to retieve any data"
        logger.exception(message)
        raise HTTPException(status_code=400, detail=message) from e

@router.get("/api/download_test")
def dowload_test(db: Annotated[psycopg.Connection, Depends(settings.get_db)], id: int):
    QUERY = (
            "SELECT filename, file_content "
            "FROM raw_csv_file "
            "WHERE id=%s"
        )
    try:
        with db.cursor() as cur:
            cur.execute(QUERY, [id])
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="File not found")
            file_name, file_content = row
            return Response(
                content=file_content,
                media_type="text/csv",
                headers={"Content-Disposition": f"attachment; filename*=UTF-8''{quote(file_name)}"}
            )

            
    except psycopg.Error as e:
        message = "Error retrieving file"
        logger.exception(message)
        raise HTTPException(status_code=400, detail=message) from e