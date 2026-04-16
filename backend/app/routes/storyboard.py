import json
from fastapi import APIRouter, HTTPException
from app.models.document import StoryboardRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_storyboard

router = APIRouter()


def build_fallback_storyboard(topic: str, retrieved_chunks: list):
    scenes = []

    for idx, chunk in enumerate(retrieved_chunks[:5], start=1):
        text = chunk.get("text", "").strip()
        lines = [line.strip() for line in text.split("\n") if line.strip()]

        scene_title = lines[0][:100] if lines else f"Scene {idx}"
        on_screen_text = " | ".join(lines[:3]) if lines else text[:150]
        narration = text[:350] if text else f"Explanation for {scene_title}"

        scenes.append({
            "scene_number": idx,
            "scene_title": scene_title,
            "narration": narration,
            "on_screen_text": on_screen_text,
            "visual_suggestion": "Use clean educational slide with highlighted points.",
            "source": chunk["metadata"].get("source_label", f"Page {chunk['metadata'].get('page_number', idx)}")
        })

    return {
        "topic": topic,
        "title": f"Storyboard for {topic}",
        "total_scenes": len(scenes),
        "scenes": scenes
    }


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
                "storyboard": {
                    "topic": request.topic,
                    "title": f"Storyboard for {request.topic}",
                    "total_scenes": 0,
                    "scenes": []
                },
                "sources": []
            }

        storyboard_text = generate_storyboard(
            topic=request.topic,
            context_chunks=retrieved_chunks
        )

        try:
            storyboard_json = json.loads(storyboard_text)
        except Exception:
            storyboard_json = build_fallback_storyboard(request.topic, retrieved_chunks)

        if not isinstance(storyboard_json, dict):
            storyboard_json = build_fallback_storyboard(request.topic, retrieved_chunks)

        if "scenes" not in storyboard_json or not isinstance(storyboard_json["scenes"], list):
            storyboard_json = build_fallback_storyboard(request.topic, retrieved_chunks)

        if len(storyboard_json["scenes"]) == 0:
            storyboard_json = build_fallback_storyboard(request.topic, retrieved_chunks)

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