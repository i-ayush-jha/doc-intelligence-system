import json
from fastapi import APIRouter, HTTPException
from app.models.document import VisualRequest
from app.services.vector_store import vector_store
from app.services.llm_service import generate_visual_insights
from app.services.render_service import render_visual_output

router = APIRouter()


@router.post("/visual-render")
async def render_visuals(request: VisualRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            return {
                "topic": request.topic,
                "rendered_visual": {},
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
                "recommended_visual": "flowchart",
                "title": request.topic,
                "summary": visuals_text,
                "nodes": [],
                "edges": [],
                "timeline": [],
                "table": {},
                "chart_data": {}
            }

        rendered = render_visual_output(visuals_json)

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        return {
            "topic": request.topic,
            "visual_data": visuals_json,
            "rendered_visual": rendered,
            "sources": sources
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))