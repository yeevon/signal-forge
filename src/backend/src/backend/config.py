import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from psycopg.conninfo import make_conninfo
from psycopg_pool import ConnectionPool


class Settings:
    load_dotenv()

    def __init__(self) -> None:
        conn_info = make_conninfo(
            dbname = os.getenv("DATABASE_NAME"),
            user = os.getenv("UN"),
            password = os.getenv("PW"),
            host = os.getenv("DB_HOST", "localhost"),
            port = int(os.getenv("DB_PORT", '5432')),
        )
        # Allow requests from your Vite dev server
        self.origins = [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
        self.pool = ConnectionPool(conn_info, open=False)

    @asynccontextmanager
    async def lifespan(self, app: FastAPI):
        self.pool.open()
        yield
        self.pool.close()


    def get_db(self):
        with self.pool.connection() as conn:
            yield conn

settings = Settings()