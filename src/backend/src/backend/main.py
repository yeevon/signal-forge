import os
from contextlib import asynccontextmanager

import psycopg
from dotenv import load_dotenv
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from psycopg.conninfo import make_conninfo
from psycopg_pool import ConnectionPool

load_dotenv()

conn_info = make_conninfo(
    dbname = os.getenv("DATABASE_NAME"),
    user = os.getenv("UN"),
    password = os.getenv("PW"),
    host = os.getenv("DB_HOST", "localhost"),
    port = int(os.getenv("DB_PORT", 5432)),
)

pool = ConnectionPool(conn_info, open=False)

@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open()
    yield
    pool.close()

app = FastAPI(lifespan=lifespan)

def get_db():
    with pool.connection() as conn:
        yield conn

# Allow requests from your Vite dev server
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "FastAPI is connected"}


@app.get("/")
async def root(db: psycopg.Connection = Depends(get_db)):
    with db.cursor() as cur:
        cur.execute("SELECT id, message FROM test;")
        return cur.fetchone()

