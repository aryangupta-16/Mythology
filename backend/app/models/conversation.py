"""Conversation + message persistence for the Phase 3 chat (new tables,
separate from the Phase 2 content model)."""

import enum
import uuid
from datetime import datetime

from sqlalchemy import (Index, Uuid, func, text)
from sqlalchemy import DateTime, Boolean, ForeignKey, Text
from sqlalchemy import Enum as SAEnum
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class MessageRole(str, enum.Enum):
    """Role of a chat message. Mirrors the `message_role` Postgres enum."""

    user = "user"
    assistant = "assistant"


class Conversation(Base):
    """A multi-turn chat conversation. ``session_id`` is a client-generated
    session UUID (there is no user/auth system in v1), allowing a frontend to
    resume a conversation without any server-side identity. ``device_id`` is an
    optional device-level identifier used for anonymous abuse/cost controls."""

    __tablename__ = "conversations"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, server_default=text("gen_random_uuid()")
    )
    session_id: Mapped[uuid.UUID] = mapped_column(Uuid, nullable=False)
    device_id: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    messages: Mapped[list["Message"]] = relationship(
        back_populates="conversation",
        order_by="Message.created_at",
        cascade="all, delete-orphan",
    )

    __table_args__ = (Index("idx_conversations_session", "session_id"),)


class Message(Base):
    """A single message in a conversation.

    Assistant messages record their grounding: ``grounded`` is True when the
    answer was produced from app content retrieval (vs. a general-knowledge /
    web-search fallback), and ``cited_node_ids`` holds the node ids whose
    chunks (or content-graph neighbors) fed the context. User messages keep the
    default (grounded=False, empty citations).
    """

    __tablename__ = "messages"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, server_default=text("gen_random_uuid()")
    )
    conversation_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("conversations.id", ondelete="CASCADE"), nullable=False
    )
    role: Mapped[MessageRole] = mapped_column(
        SAEnum(MessageRole, name="message_role"), nullable=False
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)
    grounded: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("false")
    )
    cited_node_ids: Mapped[list[uuid.UUID]] = mapped_column(
        ARRAY(Uuid), nullable=False, server_default=text("'{}'")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    conversation: Mapped[Conversation] = relationship(back_populates="messages")

    __table_args__ = (Index("idx_messages_conversation", "conversation_id", "created_at"),)