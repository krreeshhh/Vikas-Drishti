import uvicorn
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import initialize_db
from backend.routers import requests, manual_entry, dashboard

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Setu Backend",
    description="Production-grade MP Constituency Development-Planning platform API",
    version="2.0.0"
)

import os

# Enable CORS for Next.js frontend (Configurable via environment variable)
origins_str = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
origins = [origin.strip() for origin in origins_str.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(requests.router)
app.include_router(manual_entry.router)
app.include_router(dashboard.router)

@app.on_event("startup")
def on_startup():
    logger.info("Starting up Setu FastAPI server...")
    initialize_db()

@app.get("/")
def read_root():
    return {
        "status": "online",
        "platform": "Setu (v2)",
        "region": "Tamil Nadu Constituency"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
