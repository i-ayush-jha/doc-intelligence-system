from pptx import Presentation


def extract_text_from_shape(shape):
    texts = []

    if hasattr(shape, "text") and shape.text:
        text = shape.text.strip()
        if text:
            texts.append(text)

    if hasattr(shape, "table"):
        try:
            table = shape.table
            for row in table.rows:
                row_values = []
                for cell in row.cells:
                    cell_text = cell.text.strip()
                    row_values.append(cell_text)
                row_text = " | ".join(row_values).strip()
                if row_text:
                    texts.append(row_text)
        except Exception:
            pass

    return texts


def parse_pptx(file_path: str):
    prs = Presentation(file_path)
    slides_data = []

    for index, slide in enumerate(prs.slides, start=1):
        slide_text_parts = []

        for shape in slide.shapes:
            shape_texts = extract_text_from_shape(shape)
            slide_text_parts.extend(shape_texts)

        notes_text = ""
        try:
            if slide.has_notes_slide:
                notes_text = slide.notes_slide.notes_text_frame.text.strip()
                if notes_text:
                    slide_text_parts.append(f"Speaker Notes: {notes_text}")
        except Exception:
            pass

        slide_text = "\n".join([text for text in slide_text_parts if text.strip()])

        if slide_text.strip():
            slides_data.append({
                "page_number": index,
                "text": slide_text.strip()
            })

    full_text = "\n\n".join([slide["text"] for slide in slides_data])

    return {
        "type": "pptx",
        "content": full_text,
        "pages": slides_data
    }