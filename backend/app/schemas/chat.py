"""Pydantic request/response models for the chat REST endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ChatRequest(BaseModel):
    """Body of ``POST /chat``. ``conversation_id`` is optional: omit it (and
    optionally pass ``session_id``) to start a new conversation. Provide
    ``device_id`` (or at minimum ``session_id``) so the anonymous abuse/cost
    controls can identify the caller; requests with no identity are rejected
    when ``chat_require_identity`` is on."""

    message: str = Field(min_length=1, max_length=4000)
    conversation_id: Optional[uuid.UUID] = None
    session_id: Optional[uuid.UUID] = None
    device_id: Optional[str] = Field(default=None, max_length=128)

    model_config = ConfigDict(extra="forbid")


class RegenerateRequest(BaseModel):
    """Identity for ``POST /conversations/{id}/regenerate`` (the conversation
    lives in the path; identity still gates rate limits)."""

    session_id: Optional[uuid.UUID] = None
    device_id: Optional[str] = Field(default=None, max_length=128)

    model_config = ConfigDict(extra="forbid")


class CitationOut(BaseModel):
    """A node the assistant grounded its answer in."""

    node_id: uuid.UUID
    slug: str
    title: str
    node_type: str


class ChatResponse(BaseModel):
    """Response of ``POST /chat``.

    ``grounded`` is the structured flag the frontend uses to visually
    distinguish app-sourced answers (True) from general-knowledge / web
    answers (False). ``message`` also self-labels general-knowledge content.
    """

    conversation_id: uuid.UUID
    message: str
    grounded: bool
    citations: list[CitationOut] = Field(default_factory=list)
    best_similarity: float = 0.0
    mode: str = "factual"


class MessageOut(BaseModel):
    id: uuid.UUID
    role: str
    content: str
    grounded: bool
    cited_node_ids: list[uuid.UUID]
    # Enriched citations (same shape POST /chat returns), resolved at read time
    # from `cited_node_ids` so reloaded history can render tappable chips.
    citations: list[CitationOut] = Field(default_factory=list)
    created_at: datetime


class ConversationOut(BaseModel):
    id: uuid.UUID
    session_id: uuid.UUID
    messages: list[MessageOut] = Field(default_factory=list)


class ConversationSummaryOut(BaseModel):
    """One row of the conversation-history list (``GET /conversations``)."""

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    message_count: int
    last_message: str
    last_message_role: str