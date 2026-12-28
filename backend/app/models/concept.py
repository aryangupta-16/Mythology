import uuid

from sqlalchemy import ForeignKey, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.node import Node


class Concept(Base):
    """A teaching/concept such as Dharma, Karma, or Moksha."""

    __tablename__ = "concepts"

    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), primary_key=True
    )
    description: Mapped[str | None] = mapped_column(Text)

    node: Mapped[Node] = relationship(backref="concept_detail")