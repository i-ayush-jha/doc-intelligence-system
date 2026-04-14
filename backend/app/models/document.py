from pydantic import BaseModel


class ChatRequest(BaseModel):
    question: str
    top_k: int = 4


class SummaryRequest(BaseModel):
    topic: str
    top_k: int = 6
    style: str = "detailed"


class QuizRequest(BaseModel):
    topic: str
    top_k: int = 6
    num_questions: int = 5
    difficulty: str = "medium"


class VisualRequest(BaseModel):
    topic: str
    top_k: int = 6
    visual_type: str = "auto"