"""Data-access helpers that turn ORM rows into GraphQL ``Node`` objects.

Everything funnels through :func:`hydrate`, which fetches a node's type
detail row(s) and its content links (both directions) in a small, fixed
number of batched queries — no N+1 per node.
"""

from __future__ import annotations

import uuid
from typing import Optional

from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import aliased

from app.graphql import types as gql
from app.models import (
    Concept,
    ContentLink,
    Deity,
    Festival,
    Node as NodeModel,
    NodeType,
    Practice,
    Story,
    Temple,
    Text,
    TextUnit,
)

# Link labels that express "this belongs to that deity". Used by the graph
# filter (nodes(linkedTo)) and the filter chips (filterOptions) — the same
# semantics on both sides so a chip's count matches its filtered list length.
_FESTIVAL_DEITY_LABELS = ("associated_deity", "features_deity")
_PRACTICE_DEITY_LABELS = ("ritual_of",)
_TEMPLE_DEITY_LABELS = ("dedicated_to",)

# Detail model per node type (skipping 'text' and 'verse' which reuse the same
# tables as their units).
_DETAIL_MODELS = {
    "deity": Deity,
    "text": Text,
    "festival": Festival,
    "practice": Practice,
    "concept": Concept,
    "temple": Temple,
}


def _build_detail(node: NodeModel, base: dict) -> object:
    if node.node_type == NodeType.deity:
        row = base["deity"]
        return gql.DeityDetail(
            description=row.description,
            domain=row.domain,
            aliases=list(row.aliases or []),
            primary_mantra=row.primary_mantra,
            family=row.family,
            iconography=row.iconography,
            forms=row.forms,
            temples=row.temples,
        )
    if node.node_type == NodeType.text:
        row = base["text"]
        return gql.TextDetail(
            text_type=gql.GQLTextType(row.text_type.value), description=row.description
        )
    if node.node_type == NodeType.story:
        row = base["story"]
        detail = gql.StoryDetail(
            body=row.body,
            sequence_number=row.sequence_number,
        )
        detail._source_text_node_id = row.source_text_node_id
        return detail
    if node.node_type == NodeType.festival:
        row = base["festival"]
        return gql.FestivalDetail(
            significance=row.significance,
            calendar_rule=row.calendar_rule,
            region=row.region,
        )
    if node.node_type == NodeType.practice:
        row = base["practice"]
        return gql.PracticeDetail(
            purpose=row.purpose,
            frequency=row.frequency,
            steps=[
                gql.PracticeStep(
                    step_number=s["step_number"], instruction=s["instruction"]
                )
                for s in (row.steps or [])
            ],
        )
    if node.node_type == NodeType.concept:
        row = base["concept"]
        return gql.ConceptDetail(description=row.description)
    if node.node_type == NodeType.temple:
        row = base["temple"]
        return gql.TempleDetail(
            location=row.location,
            description=row.description,
            temple_type=row.temple_type,
        )
    if node.node_type == NodeType.verse:
        row = base["verse"]
        detail = gql.VerseDetail(
            unit_type=gql.GQLVerseUnitType(row.unit_type.value),
            sequence_number=row.sequence_number,
            text_content=row.text_content,
            translation=row.translation,
            commentary=row.commentary,
            source_attribution=row.source_attribution,
        )
        detail._text_node_id = row.text_node_id
        detail._parent_node_id = row.parent_unit_id
        return detail
    raise ValueError(f"Unsupported node_type {node.node_type!r}")


def _field_name(node_type: str) -> str:
    return {
        "deity": "deity",
        "text": "text",
        "story": "story",
        "festival": "festival",
        "practice": "practice",
        "concept": "concept",
        "verse": "verse",
        "temple": "temple",
    }[node_type]


async def _load_details(session: AsyncSession, nodes: list[NodeModel]) -> dict[str, dict[uuid.UUID, object]]:
    """Batch-fetch each node type's detail rows: {node_type: {node_id: row}}."""
    ids = [n.id for n in nodes]
    verse_ids = [n.id for n in nodes if n.node_type == NodeType.verse]
    story_ids = [n.id for n in nodes if n.node_type == NodeType.story]

    out: dict[str, dict[uuid.UUID, object]] = {name: {} for name in _DETAIL_MODELS}
    for name, model in _DETAIL_MODELS.items():
        if not ids:
            continue
        rows = (await session.execute(select(model).where(model.node_id.in_(ids)))).scalars().all()
        out[name] = {r.node_id: r for r in rows}

    out["verse"] = {}
    if verse_ids:
        rows = (await session.execute(select(TextUnit).where(TextUnit.node_id.in_(verse_ids)))).scalars().all()
        out["verse"] = {r.node_id: r for r in rows}
    out["story"] = {}
    if story_ids:
        rows = (await session.execute(select(Story).where(Story.node_id.in_(story_ids)))).scalars().all()
        out["story"] = {r.node_id: r for r in rows}
    return out


