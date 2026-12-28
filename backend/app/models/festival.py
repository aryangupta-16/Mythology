import uuid

from sqlalchemy import ForeignKey, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.node import Node


class Festival(Base):
    """A festival/observance."""

    __tablename__ = "festivals"

    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), primary_key=True
    )
    significance: Mapped[str | None] = mapped_column(Text)
    calendar_rule: Mapped[str | None] = mapped_column(Text)
    region: Mapped[str | None] = mapped_column(Text)

    node: Mapped[Node] = relationship(backref="festival_detail")