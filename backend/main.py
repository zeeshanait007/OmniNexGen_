# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import auth, healthcare, admin

app = FastAPI(title="OmniNexGen Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"]
)

app.include_router(auth.router)
app.include_router(healthcare.router)
app.include_router(admin.router)

@app.get("/")
async def root():
    return {"message": "Welcome to OmniNexGen Backend"}