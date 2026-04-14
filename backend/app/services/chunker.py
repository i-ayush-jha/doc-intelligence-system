from typing import List, Dict


def chunk_text(text: str, chunk_size: int = 700, overlap: int = 100) -> List[str]:
    text = text.strip()
    if not text:
        return []

    chunks = []
    start = 0
    text_length = len(text)

    while start < text_length:
        end = min(start + chunk_size, text_length)
        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end == text_length:
            break

        start = end - overlap

    return chunks


def chunk_document(normalized_doc: Dict) -> List[Dict]:
    all_chunks = []

    for page in normalized_doc.get("pages", []):
        page_number = page["page_number"]
        source_label = page.get("source_label", f"Page {page_number}")
        page_text = page["text"]
        content_type = page.get("content_type", normalized_doc["document_type"])
        slide_content = page.get("slide_content", "")
        speaker_notes = page.get("speaker_notes", "")

        page_chunks = chunk_text(page_text)

        for idx, chunk in enumerate(page_chunks):
            all_chunks.append({
                "chunk_id": f"{normalized_doc['document_name']}_page{page_number}_chunk{idx}",
                "document_name": normalized_doc["document_name"],
                "document_type": normalized_doc["document_type"],
                "page_number": page_number,
                "source_label": source_label,
                "content_type": content_type,
                "chunk_index": idx,
                "slide_content": slide_content,
                "speaker_notes": speaker_notes,
                "text": chunk
            })

    return all_chunks