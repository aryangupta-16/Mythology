import uuid

from sqlalchemy import ForeignKey, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.node import Node


class Temple(Base):
    """Detail row for nodes of type 'temple' — a sacred site (a temple, shrine,
    or legendary pilgrimage place). ``location`` is the site's city/region,
    ``temple_type`` a short editorial classification ("Jyotirlinga",
    "Shakti Peetha", "Ashtavinayaka", ...), and ``description`` the main prose."""

    __tablename__ = "temples"

    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), primary_key=True
    )
    location: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str | None] = mapped_column(Text)
    temple_type: Mapped[str | None] = mapped_column(Text)

    node: Mapped[Node] = relationship(backref="temple_detail")