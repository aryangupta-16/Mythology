"""REST endpoints for the Phase 3 chat feature.

Separate from GraphQL on purpose: chat is a single-turn request/response
interaction pattern (persist + return), not a queryable object graph, so it
lives on plain REST endpoints.
"""

from __future__ import annotations

import json
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_session
from app.models import Conversation, Message, Node
from app.rag import chat_service
from app.rate_limit import RateLimiter
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    CitationOut,
    ConversationOut,
    ConversationSummaryOut,
    MessageOut,
    RegenerateRequest,
)

router = APIRouter(tags=["chat"])


def get_rag(request: Request) -> chat_service.RagService:
    service = getattr(request.app.state, "rag", None)
    if service is None:
        raise HTTPException(
            status_code=503,
            detail="Chat service is not configured on this server.",
        )
    return service


def _identity(body: ChatRequest) -> str | None:
    """The anonymous identity used for abuse/cost controls: device_id when
    present, else the session_id (a 128-bit UUID), else None."""
    if body.device_id:
        return body.device_id
    if body.session_id is not None:
        return f"session:{body.session_id}"
    return None


def _require_identity(request: Request) -> bool:
    return bool(getattr(request.app.state, "chat_require_identity", True))


def get_limiter(request: Request) -> RateLimiter:
    limiter = getattr(request.app.state, "rate_limiter", None)
    if limiter is None:
        raise HTTPException(
            status_code=503,
            detail="Rate limiter is not configured on this server.",
        )
    return limiter


@router.post("/chat", response_model=ChatResponse)
async def chat(
    body: ChatRequest,
    request: Request,
    rag: chat_service.RagService = Depends(get_rag),
    session: AsyncSession = Depends(get_session),
    limiter: RateLimiter = Depends(get_limiter),
) -> ChatResponse:
    identity = _identity(body)
    if _require_identity(request) and not identity:
        raise HTTPException(
            status_code=400,
            detail="A device_id (or session_id) is required to use chat.",
        )
    if identity:
        status = limiter.allow(identity)
        if not status.allowed:
            retry_after = int(status.retry_after_seconds or 1)
            raise HTTPException(
                status_code=429,
                detail="Chat limit reached for this device. Please try again later.",
                headers={"Retry-After": str(retry_after)},
            )

    try:
        result = await rag.chat(
            session,
            body.message,
            conversation_id=body.conversation_id,
            session_id=body.session_id,
            device_id=body.device_id,
        )
    except chat_service.ConversationNotFound as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except Exception:
        # The OpenAI/Tavily calls are wrapped in the service; anything that
        # leaks here is unexpected and should not silently return a 200.
        raise

    return ChatResponse(
        conversation_id=result.conversation_id,
        message=result.message,
        grounded=result.grounded,
        citations=[
            CitationOut(
                node_id=c.node_id,
                slug=c.slug,
                title=c.title,
                node_type=c.node_type,
            )
            for c in result.citations
        ],
        best_similarity=result.best_similarity,
        mode=result.mode,
    )


@router.post("/chat/stream")
async def chat_stream(
    body: ChatRequest,
    request: Request,
    rag: chat_service.RagService = Depends(get_rag),
    session: AsyncSession = Depends(get_session),
    limiter: RateLimiter = Depends(get_limiter),
) -> StreamingResponse:
    """Server-sent-events variant of POST /chat.

    Validation, identity, and rate limiting all happen *before* the stream
    starts, so 400/404/429 mean the same thing on both endpoints. The stream
    then emits:

      event: delta  -> {"text": "...<token>..."}
      event: done   -> {conversation_id, grounded, citations,
                        best_similarity, mode}

    A failed stream (after it started) emits ``event: error`` instead of the
    ``done`` event. Every answer is persisted exactly once, on ``done``.
    """
    identity = _identity(body)
    if _require_identity(request) and not identity:
        raise HTTPException(
            status_code=400,
            detail="A device_id (or session_id) is required to use chat.",
        )
    if identity:
        status = limiter.allow(identity)
        if not status.allowed:
            retry_after = int(status.retry_after_seconds or 1)
            raise HTTPException(
                status_code=429,
                detail="Chat limit reached for this device. Please try again later.",
                headers={"Retry-After": str(retry_after)},
            )

    try:
        prepared = await rag.prepare_turn(
            session,
            body.message,
            conversation_id=body.conversation_id,
            session_id=body.session_id,
            device_id=body.device_id,
        )
    except chat_service.ConversationNotFound as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    async def event_gen():
        collected: list[str] = []
        try:
            async for event in rag.stream_answer(prepared):
                yield _sse("delta", {"text": event["text"]})
                collected.append(event["text"])
            result = await rag.finish_turn(session, prepared, "".join(collected))
            yield _sse(
                "done",
                {
                    "conversation_id": str(result.conversation_id),
                    "grounded": result.grounded,
                    "citations": [
                        {
                            "node_id": str(c.node_id),
                            "slug": c.slug,
                            "title": c.title,
                            "node_type": c.node_type,
                        }
                        for c in result.citations
                    ],
                    "best_similarity": result.best_similarity,
                    "mode": result.mode,
                },
            )
        except Exception as exc:
            yield _sse("error", {"detail": f"{exc.__class__.__name__}: {exc}"})

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, default=str)}\n\n"


