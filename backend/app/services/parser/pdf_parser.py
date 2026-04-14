import fitz


def parse_pdf(file_path: str):
    doc = fitz.open(file_path)
    pages = []

    for i, page in enumerate(doc):
        text = page.get_text("text")
        if text and text.strip():
            pages.append({
                "page_number": i + 1,
                "text": text.strip()
            })

    full_text = "\n\n".join([p["text"] for p in pages])

    return {
        "type": "pdf",
        "content": full_text,
        "pages": pages
    }