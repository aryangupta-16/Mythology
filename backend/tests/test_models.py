"""ORM model round-trip tests."""

import uuid

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.models import (
    Concept,
    Deity,
    Node,
    NodeType,
    Text,
    TextType,
    TextUnit,
    VerseUnitType,
)


async def test_create_and_reload_deity(db):
    node = Node(
        node_type=NodeType.deity,
        slug="test-deity",
        title="Test Deity",
        subtitle="for tests",
        summary="a summary",
        is_published=True,
    )
    db.add(node)
    await db.flush()
    db.add(
        Deity(
            node_id=node.id,
            description="the deity",
            domain="testing",
            aliases=["Tester"],
            primary_mantra="om",
        )
    )
    await db.commit()

    reloaded = (
        await db.execute(select(Node).where(Node.slug == "test-deity"))
    ).scalars().first()
    assert reloaded.id == node.id
    assert reloaded.node_type == NodeType.deity

    deity = (
        await db.execute(select(Deity).where(Deity.node_id == node.id))
    ).scalars().first()
    assert deity.domain == "testing"
    assert deity.aliases == ["Tester"]


async def test_duplicate_slug_rejected(db):
    db.add(Node(node_type=NodeType.concept, slug="dup", title="A"))
    await db.flush()
    db.add(Node(node_type=NodeType.concept, slug="dup", title="B"))
    with pytest.raises(IntegrityError):
        await db.flush()


async def test_verse_unit_requires_text(db):
    node = Node(node_type=NodeType.verse, slug="verse-1-1", title="1.1")
    text_node = Node(
        node_type=NodeType.text,
        slug="test-text",
        title="Test Text",
        subtitle=None,
        summary=None,
    )
    db.add_all([node, text_node])
    await db.flush()
    db.add(Text(node_id=text_node.id, text_type=TextType.gita, description="t"))
    db.add(
        TextUnit(
            node_id=node.id,
            text_node_id=text_node.id,
            unit_type=VerseUnitType.verse,
            sequence_number=1,
            translation="hello",
        )
    )
    await db.commit()

    row = (await db.execute(select(TextUnit).where(TextUnit.node_id == node.id))).scalars().first()
    assert row.translation == "hello"
    assert row.text_node_id == text_node.id


async def test_text_type_enum(db):
    node = Node(node_type=NodeType.text, slug="test-text-2", title="T", is_published=True)
    db.add(node)
    await db.flush()
    db.add(Text(node_id=node.id, text_type=TextType.upanishad, description="x"))
    await db.commit()


async def test_uuid_ids_are_unique_uuids(db):
    node = Node(node_type=NodeType.concept, slug="uuid-check", title="U")
    db.add(node)
    await db.flush()
    assert isinstance(node.id, uuid.UUID)
    concept = Concept(node_id=node.id, description="desc")
    db.add(concept)
    await db.flush()
    assert isinstance(concept.node_id, uuid.UUID)