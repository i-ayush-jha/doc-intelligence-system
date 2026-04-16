import json
from fastapi import APIRouter, HTTPException
from app.models.document import VideoRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_video_package

router = APIRouter()


@router.post("/video-package")
async def create_video_package(request: VideoRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            return {
                "topic": request.topic,
                "video_package": {},
                "sources": []
            }

        video_text = generate_video_package(
            topic=request.topic,
            context_chunks=retrieved_chunks,
            style=request.style,
            target_duration_sec=request.target_duration_sec
        )

        try:
            video_json = json.loads(video_text)
        except Exception:
            video_json = {
                "title": request.topic,
                "video_style": request.style,
                "estimated_duration_sec": request.target_duration_sec,
                "raw_output": video_text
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
            "video_package": video_json,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))