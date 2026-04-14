import os
import json
from datetime import datetime
from docx import Document
from app.config import EXPORT_DIR


def _safe_filename(prefix: str):
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    return os.path.join(EXPORT_DIR, f"{prefix}_{timestamp}.docx")


def export_summary_docx(topic: str, style: str, summary: str, sources: list):
    file_path = _safe_filename("summary")

    doc = Document()
    doc.add_heading("Document Summary Export", level=1)
    doc.add_paragraph(f"Topic: {topic}")
    doc.add_paragraph(f"Style: {style}")
    doc.add_paragraph("")
    doc.add_paragraph(summary)

    doc.add_heading("Sources", level=2)
    for source in sources:
        doc.add_paragraph(
            f"{source.get('document_name')} | Page: {source.get('page_number')} | Chunk: {source.get('chunk_id')}"
        )

    doc.save(file_path)
    return file_path


def export_quiz_docx(topic: str, quiz_data: dict, sources: list):
    file_path = _safe_filename("quiz")

    doc = Document()
    doc.add_heading("Quiz Export", level=1)
    doc.add_paragraph(f"Topic: {topic}")
    doc.add_paragraph("")

    quiz = quiz_data.get("quiz", quiz_data)
    questions = quiz.get("questions", [])

    if questions:
        for idx, question in enumerate(questions, start=1):
            doc.add_heading(f"Question {idx}", level=2)
            doc.add_paragraph(question.get("question", ""))

            options = question.get("options", [])
            for option in options:
                doc.add_paragraph(str(option), style="List Bullet")

            doc.add_paragraph(f"Correct Answer: {question.get('correct_answer', '')}")
            doc.add_paragraph(f"Explanation: {question.get('explanation', '')}")
            doc.add_paragraph("")
    else:
        doc.add_paragraph(json.dumps(quiz_data, indent=2))

    doc.add_heading("Sources", level=2)
    for source in sources:
        doc.add_paragraph(
            f"{source.get('document_name')} | Page: {source.get('page_number')} | Chunk: {source.get('chunk_id')}"
        )

    doc.save(file_path)
    return file_path


def export_visual_docx(topic: str, visual_data: dict, rendered_visual: dict, sources: list):
    file_path = _safe_filename("visuals")

    doc = Document()
    doc.add_heading("Visual Insights Export", level=1)
    doc.add_paragraph(f"Topic: {topic}")
    doc.add_paragraph(f"Recommended Visual: {rendered_visual.get('recommended_visual', '')}")
    doc.add_paragraph(f"Title: {rendered_visual.get('title', '')}")
    doc.add_paragraph("")
    doc.add_paragraph(f"Summary: {rendered_visual.get('summary', '')}")

    if rendered_visual.get("mermaid"):
        doc.add_heading("Mermaid Diagram", level=2)
        doc.add_paragraph(rendered_visual["mermaid"])

    if rendered_visual.get("chart_payload"):
        doc.add_heading("Chart Payload", level=2)
        doc.add_paragraph(json.dumps(rendered_visual["chart_payload"], indent=2))

    if rendered_visual.get("table"):
        doc.add_heading("Table Data", level=2)
        doc.add_paragraph(json.dumps(rendered_visual["table"], indent=2))

    if rendered_visual.get("timeline"):
        doc.add_heading("Timeline", level=2)
        doc.add_paragraph(json.dumps(rendered_visual["timeline"], indent=2))

    doc.add_heading("Raw Visual Data", level=2)
    doc.add_paragraph(json.dumps(visual_data, indent=2))

    doc.add_heading("Sources", level=2)
    for source in sources:
        doc.add_paragraph(
            f"{source.get('document_name')} | Page: {source.get('page_number')} | Chunk: {source.get('chunk_id')}"
        )

    doc.save(file_path)
    return file_path