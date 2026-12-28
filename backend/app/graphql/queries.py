"""Root GraphQL query."""

from __future__ import annotations

from typing import Optional

import strawberry

from app.graphql import loaders
from app.graphql.types import (
    DailyFeature,
    GQLNodeType,
    GraphMesh,
    MantraOfTheDay,
    Node,
    NodeFilterOption,
)
from app.models import NodeType


@strawberry.type
class Query:
    @strawberry.field
    async def node(self, info: strawberry.Info, slug: str) -> Optional[Node]:
        """Fetch a single node (deity, story, festival, practice, concept,
        text, or verse) by its url-friendly slug, e.g. ``node(slug: "krishna")``."""
        session = info.context["session"]
        cache = info.context.setdefault("node_cache", {})
        return await loaders.load_node_by_slug(session, slug, cache=cache)

    @strawberry.field
    async def nodes(
        self,
        info: strawberry.Info,
        node_type: Optional[GQLNodeType] = None,
        search: Optional[str] = None,
        linked_to: Optional[str] = None,
        published_only: bool = True,
        limit: int = 50,
        offset: int = 0,
    ) -> list[Node]:
        """List nodes, optionally filtered by type, a title/slug/summary
        substring search, or a related-node slug (``linkedTo``).

        ``linkedTo`` filters by the content graph, using only existing links:
        stories return those whose source text is the given node; festivals
        and practices return those linked (via ``associated_deity`` /
        ``features_deity`` and ``ritual_of`` respectively) to the given node.
        """
        session = info.context["session"]
        cache = info.context.setdefault("node_cache", {})
        return await loaders.load_nodes(
            session,
            node_type=NodeType(node_type.value) if node_type else None,
            search=search,
            linked_to=linked_to,
            published_only=published_only,
            limit=limit,
            offset=offset,
            cache=cache,
        )

    @strawberry.field
    async def filter_options(self, info: strawberry.Info, node_type: GQLNodeType) -> list[NodeFilterOption]:
        """Data-driven filter chips for a browse category. Built entirely from
        existing data — for stories the source texts that contain them, for
        festivals/practices the deities they link to. Empty for categories that
        have no graph-derived grouping (deity, concept, text, verse)."""
        session = info.context["session"]
        rows = await loaders.load_filter_options(session, NodeType(node_type.value))
        return [NodeFilterOption(slug=slug, title=title, count=count) for slug, title, count in rows]

    @strawberry.field
    async def deities(
        self, info: strawberry.Info, limit: int = 50, offset: int = 0
    ) -> list[Node]:
        session = info.context["session"]
        cache = info.context.setdefault("node_cache", {})
        return await loaders.load_nodes(
            session,
            node_type=NodeType.deity,
            limit=limit,
            offset=offset,
            cache=cache,
        )

    @strawberry.field
    async def graph_mesh(self, info: strawberry.Info) -> GraphMesh:
        """The full browsable knowledge graph for the app's interactive map:
        every published node plus every content link, flat and deterministic.

        Clients lay it out client-side; no pagination is needed for the seeded
        catalog (~100 nodes / ~130 links), and the result is stable across
        renders, restarts, and reseeds.
        """
        session = info.context["session"]
        nodes, edges = await loaders.load_graph_mesh(session)
        return GraphMesh(nodes=nodes, edges=edges)

    @strawberry.field
    async def daily_feature(self, info: strawberry.Info, date: str) -> DailyFeature:
        """Deterministic daily picks for a devotional wall: a verse of the day
        and a mantra of the day. ``date`` is an ISO ``YYYY-MM-DD`` string;
        the same date always returns the same picks, with no DB writes, so the
        result is cacheable and stable across restarts/reseeds.
        """
        session = info.context["session"]
        cache = info.context.setdefault("node_cache", {})

        verse = await loaders.load_daily_pick(
            session, date, NodeType.verse, cache=cache
        )
        deity = await loaders.load_daily_pick(
            session, date, NodeType.deity, cache=cache
        )

        mantra = None
        if deity is not None:
            mantra_text = (deity.deity.primary_mantra if deity.deity else None) or None
            if mantra_text:
                mantra = MantraOfTheDay(mantra=mantra_text, node=deity)

        return DailyFeature(date=date, verse=verse, mantra=mantra)