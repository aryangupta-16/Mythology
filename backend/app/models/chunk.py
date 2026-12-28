import uuid
from datetime import datetime

from pgvector.sqlalchemy import Vector
from sqlalchemy import (DateTime, ForeignKey, Index, Integer, Text, Uuid,
                        UniqueConstraint, func, text)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Chunk(Base):
    """Chunked + embedded content for the Phase 3 RAG chatbot.

    Present now (per schema.sql) but unused in Phase 2.
    """

    __tablename__ = "chunks"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, server_default=text("gen_random_uuid()")
    )
    node_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("nodes.id", ondelete="CASCADE"), nullable=False
    )
    chunk_index: Mapped[int] = mapped_column(Integer, nullable=False)
    chunk_text: Mapped[str] = mapped_column(Text, nullable=False)
    embedding: Mapped[list[float] | None] = mapped_column(Vector(1536))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint("node_id", "chunk_index"),
        Index("idx_chunks_node", "node_id"),
        Index(
            "idx_chunks_embedding",
            "embedding",
            postgresql_using="hnsw",
            postgresql_ops={"embedding": "vector_cosine_ops"},
        ),
    )