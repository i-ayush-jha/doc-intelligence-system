import json
from fastapi import APIRouter, HTTPException
from app.models.document import QuizRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_quiz

router = APIRouter()


@router.post("/quiz")
async def create_quiz(request: QuizRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            return {
                "topic": request.topic,
                "difficulty": request.difficulty,
                "questions": [],
                "sources": []
            }

        quiz_text = generate_quiz(
            topic=request.topic,
            context_chunks=retrieved_chunks,
            num_questions=request.num_questions,
            difficulty=request.difficulty
        )

        try:
            quiz_json = json.loads(quiz_text)
        except Exception:
            quiz_json = {
                "topic": request.topic,
                "difficulty": request.difficulty,
                "raw_output": quiz_text
            }

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "source_label": chunk["metadata"].get("source_label"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        return {
            "quiz": quiz_json,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))