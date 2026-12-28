import hashlib
import logging
from datetime import UTC, datetime
from typing import Annotated

import psycopg
from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile
from psycopg.rows import TupleRow

from backend.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/api/health")
def health_check():
    return {"status": "ok", "message": "FastAPI is connected"}


@router.get("/")
async def root(db: Annotated[psycopg.Connection, Depends(settings.get_db)]):
    with db.cursor() as cur:
        cur.execute("SELECT id, message FROM test;")
        result =  cur.fetchone()
        if result:
            _, output = result
            return output
        raise HTTPException(status_code=404, detail="No data found")


async def upload_test_file(db: Annotated[psycopg.Connection, Depends(settings.get_db)], item: UploadFile) -> int:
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
    file_content = await item.read()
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

async def update_run_data(db: Annotated[psycopg.Connection, Depends(settings.get_db)], run_data: dict):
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
async def upload(
        db: Annotated[psycopg.Connection, Depends(settings.get_db)], 
        item: UploadFile, 
        run_date: Annotated[datetime, Form()],
        test_stand: Annotated[str, Form()],
        test_type: Annotated[str, Form()],
        tester: Annotated[str, Form()],
        component_tested: Annotated[str | None, Form()] = None,
        notes: Annotated[str | None, Form()] = None
    ):

    try: 
        fk_id = await upload_test_file(db=db, item=item)
        run_data ={
            'csv_file_id': fk_id,
            'run_date': run_date,
            'test_stand': test_stand,
            'test_type': test_type,
            'tester': tester,
            'component': component_tested,
            'notes': notes
        }
        
        await update_run_data(db, run_data)
    except psycopg.Error as e:
        message = "DB update failed"
        logger.exception(message)
        raise HTTPException(status_code=500, detail=message) from e