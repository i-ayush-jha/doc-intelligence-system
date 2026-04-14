from fastapi import FastAPI
from app.routes import upload, process, chat, summary, quiz, visuals, render, export

app = FastAPI(title="Doc Intelligence System - Phase 4")

app.include_router(upload.router, tags=["Upload"])
app.include_router(process.router, tags=["Processing"])
app.include_router(chat.router, tags=["Chat"])
app.include_router(summary.router, tags=["Summary"])
app.include_router(quiz.router, tags=["Quiz"])
app.include_router(visuals.router, tags=["Visual Insights"])
app.include_router(render.router, tags=["Render"])
app.include_router(export.router, tags=["Export"])


@app.get("/")
def home():
    return {"message": "Doc Intelligence System running successfully"}