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
    title="Vikas Drishti Backend",
    description="Production-grade MP Constituency Development-Planning platform API",
    version="2.0.0"
)

import os

# Enable CORS for Next.js frontend (Allow all origins for public API access)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,  # Must be False when using wildcard '*' origins
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(requests.router)
app.include_router(manual_entry.router)
app.include_router(dashboard.router)

@app.on_event("startup")
def on_startup():
    logger.info("Starting up Vikas Drishti FastAPI server...")
    initialize_db()

@app.get("/")
def read_root():
    return {
        "status": "online",
        "platform": "Vikas Drishti (v2)",
        "region": "Tamil Nadu Constituency"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
