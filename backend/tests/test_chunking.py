"""Chunking unit tests: no empty chunks, no silent truncation, sensible
boundaries for short and long content."""

from app.models import Deity, Node, NodeType, TextUnit, VerseUnitType
from app.rag import chunking


def _deity_node(slug: str = "krishna", title: str = "Krishna") -> Node:
    return Node(node_type=NodeType.deity, slug=slug, title=title)


def test_short_content_is_a_single_chunk():
    node = _deity_node()
    detail = Deity(
        node_id=node.id,
        description="Krishna is the eighth avatar of Vishnu and, in several "
        "bhakti traditions, the Supreme God himself.",
        domain="Protection, compassion, divine play",
        aliases=["Govinda", "Madhava"],
        primary_mantra="Om Namo Bhagavate Vasudevaya",
    )
    chunks = chunking.chunk_text(chunking.content_for_node(node, detail), max_chars=2000)
    assert len(chunks) == 1
    text = chunks[0]
    assert "Krishna is the eighth avatar" in text
    assert "Domain: Protection, compassion" in text
    assert "Govinda" in text and "Madhava" in text
    assert "Vasudevaya" in text


def test_verse_content_is_labelled():
    node = Node(node_type=NodeType.verse, slug="gita-2-20", title="gita-2-20")
    detail = TextUnit(
        node_id=node.id,
        unit_type=VerseUnitType.verse,
        sequence_number=20,
        translation="It is not born, nor does it ever die.",
        commentary="The self is eternal.",
        source_attribution="Wikipedia, Bhagavad Gita",
    )
    text = chunking.content_for_node(node, detail)
    assert "Translation: It is not born" in text
    assert "Commentary: The self is eternal" in text
    one = chunking.chunk_text(text)
    assert len(one) == 1


def test_long_content_splits_without_loss():
    long_description = "\n\n".join(
        [
            "First major paragraph about the deity's origins, birth "
            + "inside a prison cell, and the smuggling of the child across "
            + "the river under the cover of a storm." * 3,
            "Second major paragraph about the pastoral years in Vrindavan, "
            + "lifting Govardhana Hill to shelter the villagers, and the "
            + "Rasa-lila dances with the gopis." * 3,
            "Third major paragraph about the return to the city, slaying the "
            + "evil uncle, and the founding of a new coastal capital." * 3,
        ]
    )
    node = _deity_node()
    detail = Deity(node_id=node.id, description=long_description, domain="x", aliases=[], primary_mantra=None)

    content = chunking.content_for_node(node, detail)
    chunks = chunking.chunk_text(content, max_chars=400)

    assert len(chunks) > 1
    assert all(chunk.strip() for chunk in chunks), "no empty chunks"
    assert "".join(chunks) == content, "no content lost or duplicated by splitting"


def test_long_biography_build_chunk_texts_is_multiple_with_headers():
    bio = ("Long reverential biography of the deity with domain descriptions "
           "and detailed life events. ") * 60
    node = _deity_node()
    detail = Deity(node_id=node.id, description=bio, domain="x", aliases=[], primary_mantra=None)
    texts = chunking.build_chunk_texts(node, detail)
    assert len(texts) > 1
    assert all(t.startswith(f"# {node.title}") for t in texts)
    # the node's canonical content survives intact across the chunks
    content_parts = "".join(t.split("\n", 1)[1] for t in texts)
    assert content_parts == chunking.content_for_node(node, detail)


def test_practice_steps_are_serialized():
    node = Node(node_type=NodeType.practice, slug="aarti", title="Aarti")
    from app.models import Practice

    detail = Practice(
        node_id=node.id,
        purpose="To honor the deity with light.",
        frequency="daily",
        steps=[{"step_number": 1, "instruction": "Light the lamp."}, {"step_number": 2, "instruction": "Sing the aarti."}],
    )
    text = chunking.content_for_node(node, detail)
    assert "Step 1. Light the lamp." in text
    assert "Frequency: daily" in text


def test_contentless_node_produces_no_chunks():
    node = _deity_node()
    detail = Deity(node_id=node.id, description="", domain=None, aliases=[], primary_mantra=None)
    assert chunking.build_chunk_texts(node, detail) == []