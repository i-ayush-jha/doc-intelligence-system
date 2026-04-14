from fastapi import FastAPI
from app.routes import upload, process, chat

app = FastAPI(title="Doc Intelligence System - Phase 2")

app.include_router(upload.router, tags=["Upload"])
app.include_router(process.router, tags=["Processing"])
app.include_router(chat.router, tags=["Chat"])


@app.get("/")
def home():
    return {"message": "Doc Intelligence System running successfully"}