import json
from fastapi import APIRouter, HTTPException
from app.models.document import SummaryRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_summary

router = APIRouter()


@router.post("/summary")
async def summarize_documents(request: SummaryRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            return {
                "summary": "No relevant content found in the uploaded documents.",
                "sources": []
            }

        summary_text = generate_summary(request.topic, retrieved_chunks, style=request.style)

        try:
            summary_json = json.loads(summary_text)
        except Exception:
            summary_json = {"summary": summary_text}

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "source_label": chunk["metadata"].get("source_label"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        return {
            "summary": summary_json,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))