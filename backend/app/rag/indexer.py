"""Build (or rebuild) vectors for all published nodes.

Usage:
    python -m app.rag.indexer

This re-runnable indexer walks every published node, extracts its content
(chunking.py), embeds the concatenated chunk texts in batches, and replaces
that node's rows in ``chunks`` — delete-then-insert keyed on ``(node_id,
chunk_index)``. Re-running therefore updates embeddings/content for changed
nodes and drops stale chunks for removed content, without duplicating rows.

Requires ``OPENAI_API_KEY`` (see .env / README).
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import SessionLocal
from app.models import (
    Chunk,
    Concept,
    Deity,
    Festival,
    Node,
    Practice,
    Story,
    Temple,
    Text,
    TextUnit,
)
from app.rag.chunking import build_chunk_texts
from app.rag.embeddings import OpenAIEmbedder

# node_type -> detail model for content extraction
_DETAIL_MODELS = {
    "deity": Deity,
    "text": Text,
    "story": Story,
    "festival": Festival,
    "practice": Practice,
    "concept": Concept,
    "temple": Temple,
    "verse": TextUnit,
}


@dataclass
class IndexReport:
    nodes_indexed: int = 0
    chunks_stored: int = 0
    nodes_skipped: list[str] = field(default_factory=list)

    def lines(self) -> list[str]:
        out = [
            "Indexer run complete:",
            f"  nodes indexed: {self.nodes_indexed}",
            f"  chunks stored: {self.chunks_stored}",
        ]
        if self.nodes_skipped:
            out.append(f"  nodes skipped (no content): {len(self.nodes_skipped)}")
            out.extend(f"    - {slug}" for slug in self.nodes_skipped[:20])
        else:
            out.append("  nodes skipped: (none — every published node indexed)")
        return out


async def _load_detail_rows(session: AsyncSession, nodes: list[Node]) -> dict[object, dict]:
    """{node_id: detail_row} for every node, batched per node type."""
    out: dict[object, dict] = {}
    for node_type, model in _DETAIL_MODELS.items():
        ids = [n.id for n in nodes if n.node_type.value == node_type]
        if not ids:
            continue
        rows = (await session.execute(select(model).where(model.node_id.in_(ids)))).scalars().all()
        out.update({r.node_id: r for r in rows})
    return out


async def run_indexer(session: AsyncSession, embedder) -> IndexReport:
    report = IndexReport()
    nodes = (
        (await session.execute(select(Node).where(Node.is_published.is_(True)))).scalars().all()
    )
    details = await _load_detail_rows(session, nodes)

    # (node, chunk_text) pairs so we can embed the whole corpus in one batched
    # call and group results back to nodes afterwards.
    pairs: list[tuple[Node, str]] = []
    for node in nodes:
        detail = details.get(node.id)
        chunk_texts = build_chunk_texts(node, detail) if detail is not None else []
        if not chunk_texts:
            report.nodes_skipped.append(node.slug)
            continue
        pairs.extend((node, piece) for piece in chunk_texts)
        report.nodes_indexed += 1

    vectors = await embedder.embed([text for _, text in pairs])

    counters: dict[object, int] = {}
    for (node, chunk_text), embedding in zip(pairs, vectors):
        idx = counters.get(node.id, 0)
        if idx == 0:
            # First chunk for this node: drop any stale rows so the index is
            # exactly what the current content produces (re-runnable).
            await session.execute(delete(Chunk).where(Chunk.node_id == node.id))
        counters[node.id] = idx + 1
        session.add(
            Chunk(
                node_id=node.id,
                chunk_index=idx,
                chunk_text=chunk_text,
                embedding=embedding,
            )
        )
        report.chunks_stored += 1

    await session.commit()
    return report


async def main() -> None:
    embedder = OpenAIEmbedder()
    async with SessionLocal() as session:
        report = await run_indexer(session, embedder)
    print("\n".join(report.lines()))


if __name__ == "__main__":
    asyncio.run(main())