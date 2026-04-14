import json
from fastapi import APIRouter, HTTPException
from app.models.document import StoryboardRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_storyboard

router = APIRouter()


@router.post("/storyboard")
async def create_storyboard(request: StoryboardRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            return {
                "topic": request.topic,
                "storyboard": {},
                "sources": []
            }

        storyboard_text = generate_storyboard(
            topic=request.topic,
            context_chunks=retrieved_chunks
        )

        try:
            storyboard_json = json.loads(storyboard_text)
        except Exception:
            storyboard_json = {
                "topic": request.topic,
                "raw_output": storyboard_text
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
            "storyboard": storyboard_json,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))