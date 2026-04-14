import json
import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.models.document import (
    ExportSummaryRequest,
    ExportQuizRequest,
    ExportVisualRequest,
)
from app.services.vector_store import vector_store
from app.services.llm_service import generate_summary, generate_quiz, generate_visual_insights
from app.services.render_service import render_visual_output
from app.services.export_service import (
    export_summary_docx,
    export_quiz_docx,
    export_visual_docx,
)

router = APIRouter()


@router.post("/export-summary")
async def export_summary(request: ExportSummaryRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            raise HTTPException(status_code=404, detail="No relevant content found in the uploaded documents.")

        summary = generate_summary(request.topic, retrieved_chunks, style=request.style)

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        file_path = export_summary_docx(
            topic=request.topic,
            style=request.style,
            summary=summary,
            sources=sources
        )

        return FileResponse(
            path=file_path,
            filename=os.path.basename(file_path),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/export-quiz")
async def export_quiz(request: ExportQuizRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            raise HTTPException(status_code=404, detail="No relevant content found in the uploaded documents.")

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
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        file_path = export_quiz_docx(
            topic=request.topic,
            quiz_data=quiz_json,
            sources=sources
        )

        return FileResponse(
            path=file_path,
            filename=os.path.basename(file_path),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/export-visuals")
async def export_visuals(request: ExportVisualRequest):
    try:
        retrieved_chunks = vector_store.search(
            query=request.topic,
            top_k=request.top_k,
            document_name=request.document_name
        )

        if not retrieved_chunks:
            raise HTTPException(status_code=404, detail="No relevant content found in the uploaded documents.")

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

        rendered_visual = render_visual_output(visuals_json)

        sources = []
        for chunk in retrieved_chunks:
            sources.append({
                "document_name": chunk["metadata"].get("document_name"),
                "page_number": chunk["metadata"].get("page_number"),
                "chunk_id": chunk["chunk_id"]
            })

        file_path = export_visual_docx(
            topic=request.topic,
            visual_data=visuals_json,
            rendered_visual=rendered_visual,
            sources=sources
        )

        return FileResponse(
            path=file_path,
            filename=os.path.basename(file_path),
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))