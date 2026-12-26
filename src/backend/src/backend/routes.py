from typing import Annotated

import psycopg
from fastapi import APIRouter, Depends, HTTPException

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