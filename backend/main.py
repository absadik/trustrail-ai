
from datetime import datetime, timezone

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ai_service import analyze_suspicious_message, AIServiceError

load_dotenv()

app = FastAPI(
    title="TRUSTRAIL AI API",
    description="AI-powered financial scam awareness and payment risk analysis.",
    version="0.2.0"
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
    message: str = Field(min_length=3, max_length=5000)
    language: str = Field(default="auto", max_length=20)


@app.get("/")
def home():
    return {
        "project": "TRUSTRAIL AI",
        "status": "running",
        "version": "0.2.0"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.post("/api/v1/analyze-message")
def analyze_message(request: MessageAnalysisRequest):
    try:
        result = analyze_suspicious_message(
            message=request.message,
            language=request.language
        )

        return {
            "status": "success",
            "project": "TRUSTRAIL AI",
            "analysis": result
        }

    except AIServiceError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc)
        ) from exc
        
