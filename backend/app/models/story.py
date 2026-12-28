import uuid

from sqlalchemy import ForeignKey, Integer, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.node import Node


class Story(Base):
    """A story/re-telling. Optionally tied to a source text."""

    __tablename__ = "stories"

    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), primary_key=True
    )
    source_text_node_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("texts.node_id")
    )
    body: Mapped[str | None] = mapped_column(Text)
    sequence_number: Mapped[int | None] = mapped_column(Integer)

    node: Mapped[Node] = relationship(backref="story_detail")