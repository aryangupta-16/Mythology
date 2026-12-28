import uuid

from sqlalchemy import ForeignKey, Text, Uuid, text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.node import Node


class Deity(Base):
    """Detail row for nodes of type 'deity'."""

    __tablename__ = "deities"

    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), primary_key=True
    )
    description: Mapped[str | None] = mapped_column(Text)
    domain: Mapped[str | None] = mapped_column(Text)
    aliases: Mapped[list[str] | None] = mapped_column(
        ARRAY(Text), server_default=text("'{}'")
    )
    primary_mantra: Mapped[str | None] = mapped_column(Text)
    family: Mapped[str | None] = mapped_column(Text)
    iconography: Mapped[str | None] = mapped_column(Text)
    forms: Mapped[str | None] = mapped_column(Text)
    temples: Mapped[str | None] = mapped_column(Text)

    node: Mapped[Node] = relationship(backref="deity_detail")