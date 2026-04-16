import json
from fastapi import APIRouter, HTTPException
from app.models.document import VideoRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_video_package

router = APIRouter()


def build_fallback_video_package(topic: str, retrieved_chunks: list, style: str, target_duration_sec: int):
    scenes = []

    max_scenes = min(5, len(retrieved_chunks))
    if max_scenes == 0:
        return {
            "title": topic,
            "video_style": style,
            "estimated_duration_sec": target_duration_sec,
            "hook": f"Overview of {topic}",
            "scenes": [],
            "closing": "No enough content found to build the video."
        }

    duration_per_scene = max(10, target_duration_sec // max_scenes)

    for idx, chunk in enumerate(retrieved_chunks[:max_scenes], start=1):
        text = chunk.get("text", "").strip()
        lines = [line.strip() for line in text.split("\n") if line.strip()]
        headline = lines[0][:120] if lines else f"Scene {idx}"
        bullets = lines[1:4] if len(lines) > 1 else [text[:180]]

        scenes.append({
            "scene_number": idx,
            "scene_title": f"Scene {idx}",
            "duration_sec": duration_per_scene,
            "headline": headline,
            "bullets": bullets,
            "narration": text[:400],
            "visual_direction": "Use clean presentation slide with highlighted key points.",
            "source": chunk["metadata"].get("source_label", f"Page {chunk['metadata'].get('page_number', idx)}")
        })

    return {
        "title": topic,
        "video_style": style,
        "estimated_duration_sec": target_duration_sec,
        "hook": f"Generated explainer for {topic}",
        "scenes": scenes,
        "closing": "This concludes the generated explanation."
    }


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
                "video_package": {
                    "title": request.topic,
                    "video_style": request.style,
                    "estimated_duration_sec": request.target_duration_sec,
                    "hook": f"No relevant content found for {request.topic}",
                    "scenes": [],
                    "closing": "Please process a relevant file first or check the document name."
                },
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
            video_json = build_fallback_video_package(
                topic=request.topic,
                retrieved_chunks=retrieved_chunks,
                style=request.style,
                target_duration_sec=request.target_duration_sec
            )

        if not isinstance(video_json, dict):
            video_json = build_fallback_video_package(
                topic=request.topic,
                retrieved_chunks=retrieved_chunks,
                style=request.style,
                target_duration_sec=request.target_duration_sec
            )

        if "scenes" not in video_json or not isinstance(video_json["scenes"], list) or len(video_json["scenes"]) == 0:
            video_json = build_fallback_video_package(
                topic=request.topic,
                retrieved_chunks=retrieved_chunks,
                style=request.style,
                target_duration_sec=request.target_duration_sec
            )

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