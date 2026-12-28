"""Temple node GraphQL query tests against the seeded database.

Queries run through the same ``SerializedSession`` wrapper the HTTP router
uses, matching the other GraphQL query tests.
"""

from app.database import SerializedSession
from app.graphql.schema import schema
from app.seed.seed_data import temples as temples_seed


async def test_temple_node_by_slug_returns_detail(db):
    result = await schema.execute(
        """
        {
          node(slug: "kashi-vishwanath") {
            slug nodeType title
            temple { location description templeType }
          }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert result.errors is None or result.errors == []
    data = result.data["node"]
    assert data["nodeType"] == "temple"
    assert data["title"]
    detail = data["temple"]
    assert detail["location"]
    assert detail["description"]
    assert detail["templeType"] == "Jyotirlinga"
    assert "SOURCE" not in detail["description"]
    assert "UNCERTAINTY" not in detail["description"]


async def test_temple_nodes_match_seed_roster(db):
    """Every seeded temple is queryable as a temple-type node, with no extras
    or gaps against the canonical roster in ``app.seed.seed_data.temples``."""
    result = await schema.execute(
        """
        {
          nodes(nodeType: temple, limit: 200) { slug }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    slugs = {n["slug"] for n in result.data["nodes"]}
    expected = {r["slug"] for r in temples_seed.RECORDS}
    assert slugs == expected


async def test_temple_incoming_related_is_dedicated_deity(db):
    """A temple's related list includes its dedicated deity via the
    ``dedicated_to`` link (temple is the link source)."""
    result = await schema.execute(
        """
        {
          node(slug: "kalighat") {
            related { relationLabel direction node { slug nodeType } }
            outgoingLinks { relationLabel target { slug } }
          }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    related = result.data["node"]["related"]
    pair = next(r for r in related if r["relationLabel"] == "dedicated_to")
    assert pair["direction"] == "source_of"
    assert pair["node"] == {"slug": "durga", "nodeType": "deity"}


async def test_nodes_linked_to_temple_links_deity(db):
    """nodes(nodeType: temple, linkedTo: ...) resolves neighbours through the
    ``dedicated_to`` link in either direction, like festivals/practices."""
    result = await schema.execute(
        """
        {
          krishnaTemples: nodes(nodeType: temple, linkedTo: "krishna") { slug }
          vishnuTemples: nodes(nodeType: temple, linkedTo: "vishnu") { slug }
          shivaTemples: nodes(nodeType: temple, linkedTo: "shiva") { slug }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    assert len(result.data["krishnaTemples"]) == 8
    assert {n["slug"] for n in result.data["vishnuTemples"]} == {
        "dwarkadhish-temple",
        "jagannath-temple",
        "guruvayur-temple",
        "venkateswara-temple-tirumala",
        "ranganathaswamy-temple-srirangam",
        "padmanabhaswamy-at-thiruvananthapuram",
        "badrinath",
        "vithoba-temple-at-pandharpur",
    }
    assert "ramanathaswamy" in {n["slug"] for n in result.data["shivaTemples"]}


async def test_temple_filter_options_data_driven(db):
    """filterOptions(nodeType: temple) counts must match the linkedTo lists."""
    result = await schema.execute(
        """
        {
          temples: filterOptions(nodeType: temple) { slug title count }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    counts = {o["slug"]: o["count"] for o in result.data["temples"]}
    assert counts["krishna"] == 8
    assert counts["durga"] == 8
    assert counts["shiva"] == 8
    assert counts["vishnu"] == 8
    assert counts["ganesha"] == 6
    assert counts["hanuman"] == 5
    assert counts["lakshmi"] == 4
    assert counts["parvati"] == 4
    assert counts["rama"] == 4
    assert sum(counts.values()) == 55


async def test_temple_nodes_in_graph_mesh(db):
    """Temples and their dedicated_to links are part of the interactive map."""
    result = await schema.execute(
        """
        {
          graphMesh {
            nodes { slug nodeType }
            edges { relationLabel sourceSlug targetSlug }
          }
        }
        """,
        context_value={"session": SerializedSession(db), "node_cache": {}},
    )
    assert not result.errors
    data = result.data["graphMesh"]
    temples = [n for n in data["nodes"] if n["nodeType"] == "temple"]
    assert len(temples) == 50
    dedicated = [
        e for e in data["edges"] if e["relationLabel"] == "dedicated_to"
    ]
    assert len(dedicated) == 55