async def _load_links_by_node(
    session: AsyncSession, nodes: list[NodeModel]
) -> tuple[dict[uuid.UUID, list[gql.ContentLink]]]:
    """Fetch all content links touching a set of node ids, bucketed per node.

    Returns ``outgoing`` and ``incoming`` dicts keyed by node id.
    """
    ids = [n.id for n in nodes]
    if not ids:
        return {}, {}

    source_alias = aliased(NodeModel)
    target_alias = aliased(NodeModel)
    stmt = (
        select(ContentLink, source_alias, target_alias)
        .join(source_alias, source_alias.id == ContentLink.source_node_id)
        .outerjoin(target_alias, target_alias.id == ContentLink.target_node_id)
        .where(or_(ContentLink.source_node_id.in_(ids), ContentLink.target_node_id.in_(ids)))
    )
    rows = (await session.execute(stmt)).all()

    def make_link(row: object) -> gql.ContentLink:
        link, src, tgt = row
        gql_link = gql.ContentLink(
            relation_label=link.relation_label,
            source_slug=src.slug if src else link.source_node_id.hex,
            target_slug=tgt.slug if tgt else link.target_node_id.hex,
        )
        gql_link._source_node_id = link.source_node_id
        gql_link._target_node_id = link.target_node_id
        return gql_link

    outgoing: dict[uuid.UUID, list[gql.ContentLink]] = {n: [] for n in ids}
    incoming: dict[uuid.UUID, list[gql.ContentLink]] = {n: [] for n in ids}
    for row in rows:
        link = row[0]
        gql_link = make_link(row)
        if link.source_node_id in outgoing:
            outgoing[link.source_node_id].append(gql_link)
        if link.target_node_id in incoming:
            incoming[link.target_node_id].append(gql_link)
    return outgoing, incoming


async def hydrate(
    session: AsyncSession, node_models: list[NodeModel], cache: Optional[dict[uuid.UUID, "gql.Node"]] = None
) -> list["gql.Node"]:
    if not node_models:
        return []
    cache = {} if cache is None else cache
    details = await _load_details(session, node_models)
    outgoing, incoming = await _load_links_by_node(session, node_models)

    gql_nodes: list[gql.Node] = []
    for model in node_models:
        if model.id in cache:
            gql_nodes.append(cache[model.id])
            continue
        node_type = model.node_type.value
        detail_rows = details.get(node_type, {})
        row = detail_rows.get(model.id)
        detail_kwargs = None
        if row is not None:
            base = {node_type: row}
            detail_kwargs = {_field_name(node_type): _build_detail(model, base)}
        node = gql.Node(
            id=model.id,
            slug=model.slug,
            node_type=gql.GQLNodeType(node_type),
            title=model.title,
            subtitle=model.subtitle,
            summary=model.summary,
            is_published=model.is_published,
            **({} if detail_kwargs is None else detail_kwargs),
        )
        node._outgoing = outgoing.get(model.id, [])
        node._incoming = incoming.get(model.id, [])
        cache[model.id] = node
        gql_nodes.append(node)
    return gql_nodes


async def load_node_by_slug(
    session: AsyncSession, slug: str, cache: Optional[dict[uuid.UUID, gql.Node]] = None
) -> Optional[gql.Node]:
    result = await session.execute(select(NodeModel).where(NodeModel.slug == slug))
    model = result.scalars().first()
    if model is None:
        return None
    hydrated = await hydrate(session, [model], cache=cache)
    return hydrated[0]


async def load_node_by_id(
    session: AsyncSession, node_id: uuid.UUID, cache: Optional[dict[uuid.UUID, gql.Node]] = None
) -> Optional[gql.Node]:
    result = await session.execute(select(NodeModel).where(NodeModel.id == node_id))
    model = result.scalars().first()
    if model is None:
        return None
    hydrated = await hydrate(session, [model], cache=cache)
    return hydrated[0]


