from fastapi import FastAPI
from app.routes import upload

app = FastAPI(title="Doc Intelligence System")

app.include_router(upload.router)

@app.get("/")
def home():
    return {"message": "System Running"}