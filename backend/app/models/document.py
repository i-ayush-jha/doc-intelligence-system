from pydantic import BaseModel
from typing import Optional


class ChatRequest(BaseModel):
    question: str
    top_k: int = 4
    document_name: Optional[str] = None


class SummaryRequest(BaseModel):
    topic: str
    top_k: int = 6
    style: str = "detailed"
    document_name: Optional[str] = None


class QuizRequest(BaseModel):
    topic: str
    top_k: int = 6
    num_questions: int = 5
    difficulty: str = "medium"
    document_name: Optional[str] = None


class VisualRequest(BaseModel):
    topic: str
    top_k: int = 6
    visual_type: str = "auto"
    document_name: Optional[str] = None


class StoryboardRequest(BaseModel):
    topic: str
    top_k: int = 6
    document_name: Optional[str] = None


class VideoRequest(BaseModel):
    topic: str
    top_k: int = 8
    document_name: Optional[str] = None
    style: str = "explainer"
    target_duration_sec: int = 90


class ExportSummaryRequest(BaseModel):
    topic: str
    top_k: int = 6
    style: str = "detailed"
    document_name: Optional[str] = None


class ExportQuizRequest(BaseModel):
    topic: str
    top_k: int = 6
    num_questions: int = 5
    difficulty: str = "medium"
    document_name: Optional[str] = None


class ExportVisualRequest(BaseModel):
    topic: str
    top_k: int = 6
    visual_type: str = "auto"
    document_name: Optional[str] = None