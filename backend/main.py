
import os
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

app = FastAPI(
    title="TRUSTRAIL AI API",
    description=(
        "An explainable AI platform for financial "
        "scam detection and payment risk assessment."
    ),
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://trustrail-ai.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


class MessageAnalysisRequest(BaseModel):
    message: str = Field(
        min_length=3,
        max_length=5000,
        description="Message to analyse for possible scams"
    )
    language: str = Field(
        default="auto",
        max_length=20
    )


@app.get("/")
def home():
    return {
        "project": "TRUSTRAIL AI",
        "status": "running",
        "version": "0.1.0",
        "message": "Financial trust and scam detection API"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.post("/api/v1/analyze-message")
def analyze_message(request: MessageAnalysisRequest):
    return {
        "status": "received",
        "project": "TRUSTRAIL AI",
        "message_received": True,
        "message_length": len(request.message),
        "language_requested": request.language,
        "analysis_status": "pending",
        "note": (
            "AI analysis will be implemented in the next "
            "development stage. No risk assessment has "
            "been performed yet."
        )
  }
  
