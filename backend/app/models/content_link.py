import uuid
from datetime import datetime

from sqlalchemy import (CheckConstraint, DateTime, ForeignKey, Index,
                        Text, Uuid, UniqueConstraint, func, text)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.node import Node


class ContentLink(Base):
    """Directed edge in the content graph, stored in one direction only."""

    __tablename__ = "content_links"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, server_default=text("gen_random_uuid()")
    )
    source_node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), nullable=False
    )
    target_node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), nullable=False
    )
    relation_label: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    source: Mapped[Node] = relationship(foreign_keys=[source_node_id], backref="outgoing_links")
    target: Mapped[Node] = relationship(foreign_keys=[target_node_id], backref="incoming_links")

    __table_args__ = (
        CheckConstraint("source_node_id <> target_node_id", name="no_self_link"),
        UniqueConstraint("source_node_id", "target_node_id", "relation_label"),
        Index("idx_links_source", "source_node_id"),
        Index("idx_links_target", "target_node_id"),
    )