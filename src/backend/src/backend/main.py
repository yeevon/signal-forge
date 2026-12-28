from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend import routes
from backend.config import settings

app = FastAPI(
    title="Signal Forge API",
    description="API to store and recover HIL and Labview test data",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=settings.lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"]
)

app.include_router(routes.router)