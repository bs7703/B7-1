from fastapi import APIRouter

router = APIRouter(prefix="/api", tags=["ops"])


@router.get("/health")
def health():
    return {"success": True, "data": {"status": "ok"}, "error": None}
