import json
from fastapi import APIRouter, HTTPException
from app.models.document import VisualRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_visual_insights

router = APIRouter()


@router.post("/visual-insights")
async def visual_insights(request: VisualRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            return {
                "topic": request.topic,
                "visuals": {},
                "sources": []
            }

        visuals_text = generate_visual_insights(
            topic=request.topic,
            context_chunks=retrieved_chunks,
            visual_type=request.visual_type
        )

        try:
            visuals_json = json.loads(visuals_text)
        except Exception:
            visuals_json = {
                "topic": request.topic,
                "raw_output": visuals_text
            }

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        return {
            "visuals": visuals_json,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))