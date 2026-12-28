"""Service helpers for working with the content link graph."""

from __future__ import annotations

import uuid
from typing import Optional

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import ContentLink, Node


async def get_links(
    session: AsyncSession,
    node_id: uuid.UUID,
    relation: Optional[str] = None,
    incoming: bool = True,
    outgoing: bool = True,
) -> list[ContentLink]:
    """Fetch content links for a node. By default returns both directions
    (everything originating at the node plus everything pointing at it), so a
    "related content" query never misses reverse links."""
    filters = []
    if outgoing:
        filters.append(ContentLink.source_node_id == node_id)
    if incoming:
        filters.append(ContentLink.target_node_id == node_id)
    if not filters:
        return []
    stmt = select(ContentLink).where(or_(*filters))
    if relation is not None:
        stmt = stmt.where(ContentLink.relation_label == relation)
    result = await session.execute(stmt)
    return list(result.scalars().all())


async def linked_slugs(
    session: AsyncSession,
    node_id: uuid.UUID,
    relation: Optional[str] = None,
    incoming: bool = True,
    outgoing: bool = True,
) -> list[tuple[str, str, str, str]]:
    """Return (relation_label, other_slug, source_slug, target_slug) tuples for
    the node's links — useful for CLI edit output and tests."""
    links = await get_links(session, node_id, relation=relation, incoming=incoming, outgoing=outgoing)
    if not links:
        return []

    ids = {link.source_node_id for link in links} | {link.target_node_id for link in links}
    rows = (await session.execute(select(Node).where(Node.id.in_(ids)))).scalars().all()
    slug_by_id = {row.id: row.slug for row in rows}
    out = []
    for link in links:
        other_id = (
            link.target_node_id if link.source_node_id == node_id else link.source_node_id
        )
        out.append(
            (
                link.relation_label,
                slug_by_id.get(other_id, "?"),
                slug_by_id.get(link.source_node_id, "?"),
                slug_by_id.get(link.target_node_id, "?"),
            )
        )
    return out


async def ensure_link(
    session: AsyncSession,
    source_slug: str,
    target_slug: str,
    relation: str,
) -> tuple[bool, str]:
    """Create a directed content link if it does not already exist.

    Returns ``(created, message)``; a message describes why creation was
    skipped (missing node or an existing identical link).
    """
    source = (await session.execute(select(Node).where(Node.slug == source_slug))).scalars().first()
    target = (await session.execute(select(Node).where(Node.slug == target_slug))).scalars().first()
    if source is None or target is None:
        missing = source_slug if source is None else target_slug
        return False, f"missing node for slug {missing!r}"
    if source.id == target.id:
        return False, "cannot link a node to itself"
    existing = (
        await session.execute(
            select(ContentLink).where(
                ContentLink.source_node_id == source.id,
                ContentLink.target_node_id == target.id,
                ContentLink.relation_label == relation,
            )
        )
    ).scalars().first()
    if existing is not None:
        return False, "link already exists"
    session.add(
        ContentLink(
            source_node_id=source.id,
            target_node_id=target.id,
            relation_label=relation,
        )
    )
    await session.commit()
    return True, f"{source_slug} -> {target_slug} ({relation})"