"""GraphQL types mirroring the content model (single ``Node`` + one detail
sub-object per node type, matching the polymorphic design in schema.sql)."""

from __future__ import annotations

import enum
import uuid
from typing import Optional

import strawberry


@strawberry.enum
class GQLNodeType(str, enum.Enum):
    deity = "deity"
    story = "story"
    festival = "festival"
    practice = "practice"
    concept = "concept"
    text = "text"
    verse = "verse"
    temple = "temple"


@strawberry.enum
class GQLTextType(str, enum.Enum):
    gita = "gita"
    itihasa = "itihasa"
    purana = "purana"
    upanishad = "upanishad"
    other = "other"


@strawberry.enum
class GQLVerseUnitType(str, enum.Enum):
    chapter = "chapter"
    section = "section"
    verse = "verse"


# ---------------------------------------------------------------------------
# Type-specific detail objects
# ---------------------------------------------------------------------------


@strawberry.type
class DeityDetail:
    description: Optional[str] = None
    domain: Optional[str] = None
    aliases: Optional[list[str]] = None
    primary_mantra: Optional[str] = None
    family: Optional[str] = None
    iconography: Optional[str] = None
    forms: Optional[str] = None
    temples: Optional[str] = None


@strawberry.type
class TextDetail:
    text_type: GQLTextType
    description: Optional[str] = None


@strawberry.type
class StoryDetail:
    body: Optional[str] = None
    sequence_number: Optional[int] = None

    @strawberry.field
    async def source_text(self, info: strawberry.Info) -> Optional["Node"]:
        node_id = getattr(self, "_source_text_node_id", None)
        if node_id is None:
            return None
        return await _node_by_id(info, node_id)


@strawberry.type
class FestivalDetail:
    significance: Optional[str] = None
    calendar_rule: Optional[str] = None
    region: Optional[str] = None


@strawberry.type
class PracticeStep:
    step_number: int
    instruction: str


@strawberry.type
class PracticeDetail:
    purpose: Optional[str] = None
    frequency: Optional[str] = None
    steps: list[PracticeStep] = strawberry.field(default_factory=list)


@strawberry.type
class ConceptDetail:
    description: Optional[str] = None


@strawberry.type
class TempleDetail:
    location: Optional[str] = None
    description: Optional[str] = None
    temple_type: Optional[str] = None


@strawberry.type
class VerseDetail:
    unit_type: GQLVerseUnitType
    sequence_number: int
    # Original-language (Sanskrit/Devanagari) text, where available, for the
    # "hear this verse" audio feature; nulls fall back to the translation.
    text_content: Optional[str] = None
    translation: Optional[str] = None
    commentary: Optional[str] = None
    source_attribution: Optional[str] = None

    @strawberry.field
    async def text(self, info: strawberry.Info) -> Optional["Node"]:
        return await _node_by_id(info, self._text_node_id)

    @strawberry.field
    async def parent(self, info: strawberry.Info) -> Optional["Node"]:
        node_id = getattr(self, "_parent_node_id", None)
        if node_id is None:
            return None
        return await _node_by_id(info, node_id)


# ---------------------------------------------------------------------------
# Content links + Node
# ---------------------------------------------------------------------------


@strawberry.type
class RelatedNode:
    """One neighbour in the content graph, as exposed through ``Node.related``.

    ``relation_label`` is the typed edge (e.g. ``associated_deity``) and
    ``direction`` records which side this node sits on so a client can phrase
    the relationship naturally ("Janmashtami is an associated_deity of
    Krishna" vs the reverse): ``source_of`` / ``target_of``.
    """

    relation_label: str
    direction: str
    node: "Node"


@strawberry.type
class ContentLink:
    relation_label: str
    source_slug: str
    target_slug: str

    @strawberry.field
    async def source(self, info: strawberry.Info) -> Optional["Node"]:
        return await _node_by_id(info, getattr(self, "_source_node_id"))

    @strawberry.field
    async def target(self, info: strawberry.Info) -> Optional["Node"]:
        return await _node_by_id(info, getattr(self, "_target_node_id"))


@strawberry.type
class GraphNodeRef:
    """One node in the ``graphMesh`` dump — a bare reference with no detail
    object, enough for the app to lay out and label the interactive map."""

    id: uuid.UUID
    slug: str
    node_type: GQLNodeType
    title: str


