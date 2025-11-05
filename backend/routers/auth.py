from fastapi import APIRouter

router = APIRouter(prefix="/auth", tags=["auth"])

@router.get("/test")
async def test_auth():
    return {"message": "Auth endpoint is working"}