@router.post("/conversations/{conversation_id}/regenerate", response_model=ChatResponse)
async def regenerate_answer(
    conversation_id: uuid.UUID,
    body: RegenerateRequest,
    request: Request,
    rag: chat_service.RagService = Depends(get_rag),
    session: AsyncSession = Depends(get_session),
    limiter: RateLimiter = Depends(get_limiter),
) -> ChatResponse:
    """Re-answer the conversation's last question: the previous user+assistant
    exchange is replaced (not duplicated) by a freshly computed answer. Identity
    and rate limiting behave exactly like POST /chat so abuse can't bypass the
    budget by regenerating."""
    identity = body.device_id or (f"session:{body.session_id}" if body.session_id else None)
    if _require_identity(request) and not identity:
        raise HTTPException(
            status_code=400,
            detail="A device_id (or session_id) is required to use chat.",
        )
    if identity:
        status = limiter.allow(identity)
        if not status.allowed:
            retry_after = int(status.retry_after_seconds or 1)
            raise HTTPException(
                status_code=429,
                detail="Chat limit reached for this device. Please try again later.",
                headers={"Retry-After": str(retry_after)},
            )

    try:
        user_question = await rag.prune_last_turn(session, conversation_id)
        prepared = await rag.prepare_turn(session, user_question, conversation_id=conversation_id)
        answer = await rag.complete_prepared(prepared)
        result = await rag.finish_turn(session, prepared, answer)
    except chat_service.ConversationNotFound as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except chat_service.RegenerateError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except Exception:
        raise

    return ChatResponse(
        conversation_id=result.conversation_id,
        message=result.message,
        grounded=result.grounded,
        citations=[
            CitationOut(
                node_id=c.node_id,
                slug=c.slug,
                title=c.title,
                node_type=c.node_type,
            )
            for c in result.citations
        ],
        best_similarity=result.best_similarity,
        mode=result.mode,
    )


@router.get("/conversations", response_model=list[ConversationSummaryOut])
async def list_conversations(
    device_id: str,
    session: AsyncSession = Depends(get_session),
) -> list[ConversationSummaryOut]:
    """Conversation history for an anonymous device: newest last-activity
    first, each row carrying its message count and last message preview."""
    conversations = (
        await session.execute(
            select(Conversation).where(Conversation.device_id == device_id)
        )
    ).scalars().all()
    if not conversations:
        return []

    ids = [c.id for c in conversations]
    rows = (
        await session.execute(
            select(Message)
            .where(Message.conversation_id.in_(ids))
            .order_by(Message.conversation_id, Message.created_at.desc())
        )
    ).scalars().all()

    count_by_conv: dict[uuid.UUID, int] = {}
    last_by_conv: dict[uuid.UUID, tuple[str, str, datetime]] = {}
    for m in rows:
        count_by_conv[m.conversation_id] = count_by_conv.get(m.conversation_id, 0) + 1
        # Rows are ordered per-conversation by created_at DESC, so the first
        # message seen for a conversation is its most recent.
        if m.conversation_id not in last_by_conv:
            last_by_conv[m.conversation_id] = (m.role.value, m.content, m.created_at)

    by_id = {c.id: c for c in conversations}
    return sorted(
        (
            ConversationSummaryOut(
                id=c.id,
                created_at=c.created_at,
                updated_at=c.updated_at,
                message_count=count_by_conv.get(c.id, 0),
                last_message=last_by_conv.get(c.id, ("", "", c.created_at))[1],
                last_message_role=last_by_conv.get(c.id, ("", "", c.created_at))[0],
            )
            for c in conversations
        ),
        key=lambda s: last_by_conv[s.id][2],
        reverse=True,
    )


@router.get("/conversations/{conversation_id}", response_model=ConversationOut)
async def get_conversation(
    conversation_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
) -> ConversationOut:
    conversation = (
        await session.execute(select(Conversation).where(Conversation.id == conversation_id))
    ).scalars().first()
    if conversation is None:
        raise HTTPException(status_code=404, detail="conversation not found")

    messages = (
        await session.execute(
            select(Message)
            .where(Message.conversation_id == conversation.id)
            .order_by(Message.created_at)
        )
    ).scalars().all()

    # Resolve every cited node id for the conversation in ONE batched query
    # (avoiding an N+1 round-trip per citation), then map id -> enriched
    # citation so each message can carry the same shape POST /chat returns.
    cited_ids = {
        node_id
        for m in messages
        for node_id in (m.cited_node_ids or [])
    }
    citation_by_id: dict[uuid.UUID, CitationOut] = {}
    if cited_ids:
        nodes = (
            await session.execute(select(Node).where(Node.id.in_(cited_ids)))
        ).scalars().all()
        citation_by_id = {
            n.id: CitationOut(
                node_id=n.id,
                slug=n.slug,
                title=n.title,
                node_type=n.node_type.value,
            )
            for n in nodes
        }

    return ConversationOut(
        id=conversation.id,
        session_id=conversation.session_id,
        messages=[
            MessageOut(
                id=m.id,
                role=m.role.value,
                content=m.content,
                grounded=m.grounded,
                cited_node_ids=list(m.cited_node_ids or []),
                citations=[
                    citation_by_id[cid]
                    for cid in (m.cited_node_ids or [])
                    if cid in citation_by_id
                ],
                created_at=m.created_at,
            )
            for m in messages
        ],
    )


@router.delete("/conversations/{conversation_id}", status_code=204)
async def delete_conversation(
    conversation_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
) -> Response:
    """Delete a conversation and all of its messages (cascade). Supports the
    app's "clear history" / privacy requirement — there is no account, so
    deletion is keyed on the anonymous conversation id alone."""
    conversation = (
        await session.execute(select(Conversation).where(Conversation.id == conversation_id))
    ).scalars().first()
    if conversation is None:
        raise HTTPException(status_code=404, detail="conversation not found")

    await session.delete(conversation)
    await session.commit()
    return Response(status_code=204)