async def load_daily_pick(
    session: AsyncSession,
    date: str,
    node_type: NodeType,
    cache: Optional[dict[uuid.UUID, gql.Node]] = None,
) -> Optional[gql.Node]:
    """Deterministically pick one published node of ``node_type`` for ``date``.

    ``date`` is an ISO ``YYYY-MM-DD`` string. The pick is stable per day (the
    same date always yields the same node) with no database writes: we derive an
    integer from the date string via a 64-bit FNV-1a hash, then index into the
    node ids sorted by ``slug`` — a stable business ordering that returns the
    same node on every backend across reseeds (node ``id`` is a random UUID, so
    id-ordering would reshuffle the daily picks on every reseed).
    """
    ids = list(
        (
            await session.execute(
                select(NodeModel.id)
                .where(
                    NodeModel.node_type == node_type,
                    NodeModel.is_published.is_(True),
                )
                .order_by(NodeModel.slug)
            )
        ).scalars().all()
    )
    if not ids:
        return None

    hash_val = 0xCBF29CE484222325
    for ch in date.encode("utf-8"):
        hash_val ^= ch
        hash_val = (hash_val * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
    index = hash_val % len(ids)
    return await load_node_by_id(session, ids[index], cache=cache)


def _linked_to_exists_condition(
    node_type: Optional[NodeType], target_id: uuid.UUID
) -> Optional[object]:
    """A ``WHERE``/``stmt.where()`` condition restricting ``NodeModel.id`` to
    nodes that relate to ``target_id`` through existing links.

    - stories: the story's ``source_text_node_id`` is ``target_id``
    - festivals/practices/temples: a content link with the deity labels
      connects the node and ``target_id`` in either direction
    - anything else: no graph-derived grouping, so ``None`` (caller treats as
      "no filter possible" and returns an empty list)
    """
    if node_type is NodeType.story:
        return (
            select(Story.node_id)
            .where(
                Story.node_id == NodeModel.id,
                Story.source_text_node_id == target_id,
            )
            .exists()
        )
    if node_type in (NodeType.festival, NodeType.practice, NodeType.temple):
        labels = _FESTIVAL_DEITY_LABELS if node_type is NodeType.festival else (
            _PRACTICE_DEITY_LABELS if node_type is NodeType.practice else _TEMPLE_DEITY_LABELS
        )
        return (
            select(ContentLink.id)
            .where(
                ContentLink.relation_label.in_(labels),
                or_(
                    and_(
                        ContentLink.source_node_id == NodeModel.id,
                        ContentLink.target_node_id == target_id,
                    ),
                    and_(
                        ContentLink.source_node_id == target_id,
                        ContentLink.target_node_id == NodeModel.id,
                    ),
                ),
            )
            .exists()
        )
    return None


async def load_filter_options(
    session: AsyncSession, node_type: Optional[NodeType]
) -> list[tuple[str, str, int]]:
    """Available ``(slug, title, count)`` filter chips for a browse category,
    derived purely from existing data (see ``nodes(linkedTo)``)."""
    if node_type is NodeType.story:
        counts = {
            source_id: int(count)
            for source_id, count in (
                await session.execute(
                    select(Story.source_text_node_id, func.count(Story.node_id))
                    .where(Story.source_text_node_id.is_not(None))
                    .group_by(Story.source_text_node_id)
                )
            ).all()
        }
        texts = (
            await session.execute(
                select(NodeModel.id, NodeModel.slug, NodeModel.title)
                .join(Text, Text.node_id == NodeModel.id)
                .where(NodeModel.node_type == NodeType.text)
            )
        ).all()
        options = [
            (slug, title, counts[node_id])
            for node_id, slug, title in texts
            if counts.get(node_id, 0) > 0
        ]
        return sorted(options, key=lambda o: (-o[2], o[1]))

    if node_type in (NodeType.festival, NodeType.practice, NodeType.temple):
        container_type = NodeType.festival if node_type is NodeType.festival else (
            NodeType.practice if node_type is NodeType.practice else NodeType.temple
        )
        labels = _FESTIVAL_DEITY_LABELS if node_type is NodeType.festival else (
            _PRACTICE_DEITY_LABELS if node_type is NodeType.practice else _TEMPLE_DEITY_LABELS
        )
        container_ids = set(
            (
                await session.execute(
                    select(NodeModel.id).where(NodeModel.node_type == container_type)
                )
            ).scalars().all()
        )
        link_rows = (
            await session.execute(
                select(ContentLink.source_node_id, ContentLink.target_node_id)
                .where(ContentLink.relation_label.in_(labels))
            )
        ).all()
        other_counts: dict[uuid.UUID, int] = {}
        for source_id, target_id in link_rows:
            if source_id in container_ids:
                other_id = target_id
            elif target_id in container_ids:
                other_id = source_id
            else:
                continue
            other_counts[other_id] = other_counts.get(other_id, 0) + 1
        if not other_counts:
            return []
        meta = {
            row[0]: (row[1], row[2])
            for row in (
                await session.execute(
                    select(NodeModel.id, NodeModel.slug, NodeModel.title)
                    .where(
                        NodeModel.id.in_(list(other_counts)),
                        NodeModel.node_type == NodeType.deity,
                    )
                )
            ).all()
        }
        options = [
            (slug, title, other_counts[node_id])
            for node_id, (slug, title) in meta.items()
        ]
        return sorted(options, key=lambda o: (-o[2], o[1]))

    return []


async def load_nodes(
    session: AsyncSession,
    node_type: Optional[NodeType] = None,
    search: Optional[str] = None,
    linked_to: Optional[str] = None,
    published_only: bool = True,
    limit: int = 50,
    offset: int = 0,
    cache: Optional[dict[uuid.UUID, gql.Node]] = None,
) -> list[gql.Node]:
    stmt = select(NodeModel)
    if node_type is not None:
        stmt = stmt.where(NodeModel.node_type == node_type)
    if published_only:
        stmt = stmt.where(NodeModel.is_published.is_(True))
    if search:
        like = f"%{search}%"
        stmt = stmt.where(
            or_(
                NodeModel.title.ilike(like),
                NodeModel.slug.ilike(like),
                NodeModel.summary.ilike(like),
            )
        )
    if linked_to:
        # NB: go through execute() (not session.scalar) so this stays
        # serialized under SerializedSession — sibling GraphQL fields run
        # concurrently and would otherwise race on connection provisioning.
        target_id = (
            await session.execute(select(NodeModel.id).where(NodeModel.slug == linked_to))
        ).scalar()
        if target_id is None:
            return []
        condition = _linked_to_exists_condition(node_type, target_id)
        if condition is None:
            return []
        stmt = stmt.where(condition)
    stmt = stmt.order_by(NodeModel.title).limit(limit).offset(offset)
    result = await session.execute(stmt)
    models = result.scalars().all()
    return await hydrate(session, models, cache=cache)


async def load_graph_mesh(
    session: AsyncSession,
) -> tuple[list[gql.GraphNodeRef], list[gql.GraphEdge]]:
    """The full knowledge graph, flat: every published node plus every content
    link between published endpoints, both deterministic (nodes ordered by
    title, edges by relation label then source/target slug) for a stable map
    across renders, restarts, and reseeds."""
    node_rows = (
        await session.execute(
            select(NodeModel.id, NodeModel.slug, NodeModel.node_type, NodeModel.title)
            .where(NodeModel.is_published.is_(True))
            .order_by(NodeModel.title)
        )
    ).all()
    nodes = [
        gql.GraphNodeRef(
            id=row[0],
            slug=row[1],
            node_type=gql.GQLNodeType(row[2].value),
            title=row[3],
        )
        for row in node_rows
    ]

    existing_slugs = {row[1] for row in node_rows}
    source_alias = aliased(NodeModel)
    target_alias = aliased(NodeModel)
    links = (
        await session.execute(
            select(ContentLink.relation_label, source_alias.slug, target_alias.slug)
            .join(source_alias, source_alias.id == ContentLink.source_node_id)
            .join(target_alias, target_alias.id == ContentLink.target_node_id)
            .order_by(ContentLink.relation_label, source_alias.slug, target_alias.slug)
        )
    ).all()
    edges = [
        gql.GraphEdge(relation_label=label, source_slug=source_slug, target_slug=target_slug)
        for label, source_slug, target_slug in links
        if source_slug in existing_slugs and target_slug in existing_slugs
    ]
    return nodes, edges