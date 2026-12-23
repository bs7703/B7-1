from fastapi import APIRouter, Depends

from app.api.deps import (
    get_ai_service,
    get_chat_repository,
    get_current_user,
    get_request_id,
    verify_origin,
)
from app.schemas.chat import Chat, ChatRequest
from app.schemas.common import SuccessResponse
from app.services import chat_service

router = APIRouter(prefix="/api", tags=["chat"], dependencies=[Depends(verify_origin)])


@router.post("/chat", response_model=SuccessResponse[Chat])
def send_question(
    body: ChatRequest,
    user=Depends(get_current_user),
    chats=Depends(get_chat_repository),
    ai=Depends(get_ai_service),
    request_id: str = Depends(get_request_id),
):
    chat = chat_service.send_question(chats, ai, user.id, body.question, request_id)
    data = Chat(
        chat_id=chat.id, question=chat.question, answer=chat.answer, created_at=chat.created_at
    )
    return SuccessResponse(data=data)
