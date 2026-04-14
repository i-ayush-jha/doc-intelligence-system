import os
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.config import UPLOAD_DIR
from app.routes.parse import parse_file
from app.services.normalizer import normalize
from app.services.chunker import chunk_document
from app.services.vector_store import vector_store

router = APIRouter()


@router.post("/process-file")
async def process_file(file: UploadFile = File(...)):
    try:
        file_path = os.path.join(UPLOAD_DIR, file.filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        parsed = parse_file(file_path)
        normalized = normalize(parsed, file.filename)
        chunks = chunk_document(normalized)
        stored_count = vector_store.add_chunks(chunks)

        return {
            "message": "File processed successfully",
            "file_name": file.filename,
            "document_type": normalized["document_type"],
            "total_pages": len(normalized["pages"]),
            "total_chunks": len(chunks),
            "new_chunks_added_to_vector_db": stored_count
        }

    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))