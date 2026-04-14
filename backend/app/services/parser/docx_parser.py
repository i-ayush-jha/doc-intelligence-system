from docx import Document


def parse_docx(file_path: str):
    doc = Document(file_path)
    paragraphs = [para.text.strip() for para in doc.paragraphs if para.text.strip()]
    full_text = "\n".join(paragraphs)

    return {
        "type": "docx",
        "content": full_text,
        "pages": [{"page_number": 1, "text": full_text}]
    }