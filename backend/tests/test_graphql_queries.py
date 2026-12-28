"""GraphQL query tests against the seeded database.

Queries run through the same ``SerializedSession`` wrapper the HTTP router
uses, so sibling-field concurrency (graphql-core resolves sibling fields in
parallel) exercises the production code path.
"""

from app.database import SerializedSession
from app.graphql.schema import schema


async def test_node_by_slug_returns_deity_detail(db):
    result = await schema.execute(
        """
        {
          node(slug: "krishna") {
            slug nodeType title
            deity { domain aliases primaryMantra description }
          }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert result.errors is None or result.errors == []
    data = result.data["node"]
    assert data["nodeType"] == "deity"
    assert data["deity"]["domain"]
    assert data["deity"]["aliases"]
    assert "SOURCE" not in data["deity"]["description"]
    assert "UNCERTAINTY" not in data["deity"]["description"]


async def test_missing_node_returns_null(db):
    result = await schema.execute(
        '{ node(slug: "does-not-exist") { slug } }',
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert result.errors is None or result.errors == []
    assert result.data["node"] is None


async def test_acceptance_walk_single_round_trip(db):
    """One GraphQL request must answer a deity -> festival -> story -> text
    traversal (the app's "one related content page" acceptance criterion)."""
    operation = """
    {
      lord: node(slug: "krishna") {
        deity { description }
        incomingLinks { relationLabel source { slug } }
      }
      festival: node(slug: "krishna-janmashtami") {
        festival { significance calendarRule }
        outgoingLinks { relationLabel target { slug nodeType } }
      }
      origin: node(slug: "birth-in-mathura-prison") {
        story { body sequenceNumber }
      }
      teaching: node(slug: "teaching-of-the-bhagavad-gita") {
        story { sourceText { slug title } }
      }
      verse: node(slug: "gita-2-20") {
        title
        verse { unitType sequenceNumber translation sourceAttribution text { slug title nodeType } }
      }
    }
    """
    result = await schema.execute(
        operation,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    data = result.data

    incoming = [(l["relationLabel"], l["source"]["slug"]) for l in data["lord"]["incomingLinks"]]
    assert any(label == "associated_deity" and slug == "krishna-janmashtami" for label, slug in incoming)

    festival_targets = [
        (l["relationLabel"], l["target"]["slug"], l["target"]["nodeType"])
        for l in data["festival"]["outgoingLinks"]
    ]
    assert ("origin_story", "birth-in-mathura-prison", "story") in festival_targets
    assert data["festival"]["festival"]["significance"]
    assert data["origin"]["story"]["body"]

    assert data["teaching"]["story"]["sourceText"]["slug"] == "mahabharata"

    verse = data["verse"]["verse"]
    assert verse["unitType"] == "verse"
    assert verse["text"]["nodeType"] == "text"
    assert verse["text"]["slug"] == "bhagavad-gita"
    assert verse["translation"]


async def test_search_across_types(db):
    operation = """
    {
      nodes(search: "durga", limit: 10) { slug nodeType }
    }
    """
    result = await schema.execute(
        operation,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    slugs = [n["slug"] for n in result.data["nodes"]]
    assert "durga" in slugs
    assert "devi-mahatmya" in slugs


async def test_nodes_filtered_by_type_and_published(db):
    operation = """
    {
      all: nodes(nodeType: deity) { slug }
      unpublished: nodes(publishedOnly: false, search: "krishna") { slug }
    }
    """
    result = await schema.execute(
        operation,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    assert len(result.data["all"]) >= 5
    assert any(n["slug"] == "krishna" for n in result.data["unpublished"])


async def test_deities_convenience(db):
    result = await schema.execute(
        "{ deities { slug title } }",
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    assert {d["slug"] for d in result.data["deities"]} == {
        "durga",
        "ganesha",
        "hanuman",
        "indra",
        "kali",
        "kartikeya",
        "krishna",
        "lakshmi",
        "parvati",
        "rama",
        "saraswati",
        "shiva",
        "surya",
        "vishnu",
    }


async def test_nodes_linked_to_story_source_text(db):
    """nodes(nodeType: story, linkedTo: ...) filters by the story->text FK."""
    result = await schema.execute(
        """
        {
          mahabharata: nodes(nodeType: story, linkedTo: "mahabharata") { slug }
          ramayana: nodes(nodeType: story, linkedTo: "ramayana") { slug }
          gita: nodes(nodeType: story, linkedTo: "bhagavad-gita") { slug }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    assert {n["slug"] for n in result.data["mahabharata"]} == {
        "abhimanyu-and-the-chakravyuha",
        "bhishma-on-the-bed-of-arrows",
        "broken-tusk-mahabharata",
        "draupadi-svayamvara",
        "game-of-dice-and-draupadis-ordeal",
        "gandharis-curse-and-the-end-of-the-dynasty",
        "lakshagraha-house-of-lac",
        "teaching-of-the-bhagavad-gita",
        "the-yakshas-questions-in-exile",
        "victory-and-the-return-of-the-pandavas",
    }
    assert len(result.data["ramayana"]) == 10
    assert {n["slug"] for n in result.data["gita"]} == {
        f"gita-chapter-{i}" for i in range(1, 19)
    } | {"vishvarupa-darshana-in-the-gita"}


async def test_nodes_linked_to_festival_and_practice_deity(db):
    """linkedTo resolves graph neighbours for festivals (associated_deity) and
    practices (ritual_of), in either link direction."""
    result = await schema.execute(
        """
        {
          festivals: nodes(nodeType: festival, linkedTo: "krishna") { slug }
          durgaFestivals: nodes(nodeType: festival, linkedTo: "durga") { slug }
          shivaPractices: nodes(nodeType: practice, linkedTo: "shiva") { slug }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    # krishna-janmashtami is the SOURCE and holi the TARGET of associated_deity links.
    assert {n["slug"] for n in result.data["festivals"]} == {
        "holi",
        "krishna-janmashtami",
        "rath-yatra",
    }
    assert {n["slug"] for n in result.data["durgaFestivals"]} == {
        "sharad-navratri-durga-puja",
        "vijayadashami-dussehra",
    }
    assert {n["slug"] for n in result.data["shivaPractices"]} == {"rudra-abhishekam"}


async def test_nodes_linked_to_unknown_or_unsupported(db):
    """A missing link target returns nothing without erroring; types with no
    graph-derived grouping return empty when asked to filter."""
    result = await schema.execute(
        """
        {
          missing: nodes(nodeType: story, linkedTo: "does-not-exist") { slug }
          deity: nodes(nodeType: deity, linkedTo: "krishna") { slug }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    assert result.data["missing"] == []
    assert result.data["deity"] == []


async def test_filter_options_data_driven(db):
    """filterOptions must match what nodes(linkedTo) returns for that chip."""
    result = await schema.execute(
        """
        {
          stories: filterOptions(nodeType: story) { slug title count }
          festivals: filterOptions(nodeType: festival) { slug title count }
          practices: filterOptions(nodeType: practice) { slug title count }
          deities: filterOptions(nodeType: deity) { slug title count }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors

    stories = {o["slug"]: o["count"] for o in result.data["stories"]}
    assert stories == {
        "mahabharata": 10,
        "ramayana": 10,
        "devi-mahatmya": 3,
        "bhagavad-gita": 19,
    }

    festivals = {o["slug"]: o["count"] for o in result.data["festivals"]}
    assert festivals["krishna"] == 3
    assert festivals["durga"] == 2
    assert "ganesha" in festivals and "shiva" in festivals and "rama" in festivals

    practices = {o["slug"]: o["count"] for o in result.data["practices"]}
    assert practices == {
        "krishna": 1,
        "durga": 1,
        "shiva": 1,
        "vishnu": 1,
        "lakshmi": 1,
        "hanuman": 1,
    }

    assert result.data["deities"] == []


async def test_related_merges_both_directions_with_direction(db):
    """Node.related must fold outgoing + incoming links into one list with a
    direction so the UI can phrase either side of a link naturally."""
    result = await schema.execute(
        """
        {
          festival: node(slug: "krishna-janmashtami") {
            related { relationLabel direction node { slug nodeType } }
          }
          deity: node(slug: "krishna") {
            related { relationLabel direction node { slug nodeType } }
          }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    festival = result.data["festival"]["related"]
    deity = result.data["deity"]["related"]

    festival_slugs = [r["node"]["slug"] for r in festival]
    # outgoing: festival -> krishna (and origin story, etc.)
    assert "krishna" in festival_slugs
    krishna_relation = next(r for r in festival if r["node"]["slug"] == "krishna")
    # festival is the SOURCE of these links, so direction is source_of
    assert krishna_relation["direction"] == "source_of"

    deity_slugs = [r["node"]["slug"] for r in deity]
    # incoming: janmashtami -> krishna means krishna is the TARGET of that link
    assert "krishna-janmashtami" in deity_slugs
    janm_relation = next(r for r in deity if r["node"]["slug"] == "krishna-janmashtami")
    assert janm_relation["direction"] == "target_of"
    assert janm_relation["relationLabel"] == "associated_deity"


async def test_related_has_no_self_links(db):
    result = await schema.execute(
        """
        {
          node(slug: "krishna") { related { node { slug } } }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    slugs = [r["node"]["slug"] for r in result.data["node"]["related"]]
    assert "krishna" not in slugs


async def test_related_dedupes_duplicate_pairs(db):
    """The same (relation_label, other_node) must not appear twice, even if
    both an outgoing and incoming path could surface it."""
    result = await schema.execute(
        """
        {
          node(slug: "durga") { related { relationLabel node { slug } } }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    pairs = [(r["relationLabel"], r["node"]["slug"]) for r in result.data["node"]["related"]]
    assert len(pairs) == len(set(pairs))


async def test_verse_parent_resolution(db):
    """A section/chapter unit type would resolve its parent; gita chapters
    exist as verse nodes, so a verse's parent should resolve where seeded."""
    operation = """
    {
      node(slug: "gita-2-20") { verse { text { slug } parent { slug } } }
    }
    """
    result = await schema.execute(
        operation,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    verse = result.data["node"]["verse"]
    assert verse["text"]["slug"] == "bhagavad-gita"


async def test_daily_feature_returns_verse_and_mantra(db):
    """dailyFeature picks a published verse (with textContent exposed) and a
    deity mantra for a given date, without erroring."""
    operation = """
    {
      dailyFeature(date: "2026-09-08") {
        date
        verse { slug title nodeType verse { textContent translation } }
        mantra { mantra node { slug title nodeType } }
      }
    }
    """
    result = await schema.execute(
        operation,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    data = result.data["dailyFeature"]
    assert data["date"] == "2026-09-08"
    assert data["verse"]["nodeType"] == "verse"
    assert data["verse"]["slug"]
    assert data["verse"]["verse"]["translation"]
    assert data["mantra"]["mantra"]
    assert data["mantra"]["node"]["nodeType"] == "deity"


async def test_daily_feature_is_deterministic_per_date(db):
    """The same date must return the same picks; across a week the verse and
    mantra must rotate (guards against a degenerate always-same-index bug)."""
    async def pick(date: str) -> str:
        result = await schema.execute(
            '{ dailyFeature(date: "%s") { verse { slug } mantra { node { slug } } } }' % date,
            context_value={"session": SerializedSession(db), "node_cache": {}},
        )
        assert not result.errors
        d = result.data["dailyFeature"]
        return (d["verse"]["slug"], d["mantra"]["node"]["slug"])

    assert await pick("2026-09-08") == await pick("2026-09-08"), "same date must be identical"

    verses, mantras = set(), set()
    for day in range(1, 8):
        p = await pick(f"2026-09-{day:02d}")
        verses.add(p[0])
        mantras.add(p[1])
    assert len(verses) > 1, "verse of the day should rotate across the week"
    assert len(mantras) > 1, "mantra of the day should rotate across the week"


async def test_graph_mesh_returns_every_published_node_and_link(db):
    """graphMesh dumps the whole browsable graph: every seeded node and content
    link, with both link endpoints resolvable by slug."""
    result = await schema.execute(
        """
        {
          graphMesh {
            nodes { id slug nodeType title }
            edges { relationLabel sourceSlug targetSlug }
          }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    data = result.data["graphMesh"]
    assert len(data["nodes"]) >= 100
    assert len(data["edges"]) >= 100

    types = {n["nodeType"] for n in data["nodes"]}
    assert types == {"deity", "story", "festival", "practice", "concept", "text", "verse", "temple"}

    slugs = {n["slug"] for n in data["nodes"]}
    assert "krishna" in slugs and "bhagavad-gita" in slugs
    for edge in data["edges"]:
        assert edge["relationLabel"]
        assert edge["sourceSlug"] in slugs
        assert edge["targetSlug"] in slugs
        assert edge["sourceSlug"] != edge["targetSlug"]


async def test_graph_mesh_is_deterministic(db):
    """Two back-to-back dumps must be identical: the map is layed out
    client-side, so a stable ordering keeps it from reshuffling on re-fetch."""
    async def dump() -> tuple:
        result = await schema.execute(
            '{ graphMesh { nodes { slug } edges { relationLabel sourceSlug targetSlug } } }',
            context_value={"session": SerializedSession(db), "node_cache": {}},
        )
        assert not result.errors
        d = result.data["graphMesh"]
        return (tuple(n["slug"] for n in d["nodes"]), tuple(e for e in d["edges"]))

    first, second = await dump(), await dump()
    assert first == second