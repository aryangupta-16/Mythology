"""Retrieval: pgvector similarity search plus content-graph enrichment.

The retrieval pipeline is two-stage:

1. **Vector search** — embed the query, run a cosine-similarity search over
   ``chunks`` (pgvector ``<=>``), keep the top-N above a relevance threshold.
2. **Content-graph enrichment** — for every retrieved node, pull its directly
   linked nodes via ``content_links`` (both directions, reusing the Phase 2
   service) and fold a summary of those neighbours into the context the LLM
   receives. This is the mechanism that lets an answer about, say, a festival
   automatically "know about" its linked deity, story, and practice — a single
   chunk match alone would not surface that structure.

The result carries the raw hits (with distances), the deduplicated source
nodes, the enriched context blocks, and a ``grounded`` decision made against a
configurable similarity threshold. No LLM is involved here, so the circuit is
independently testable.
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass, field

from pgvector.sqlalchemy import Vector  # noqa: F401  (kept: pgvector typing/registration)
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Chunk, ContentLink, Node
from app.services import content_links


@dataclass
class RetrievedChunk:
    node_id: uuid.UUID
    node_slug: str
    node_title: str
    node_type: str
    chunk_index: int
    text: str
    similarity: float


@dataclass
class Neighbor:
    slug: str
    title: str
    node_type: str
    relation_label: str


@dataclass
class RetrievalResult:
    hits: list[RetrievedChunk] = field(default_factory=list)
    # keyed by node_id -> neighbouring nodes (deduplicated per relation)
    neighbors: dict[uuid.UUID, list[Neighbor]] = field(default_factory=dict)
    best_similarity: float = 0.0
    similarity_threshold: float = 0.0
    grounded: bool = False

    @property
    def source_node_ids(self) -> list[uuid.UUID]:
        seen: set[uuid.UUID] = set()
        ordered: list[uuid.UUID] = []
        for hit in self.hits:
            if hit.node_id not in seen:
                seen.add(hit.node_id)
                ordered.append(hit.node_id)
        return ordered


def _context_block(
    meta: tuple[str, str, str], hits: list[RetrievedChunk], neighbors: list[Neighbor]
) -> str:
    title, slug, node_type = meta
    lines = [
        f"--- Source: {title} (slug: {slug}) [{node_type}] "
        f"similarity {max(h.similarity for h in hits):.3f} ---"
    ]
    lines.extend(f"{h.text}\n" for h in hits)
    if neighbors:
        lines.append("Linked content in this app:")
        lines.extend(
            f"- {n.node_type}: {n.title} (slug: {n.slug}) [{n.relation_label}]"
            for n in neighbors
        )
    return "\n".join(lines)


async def _load_nodes(session: AsyncSession, ids: list[uuid.UUID]) -> list[Node]:
    if not ids:
        return []
    rows = (await session.execute(select(Node).where(Node.id.in_(set(ids))))).scalars().all()
    return list(rows)


async def _load_neighbors(
    session: AsyncSession, node_ids: list[uuid.UUID], max_per_node: int = 8
) -> dict[uuid.UUID, list[Neighbor]]:
    """Linked nodes for each source node (both link directions)."""
    if not node_ids:
        return {}

    links_by_node: dict[uuid.UUID, list[ContentLink]] = {}
    neighbor_ids: set[uuid.UUID] = set()
    for node_id in node_ids:
        links = await content_links.get_links(session, node_id)
        links_by_node[node_id] = links
        for link in links:
            other = link.target_node_id if link.source_node_id == node_id else link.source_node_id
            if other != node_id:
                neighbor_ids.add(other)
    if not neighbor_ids:
        return {}

    rows = (await session.execute(select(Node).where(Node.id.in_(neighbor_ids)))).scalars().all()
    node_by_id = {row.id: row for row in rows}

    out: dict[uuid.UUID, list[Neighbor]] = {nid: [] for nid in node_ids}
    for node_id in node_ids:
        for link in links_by_node[node_id]:
            other_id = (
                link.target_node_id if link.source_node_id == node_id else link.source_node_id
            )
            if other_id == node_id:
                continue
            other = node_by_id.get(other_id)
            if other is None:
                continue
            out[node_id].append(
                Neighbor(
                    slug=other.slug,
                    title=other.title,
                    node_type=other.node_type.value,
                    relation_label=link.relation_label,
                )
            )
    for node_id in out:
        seen: set[tuple[str, str]] = set()
        deduped: list[Neighbor] = []
        for n in out[node_id]:
            key = (n.slug, n.relation_label)
            if key not in seen:
                seen.add(key)
                deduped.append(n)
        out[node_id] = deduped[:max_per_node]
    return out


async def retrieve(
    session: AsyncSession,
    query: str,
    embedder,
    *,
    top_k: int = 5,
    similarity_threshold: float = 0.30,
    max_chunks_per_node: int = 2,
) -> RetrievalResult:
    """Run the full retrieval pipeline and return a ``RetrievalResult``."""
    result = RetrievalResult(similarity_threshold=similarity_threshold)
    if not query.strip():
        return result

    query_vector = (await embedder.embed([query]))[0]
    distance = Chunk.embedding.cosine_distance(query_vector)
    distance_threshold = 1.0 - similarity_threshold

    stmt = (
        select(Chunk, distance.label("distance"))
        .where(Chunk.embedding.is_not(None), distance < distance_threshold)
        .order_by(distance)
        .limit(top_k)
    )
    rows = (await session.execute(stmt)).all()
    if not rows:
        return result

    hits = [
        RetrievedChunk(
            node_id=chunk.node_id,
            node_slug="",
            node_title="",
            node_type="",
            chunk_index=chunk.chunk_index,
            text=chunk.chunk_text,
            similarity=round(1.0 - float(distance), 6),
        )
        for chunk, distance in rows
    ]
    result.hits = hits
    result.best_similarity = max(h.similarity for h in hits)
    result.grounded = result.best_similarity >= similarity_threshold

    # Decorate hits with their source-node metadata (bounded per node so one
    # huge node doesn't crowd out the other sources in the context).
    hits.sort(key=lambda h: h.similarity, reverse=True)
    per_node: dict[uuid.UUID, list[RetrievedChunk]] = {}
    ordered_node_ids: list[uuid.UUID] = []
    for hit in hits:
        if hit.node_id in per_node:
            if len(per_node[hit.node_id]) < max_chunks_per_node:
                per_node[hit.node_id].append(hit)
            continue
        per_node[hit.node_id] = [hit]
        ordered_node_ids.append(hit.node_id)

    nodes = await _load_nodes(session, list(per_node.keys()))
    node_by_id = {n.id: n for n in nodes}
    result.neighbors = await _load_neighbors(session, list(per_node.keys()))

    for hit in hits:
        meta = node_by_id.get(hit.node_id)
        if meta is not None:
            hit.node_slug = meta.slug
            hit.node_title = meta.title
            hit.node_type = meta.node_type.value

    return result


def build_context(result: RetrievalResult) -> list[str]:
    """Assemble the ordered context blocks handed to the LLM, per source node."""
    if not result.hits:
        return []
    per_node: dict[uuid.UUID, list[RetrievedChunk]] = {}
    order: list[uuid.UUID] = []
    for hit in result.hits:
        if hit.node_id not in per_node:
            per_node[hit.node_id] = []
            order.append(hit.node_id)
        per_node[hit.node_id].append(hit)

    blocks = []
    for node_id in order:
        hits = per_node[node_id]
        first = hits[0]
        meta = (first.node_title, first.node_slug, first.node_type)
        blocks.append(_context_block(meta, hits, result.neighbors.get(node_id, [])))
    return blocks