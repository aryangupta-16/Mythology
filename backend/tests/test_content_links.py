"""Tests for the content-link service (bidirectional traversal, creation)."""

from sqlalchemy import func, select

from app.models import ContentLink, Node
from app.services import content_links


async def test_get_links_both_directions(db):
    krishna = (
        await db.execute(select(Node).where(Node.slug == "krishna"))
    ).scalars().first()
    janmashtami = (
        await db.execute(select(Node).where(Node.slug == "krishna-janmashtami"))
    ).scalars().first()

    # janmashtami -> krishna is stored outward; krishna should still see it via
    # the incoming bucket.
    links = await content_links.get_links(db, krishna.id)
    slugs = {await _node_slug(db, l.target_node_id if l.source_node_id == krishna.id else l.source_node_id) for l in links}
    assert janmashtami.slug in slugs

    outward = await content_links.get_links(db, janmashtami.id)
    slugs_out = {await _node_slug(db, l.target_node_id) for l in outward}
    assert krishna.slug in slugs_out

    # Direction filters work in isolation.
    incoming_only = await content_links.get_links(db, krishna.id, incoming=True, outgoing=False)
    assert incoming_only
    outgoing_only = await content_links.get_links(db, krishna.id, incoming=False, outgoing=True)
    assert outgoing_only == []


async def _node_slug(db, node_id):
    return (
        await db.execute(select(Node.slug).where(Node.id == node_id))
    ).scalars().first()


async def test_linked_slugs_shapes(db):
    krishna = (
        await db.execute(select(Node).where(Node.slug == "krishna"))
    ).scalars().first()
    rows = await content_links.linked_slugs(db, krishna.id)
    assert rows
    assert all(len(r) == 4 for r in rows)
    relations = {r[0] for r in rows}
    assert "associated_deity" in relations


async def test_ensure_link_creates_and_is_idempotent(db):
    created, message = await content_links.ensure_link(
        db, "krishna-janmashtami", "krishna", "associated_deity"
    )
    # Already exists from the seed with this direction.
    assert created is False
    assert "already exists" in message

    created, message = await content_links.ensure_link(db, "krishna", "ganesha", "test_relation")
    assert created is True

    count = (
        await db.execute(select(func.count()).select_from(ContentLink).where(ContentLink.relation_label == "test_relation"))
    ).scalar()
    assert count == 1

    created2, _ = await content_links.ensure_link(db, "krishna", "ganesha", "test_relation")
    assert created2 is False


async def test_ensure_link_rejects_bad_input(db):
    created, message = await content_links.ensure_link(db, "does-not-exist", "krishna", "x")
    assert created is False
    assert "missing" in message

    created, message = await content_links.ensure_link(db, "krishna", "krishna", "x")
    assert created is False
    assert "itself" in message