@strawberry.type
class GraphEdge:
    """One directed content link in the ``graphMesh`` dump, referencing its
    endpoints by slug so the client can route straight to either node."""

    relation_label: str
    source_slug: str
    target_slug: str


@strawberry.type
class GraphMesh:
    """The full browsable knowledge graph: every published node plus every
    content link between them, in one flat, deterministic dump for the app's
    interactive graph map."""

    nodes: list[GraphNodeRef]
    edges: list[GraphEdge]


@strawberry.type
class NodeFilterOption:
    """One data-driven filter chip offered for a browse category, e.g. for
    stories the source texts (Mahabharata, Ramayana, …) they belong to, or for
    festivals the deities they link to. ``count`` is how many nodes in the
    category the option matches."""

    slug: str
    title: str
    count: int


async def _node_by_id(info: strawberry.Info, node_id: uuid.UUID) -> Optional["Node"]:
    """Resolve a node by id, memoized per request via ``info.context``."""
    from app.graphql import loaders

    cache = info.context.setdefault("node_cache", {})
    if node_id in cache:
        return cache[node_id]
    session = info.context["session"]
    gql_node = await loaders.load_node_by_id(session, node_id, cache=cache)
    return gql_node


@strawberry.type
class MantraOfTheDay:
    """A deity's primary mantra, surfaced with the daily verse as a paired
    devotion (mantra + verse) feature. ``node`` is the deity so the app can
    present which deity it belongs to and navigate to its profile."""

    mantra: str
    node: "Node"


@strawberry.type
class DailyFeature:
    """Deterministic daily picks — a verse of the day and a mantra of the day.

    The same ``date`` always returns the same verse and mantra, with no
    database writes, so the feature is cacheable and stable across restarts
    and reseeds. ``date`` is an ISO ``YYYY-MM-DD`` string for the day shown.
    """

    date: str
    verse: Optional["Node"]
    mantra: Optional["MantraOfTheDay"]


@strawberry.type
class Node:
    id: uuid.UUID
    slug: str
    node_type: GQLNodeType
    title: str
    subtitle: Optional[str] = None
    summary: Optional[str] = None
    is_published: bool = True

    deity: Optional[DeityDetail] = None
    text: Optional[TextDetail] = None
    story: Optional[StoryDetail] = None
    festival: Optional[FestivalDetail] = None
    practice: Optional[PracticeDetail] = None
    concept: Optional[ConceptDetail] = None
    verse: Optional[VerseDetail] = None
    temple: Optional[TempleDetail] = None

    @strawberry.field
    def outgoing_links(self) -> list[ContentLink]:
        return list(getattr(self, "_outgoing", []))

    @strawberry.field
    def incoming_links(self) -> list[ContentLink]:
        return list(getattr(self, "_incoming", []))

    @strawberry.field
    async def related(self, info: strawberry.Info) -> list[RelatedNode]:
        """All neighbours across both link directions, merged & deduplicated.

        This is the field the app's RelatedSection consumes: it folds the
        outgoing + incoming content links into a single list of
        ``{ relation_label, direction, node }``. Direction lets the UI phrase a
        link naturally on either side (source_of / target_of). Duplicate
        (relation_label, other_node) pairs are collapsed and self-links are
        never included.
        """
        seen: set[tuple[str, str]] = set()
        related: list[RelatedNode] = []

        for link in self._outgoing:
            other_id = getattr(link, "_target_node_id", None)
            if other_id is None or other_id == self.id:
                continue
            key = (link.relation_label, str(other_id))
            if key in seen:
                continue
            seen.add(key)
            other = await _node_by_id(info, other_id)
            if other is None:
                continue
            related.append(
                RelatedNode(relation_label=link.relation_label, direction="source_of", node=other)
            )

        for link in self._incoming:
            other_id = getattr(link, "_source_node_id", None)
            if other_id is None or other_id == self.id:
                continue
            key = (link.relation_label, str(other_id))
            if key in seen:
                continue
            seen.add(key)
            other = await _node_by_id(info, other_id)
            if other is None:
                continue
            related.append(
                RelatedNode(relation_label=link.relation_label, direction="target_of", node=other)
            )

        return related