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
                "question": request.question,
                "answer": "No relevant content found in the uploaded documents.",
                "sources": []
            }

        answer = ask_groq(request.question, retrieved_chunks)

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "source_label": chunk["metadata"].get("source_label"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        return {
            "question": request.question,
            "answer": answer,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))