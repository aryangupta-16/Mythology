import enum
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, Index, Text, Uuid, func, text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class NodeType(str, enum.Enum):
    """Mirrors the `node_type` Postgres enum from schema.sql."""

    deity = "deity"
    story = "story"
    festival = "festival"
    practice = "practice"
    concept = "concept"
    text = "text"
    verse = "verse"
    temple = "temple"


class Node(Base):
    """The polymorphic `nodes` table. Every browsable entity gets one row here."""

    __tablename__ = "nodes"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, server_default=text("gen_random_uuid()")
    )
    node_type: Mapped[NodeType] = mapped_column(
        Enum(NodeType, name="node_type"), nullable=False
    )
    slug: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    subtitle: Mapped[str | None] = mapped_column(Text)
    summary: Mapped[str | None] = mapped_column(Text)
    is_published: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("false")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    __table_args__ = (
        Index("idx_nodes_type", "node_type"),
        Index("idx_nodes_published", "is_published"),
    )