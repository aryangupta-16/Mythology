import enum
import uuid

from sqlalchemy import Enum, ForeignKey, Index, Integer, Uuid
from sqlalchemy import Text as SA_Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.node import Node


class TextType(str, enum.Enum):
    """Mirrors the `text_type` Postgres enum from schema.sql."""

    gita = "gita"
    itihasa = "itihasa"
    purana = "purana"
    upanishad = "upanishad"
    other = "other"


class VerseUnitType(str, enum.Enum):
    """Mirrors the `verse_unit_type` Postgres enum from schema.sql."""

    chapter = "chapter"
    section = "section"
    verse = "verse"


class Text(Base):
    """A whole scripture work, e.g. the Bhagavad Gita or the Mahabharata."""

    __tablename__ = "texts"

    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), primary_key=True
    )
    text_type: Mapped[TextType] = mapped_column(
        Enum(TextType, name="text_type"), nullable=False
    )
    description: Mapped[str | None] = mapped_column(SA_Text)

    node: Mapped[Node] = relationship(backref="text_detail")


class TextUnit(Base):
    """A verse/chapter/section within a text. Also a node (node_type='verse')."""

    __tablename__ = "text_units"

    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), primary_key=True
    )
    text_node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("texts.node_id", ondelete="CASCADE"), nullable=False
    )
    parent_unit_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("text_units.node_id", ondelete="CASCADE")
    )
    unit_type: Mapped[VerseUnitType] = mapped_column(
        Enum(VerseUnitType, name="verse_unit_type"), nullable=False
    )
    sequence_number: Mapped[int] = mapped_column(Integer, nullable=False)
    # Original-language (Sanskrit/Devanagari) text, where available, for the
    # "hear this verse" audio feature. Nulls fall back to the translation.
    text_content: Mapped[str | None] = mapped_column(SA_Text)
    translation: Mapped[str | None] = mapped_column(SA_Text)
    commentary: Mapped[str | None] = mapped_column(SA_Text)
    source_attribution: Mapped[str | None] = mapped_column(SA_Text)

    node: Mapped[Node] = relationship(backref="text_unit_detail")
    text: Mapped[Text] = relationship(backref="units")

    __table_args__ = (
        Index("idx_text_units_text", "text_node_id"),
        Index("idx_text_units_parent", "parent_unit_id"),
        Index(
            "idx_text_units_order",
            "text_node_id",
            "parent_unit_id",
            "sequence_number",
            unique=True,
        ),
    )