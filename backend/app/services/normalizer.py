def normalize(parsed_data: dict, filename: str):
    normalized_pages = []

    for page in parsed_data.get("pages", []):
        normalized_pages.append({
            "page_number": page["page_number"],
            "source_label": page.get("source_label", f"Page {page['page_number']}"),
            "text": page["text"],
            "content_type": page.get("content_type", parsed_data.get("type", "unknown")),
            "slide_content": page.get("slide_content", ""),
            "speaker_notes": page.get("speaker_notes", "")
        })

    return {
        "document_name": filename,
        "document_type": parsed_data.get("type", "unknown"),
        "full_text": parsed_data.get("content", ""),
        "pages": normalized_pages
    }