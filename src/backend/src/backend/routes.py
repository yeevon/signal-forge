import hashlib
from datetime import UTC, datetime
from typing import Annotated

import psycopg
from fastapi import APIRouter, Depends, HTTPException, UploadFile

from backend.config import settings

router = APIRouter()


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


@router.post("/api/upload_file")
async def upload(db: Annotated[psycopg.Connection, Depends(settings.get_db)], item: UploadFile):
    FILE_SIZE_LIMIT = 10_485_760
    QUERY =(
            "INSERT INTO raw_csv_file "
            "(filename, file_size_bytes, sha256_hash, file_content, uploaded_at) "
            "VALUES (%s, %s, %s, %s, %s)"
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
    except psycopg.Error as e:
        raise HTTPException(status_code=500, detail="Could not save file") from e