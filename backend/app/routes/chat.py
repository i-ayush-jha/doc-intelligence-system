import json
from fastapi import APIRouter, HTTPException
from app.models.document import ChatRequest
from app.services.vector_store import vector_store
from app.services.llm_service import ask_groq

router = APIRouter()


@router.post("/chat")
async def chat_with_documents(request: ChatRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.question,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            return {
                "answer_title": "No answer",
                "direct_answer": "No relevant content found in the uploaded documents.",
                "supporting_points": [],
                "important_terms": [],
                "sources": []
            }

        answer_text = ask_groq(request.question, retrieved_chunks)

        try:
            answer_json = json.loads(answer_text)
        except Exception:
            answer_json = {
                "answer_title": "Answer",
                "direct_answer": answer_text,
                "supporting_points": [],
                "important_terms": []
            }

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "source_label": chunk["metadata"].get("source_label"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        answer_json["sources"] = sources
        return answer_json

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))