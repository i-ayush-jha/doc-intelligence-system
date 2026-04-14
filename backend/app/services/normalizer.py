def normalize(parsed_data: dict, filename: str):
    normalized_pages = []

    for page in parsed_data.get("pages", []):
        normalized_pages.append({
            "page_number": page["page_number"],
            "text": page["text"]
        })

    return {
        "document_name": filename,
        "document_type": parsed_data.get("type", "unknown"),
        "full_text": parsed_data.get("content", ""),
        "pages": normalized_pages
    }