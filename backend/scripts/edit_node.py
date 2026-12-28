"""Maintenance CLI for editing a single node in the content database.

Intended to fix a specific incorrect content node (title, summary, long-form
detail field, translation/commentary, or a content link) without re-running the
whole seed.

Examples
--------
    python -m scripts.edit_node show ramayana
    python -m scripts.edit_node upsert krishna --title "Krishna (Vasudeva)" \
        --node-type deity --summary "..." \
        --detail-json '{"description":"...","domain":"...","aliases":[],"primary_mantra":"..."}'
    python -m scripts.edit_node upsert gita-2-20 --node-type verse \
        --detail-json '{"text":"bhagavad-gita","parent":"gita-ch-2","unit_type":"verse","sequence_number":20,"translation":"...","commentary":"..."}'
    python -m scripts.edit_node link death-of-kamsa krishna features_deity

``show`` prints the node's core fields, its type-specific detail row (with
[SOURCE]/[UNCERTAINTY FLAG] markers intact) and every content link touching it.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
import uuid
from typing import Optional

from sqlalchemy import select

from app.database import SessionLocal
from app.models import (
    Concept,
    ContentLink,
    Deity,
    Festival,
    Node,
    NodeType,
    Practice,
    Story,
    Text,
    TextType,
    TextUnit,
    VerseUnitType,
)
from app.services import content_links

# Map from node_type to the primary long-form field shown on screen (mirrors
# app/seed/run_seed.py).
_PRIMARY_LONG_FIELD = {
    "deity": "description",
    "text": "description",
    "story": "body",
    "festival": "significance",
    "practice": "purpose",
    "concept": "description",
}

# Type-specific detail columns (excl. node_id and FK columns).
_DETAIL_COLUMNS = {
    "deity": ("description", "domain", "aliases", "primary_mantra"),
    "text": ("text_type", "description"),
    "story": ("body", "sequence_number", "source_text"),
    "festival": ("significance", "calendar_rule", "region"),
    "practice": ("purpose", "frequency", "steps"),
    "concept": ("description",),
    "verse": (
        "unit_type",
        "sequence_number",
        "translation",
        "commentary",
        "source_attribution",
        "text",
        "parent",
    ),
}


async def _get_node(session, slug: str) -> Optional[Node]:
    return (
        (await session.execute(select(Node).where(Node.slug == slug)))
        .scalars()
        .first()
    )


async def _get_detail(session, node: Node):
    row = None
    if node.node_type == NodeType.deity:
        row = (await session.execute(select(Deity).where(Deity.node_id == node.id))).scalars().first()
    elif node.node_type == NodeType.text:
        row = (await session.execute(select(Text).where(Text.node_id == node.id))).scalars().first()
    elif node.node_type == NodeType.story:
        row = (await session.execute(select(Story).where(Story.node_id == node.id))).scalars().first()
    elif node.node_type == NodeType.festival:
        row = (await session.execute(select(Festival).where(Festival.node_id == node.id))).scalars().first()
    elif node.node_type == NodeType.practice:
        row = (await session.execute(select(Practice).where(Practice.node_id == node.id))).scalars().first()
    elif node.node_type == NodeType.concept:
        row = (await session.execute(select(Concept).where(Concept.node_id == node.id))).scalars().first()
    elif node.node_type == NodeType.verse:
        row = (await session.execute(select(TextUnit).where(TextUnit.node_id == node.id))).scalars().first()
    return row


async def show(slug: str) -> None:
    async with SessionLocal() as session:
        node = await _get_node(session, slug)
        if node is None:
            print(f"no node with slug {slug!r}")
            return
        row = await _get_detail(session, node)
        print(f"{node.title}  [{node.node_type.value}]  published={node.is_published}  id={node.id}")
        if node.subtitle:
            print(f"subtitle: {node.subtitle}")
        if node.summary:
            print(f"summary : {node.summary}")
        if row is not None:
            print("--- detail ---")
            columns = _DETAIL_COLUMNS.get(node.node_type.value, ())
            for col in columns:
                value = getattr(row, col, "n/a")
                print(f"{col}: {value}")
            if node.node_type == NodeType.story and row.source_text_node_id:
                print(f"(source_text node id: {row.source_text_node_id})")
            if node.node_type == NodeType.verse:
                print(f"(text node id: {row.text_node_id}; parent unit id: {row.parent_unit_id})")
        print("--- links ---")
        for relation, other_slug, src, tgt in await content_links.linked_slugs(session, node.id):
            direction = "->" if src == slug else "<-"
            print(f"  {relation}: {src} {direction} {tgt}")


async def _resolve_slug(session, slug: str) -> uuid.UUID | None:
    node = await _get_node(session, slug)
    return node.id if node else None


async def upsert(
    slug: str,
    node_type: str,
    title: Optional[str],
    subtitle: Optional[str],
    summary: Optional[str],
    published: Optional[bool],
    detail_json: Optional[str],
) -> None:
    async with SessionLocal() as session:
        node = await _get_node(session, slug)
        created = node is None
        if created:
            node = Node(
                node_type=NodeType(node_type),
                slug=slug,
                title=title or slug,
                is_published=True,
            )
            session.add(node)
        else:
            if node_type and NodeType(node_type) != node.node_type:
                print(f"error: node {slug!r} is of type {node.node_type.value}, not {node_type!r}")
                return
            if title is not None:
                node.title = title
            if subtitle is not None:
                node.subtitle = subtitle
            if summary is not None:
                node.summary = summary
            if published is not None:
                node.is_published = published
        await session.flush()

        detail = {}
        if detail_json:
            detail = json.loads(detail_json)
        row = await _get_detail(session, node)

        if node.node_type == NodeType.deity:
            if row is None:
                session.add(Deity(node_id=node.id))
                row = await _get_detail(session, node)
            row.description, row.domain = detail.get("description"), detail.get("domain")
            aliases = detail.get("aliases")
            if aliases is not None:
                row.aliases = aliases
            row.primary_mantra = detail.get("primary_mantra")
        elif node.node_type == NodeType.text:
            if row is None:
                session.add(Text(node_id=node.id))
                row = await _get_detail(session, node)
            if detail.get("text_type"):
                row.text_type = TextType(detail["text_type"])
            row.description = detail.get("description")
        elif node.node_type == NodeType.story:
            if row is None:
                session.add(Story(node_id=node.id))
                row = await _get_detail(session, node)
            row.body = detail.get("body")
            if detail.get("sequence_number") is not None:
                row.sequence_number = int(detail["sequence_number"])
            if detail.get("source_text") is not None:
                row.source_text_node_id = await _resolve_slug(session, detail["source_text"])
        elif node.node_type == NodeType.festival:
            if row is None:
                session.add(Festival(node_id=node.id))
                row = await _get_detail(session, node)
            row.significance, row.calendar_rule, row.region = (
                detail.get("significance"),
                detail.get("calendar_rule"),
                detail.get("region"),
            )
        elif node.node_type == NodeType.practice:
            if row is None:
                session.add(Practice(node_id=node.id))
                row = await _get_detail(session, node)
            row.purpose, row.frequency = detail.get("purpose"), detail.get("frequency")
            if detail.get("steps") is not None:
                row.steps = detail["steps"]
        elif node.node_type == NodeType.concept:
            if row is None:
                session.add(Concept(node_id=node.id))
                row = await _get_detail(session, node)
            row.description = detail.get("description")
        elif node.node_type == NodeType.verse:
            if row is None:
                session.add(TextUnit(node_id=node.id))
                row = await _get_detail(session, node)
            if detail.get("unit_type") is not None:
                row.unit_type = VerseUnitType(detail["unit_type"])
            if detail.get("sequence_number") is not None:
                row.sequence_number = int(detail["sequence_number"])
            row.translation, row.commentary, row.source_attribution = (
                detail.get("translation"),
                detail.get("commentary"),
                detail.get("source_attribution"),
            )
            if detail.get("text") is not None:
                row.text_node_id = await _resolve_slug(session, detail["text"])
            if detail.get("parent") is not None:
                row.parent_unit_id = await _resolve_slug(session, detail["parent"])

        await session.commit()
        print(f"{'created' if created else 'updated'} node {slug!r} ({node.node_type.value})")


async def link(source_slug: str, target_slug: str, relation: str) -> None:
    async with SessionLocal() as session:
        created, message = await content_links.ensure_link(session, source_slug, target_slug, relation)
        print(("created " if created else "skipped: ") + message)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="edit_node", description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)

    p_show = sub.add_parser("show", help="print a node's full record")
    p_show.add_argument("slug")

    p_up = sub.add_parser("upsert", help="create or update a node")
    p_up.add_argument("slug")
    p_up.add_argument("--node-type", default=None)
    p_up.add_argument("--title", default=None)
    p_up.add_argument("--subtitle", default=None)
    p_up.add_argument("--summary", default=None)
    p_up.add_argument("--unpublished", action="store_true")
    p_up.add_argument("--detail-json", default=None)

    p_link = sub.add_parser("link", help="add a content link by slug")
    p_link.add_argument("source_slug")
    p_link.add_argument("target_slug")
    p_link.add_argument("relation")

    return parser


async def _main(argv: Optional[list[str]] = None) -> None:
    args = build_parser().parse_args(argv)
    if args.command == "show":
        await show(args.slug)
    elif args.command == "upsert":
        published = False if args.unpublished else None
        await upsert(
            slug=args.slug,
            node_type=args.node_type,
            title=args.title,
            subtitle=args.subtitle,
            summary=args.summary,
            published=published,
            detail_json=args.detail_json,
        )
    elif args.command == "link":
        await link(args.source_slug, args.target_slug, args.relation)


def main(argv: Optional[list[str]] = None) -> None:
    asyncio.run(_main(argv))


if __name__ == "__main__":
    main(sys.argv[1:])