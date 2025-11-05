from fastapi import APIRouter

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/test")
async def test_admin():
    return {"message": "Admin endpoint is working"}