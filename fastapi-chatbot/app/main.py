from fastapi import FastAPI

from app.api.errors import register_exception_handlers
from app.api.routers.auth import router as auth_router
from app.api.routers.chat import router as chat_router
from app.api.routers.health import router as health_router
from app.api.routers.history import router as history_router

app = FastAPI(
    title="FastAPI Chatbot",
    version="0.1.1",
    description="Team skeleton — API contracts are finalized in docs/api-contracts.",
)

register_exception_handlers(app)
app.include_router(health_router)
app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(history_router)


@app.get("/")
def root():
    return {"success": True, "data": {"status": "team-skeleton"}, "error": None}
