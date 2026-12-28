"""Seed-data integrity tests: counts, link integrity, and clean unflagged content."""

from collections import Counter

from sqlalchemy import func, select, text

from app.models import (
    ContentLink,
    Deity,
    Node,
    NodeType,
    Story,
    TextUnit,
    VerseUnitType,
)

EXPECTED_TOTAL_NODES = 204
EXPECTED_BY_TYPE = {
    NodeType.deity: 14,
    NodeType.festival: 16,
    NodeType.practice: 18,
    NodeType.story: 59,
    NodeType.text: 14,
    NodeType.verse: 26,
    NodeType.concept: 7,
    NodeType.temple: 50,
}
EXPECTED_LINKS = 260


async def test_node_and_link_counts(db):
    node_rows = (await db.execute(select(func.count()).select_from(Node))).scalar()
    assert node_rows == EXPECTED_TOTAL_NODES

    counts = {
        row[0]: row[1]
        for row in (
            await db.execute(select(Node.node_type, func.count()).group_by(Node.node_type))
        ).all()
    }
    assert counts == EXPECTED_BY_TYPE

    link_rows = (await db.execute(select(func.count()).select_from(ContentLink))).scalar()
    assert link_rows == EXPECTED_LINKS


async def test_shared_text_nodes_defined_once(db):
    shared = [
        "bhagavad-gita",
        "mahabharata",
        "rigveda",
        "shvetashvatara-upanishad",
        "skanda-purana",
        "devi-mahatmya",
        "devi-atharvashirsha",
        "mahishasura-mardini-stotra",
        "ramayana",
    ]
    for slug in shared:
        count = (
            await db.execute(select(func.count()).select_from(Node).where(Node.slug == slug))
        ).scalar()
        assert count == 1, f"slug {slug!r} should be defined exactly once, got {count}"


async def test_no_dangling_or_self_links(db):
    links = (await db.execute(select(ContentLink))).scalars().all()
    node_ids = set((await db.execute(select(Node.id))).scalars().all())
    assert len(links) == EXPECTED_LINKS
    for link in links:
        assert link.source_node_id in node_ids
        assert link.target_node_id in node_ids
        assert link.source_node_id != link.target_node_id, "self-links should never be seeded"


async def test_referential_integrity_of_detail_rows(db):
    text_node_ids = set(
        (
            await db.execute(select(Node.id).where(Node.node_type == NodeType.text))
        ).scalars().all()
    )
    node_ids = set((await db.execute(select(Node.id))).scalars().all())

    stories = (await db.execute(select(Story))).scalars().all()
    assert len(stories) == EXPECTED_BY_TYPE[NodeType.story]
    for story in stories:
        if story.source_text_node_id is not None:
            assert story.source_text_node_id in text_node_ids
    # At least some stories reference their source text directly.
    assert any(s.source_text_node_id is not None for s in stories)

    units = (await db.execute(select(TextUnit))).scalars().all()
    assert len(units) == EXPECTED_BY_TYPE[NodeType.verse]
    for unit in units:
        assert unit.text_node_id in text_node_ids
        if unit.parent_unit_id is not None:
            assert unit.parent_unit_id in node_ids


async def test_all_verses_are_verses(db):
    units = (await db.execute(select(TextUnit.unit_type).distinct())).scalars().all()
    assert units == [VerseUnitType.verse]


async def test_no_research_flags_in_user_content(db):
    """User-facing content must be clean, unflagged prose: no [SOURCE] /
    [UNCERTAINTY FLAG] markers and no literal 'UNCERTAINTY FLAG:' research
    remarks (or 'sources in this cluster' style notes) leaking into any
    surfaced long-form field across every detail table."""
    detail_joins = [
        ("description", "deities", "d", "deity"),
        ("domain", "deities", "d", "deity"),
        ("family", "deities", "d", "deity"),
        ("iconography", "deities", "d", "deity"),
        ("forms", "deities", "d", "deity"),
        ("temples", "deities", "d", "deity"),
        ("body", "stories", "s", "story"),
        ("significance", "festivals", "f", "festival"),
        ("purpose", "practices", "p", "practice"),
        ("description", "concepts", "c", "concept"),
        ("description", "texts", "t", "text"),
        ("source_attribution", "text_units", "tu", "verse"),
        ("commentary", "text_units", "tu", "verse"),
        ("translation", "text_units", "tu", "verse"),
    ]
    needles = ("[SOURCE]", "[UNCERTAINTY FLAG]", "UNCERTAINTY FLAG",
               "sources in this cluster", "not independently verified")

    for field, table, alias, _nt in detail_joins:
        sql = (
            f"SELECT count(*) FROM nodes n JOIN {table} {alias} "
            f"ON {alias}.node_id = n.id "
            f"WHERE " + " OR ".join(f"{alias}.{field} ILIKE '%{ndl}%'" for ndl in needles)
        )
        bad = (await db.execute(text(sql))).scalar()
        assert bad == 0, f"flag marker leaked into {table}.{field} ({bad} rows)"


async def test_every_role_has_a_domain(db):
    deities = (await db.execute(select(Deity))).scalars().all()
    assert len(deities) == EXPECTED_BY_TYPE[NodeType.deity]
    for deity in deities:
        assert deity.domain, f"deity {deity.node_id} is missing a domain"
        assert deity.aliases or deity.primary_mantra
        assert deity.description, f"deity {deity.node_id} is missing a description"
        for field in ("family", "iconography", "forms", "temples"):
            assert getattr(deity, field), f"deity {deity.node_id} is missing {field}"

async def test_concept_links_exist_and_target_real_nodes(db):
    from app.models import Concept

    concepts = (await db.execute(select(Concept))).scalars().all()
    assert len(concepts) == EXPECTED_BY_TYPE[NodeType.concept]
    for concept in concepts:
        assert concept.description, f"concept {concept.node_id} is missing a description"

    links = (
        await db.execute(
            select(ContentLink).where(ContentLink.relation_label.in_(["exemplifies", "teaches"]))
        )
    ).scalars().all()
    assert len(links) >= 15, "expected a substantial verse->concept / story->concept network"
    node_ids = set((await db.execute(select(Node.id))).scalars().all())
    for link in links:
        assert link.source_node_id in node_ids
        assert link.target_node_id in node_ids

async def test_published_status(db):
    unpublished = (
        await db.execute(
            select(func.count()).select_from(Node).where(Node.is_published.is_(False))
        )
    ).scalar()
    assert unpublished == 0