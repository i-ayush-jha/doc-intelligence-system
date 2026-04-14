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
        slide_content_parts = []
        speaker_notes = ""

        for shape in slide.shapes:
            shape_texts = extract_text_from_shape(shape)
            slide_content_parts.extend(shape_texts)

        try:
            if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
                notes_text = slide.notes_slide.notes_text_frame.text.strip()
                if notes_text:
                    speaker_notes = notes_text
        except Exception:
            speaker_notes = ""

        visible_text = "\n".join([text for text in slide_content_parts if text.strip()]).strip()

        combined_parts = []
        if visible_text:
            combined_parts.append(f"Slide Content:\n{visible_text}")
        if speaker_notes:
            combined_parts.append(f"Speaker Notes:\n{speaker_notes}")

        combined_text = "\n\n".join(combined_parts).strip()

        if combined_text:
            slides_data.append({
                "page_number": index,
                "source_label": f"Slide {index}",
                "text": combined_text,
                "slide_content": visible_text,
                "speaker_notes": speaker_notes,
                "content_type": "pptx_slide"
            })

    full_text = "\n\n".join([slide["text"] for slide in slides_data])

    return {
        "type": "pptx",
        "content": full_text,
        "pages": slides_data
    }