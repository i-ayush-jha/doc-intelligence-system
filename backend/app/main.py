from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import upload, process, chat, summary, quiz, visuals, render, export, storyboard, video

app = FastAPI(title="Doc Intelligence System - Rich UX + Video Package")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, tags=["Upload"])
app.include_router(process.router, tags=["Processing"])
app.include_router(chat.router, tags=["Chat"])
app.include_router(summary.router, tags=["Summary"])
app.include_router(quiz.router, tags=["Quiz"])
app.include_router(visuals.router, tags=["Visual Insights"])
app.include_router(render.router, tags=["Render"])
app.include_router(export.router, tags=["Export"])
app.include_router(storyboard.router, tags=["Storyboard"])
app.include_router(video.router, tags=["Video"])


@app.get("/")
def home():
    return {"message": "Doc Intelligence System running successfully"}