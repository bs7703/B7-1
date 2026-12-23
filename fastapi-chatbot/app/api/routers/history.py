from fastapi import APIRouter, Depends, Query

from app.api.deps import get_chat_repository, get_current_user
from app.schemas.chat import Chat
from app.schemas.common import SuccessResponse
from app.schemas.history import ChatHistory
from app.services import chat_service

router = APIRouter(prefix="/api", tags=["history"])


@router.get("/me/chats", response_model=SuccessResponse[ChatHistory])
def list_my_chats(
    limit: int = Query(default=20, ge=1, le=100),
    before_id: int | None = Query(default=None, ge=1),
    user=Depends(get_current_user),
    chats=Depends(get_chat_repository),
):
    # 사용자 ID는 요청이 아닌 인증 세션에서만 가져온다.
    rows, next_cursor = chat_service.list_chats(chats, user.id, limit, before_id)
    items = [
        Chat(chat_id=c.id, question=c.question, answer=c.answer, created_at=c.created_at)
        for c in rows
    ]
    return SuccessResponse(data=ChatHistory(items=items, next_cursor=next_cursor))
