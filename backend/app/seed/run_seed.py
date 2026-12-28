"""Re-runnable content seeder for the Scripture Companion backend.

Loads all cluster files in ``app.seed.seed_data`` (krishna, shiva, ganesha,
durga, rama, vishnu, lakshmi, hanuman, parvati, temples, concepts), clears
existing content, then inserts nodes, their type-specific detail rows, and content links. The seed is idempotent: every run wipes
``nodes`` (and everything cascading from it) and rebuilds from source.

Usage (from the project root):

    python -m app.seed.run_seed

Behaviour notes
---------------
* ``text``, ``parent``, ``source_text`` values in the seed data are **slugs**;
  they are resolved to node ids here against the union of *all* clusters.
* Link targets that legitimately live outside the covered clusters (e.g.
  Radha, Shakti Peethas, Kartikeya) are **skipped and reported**, never
  invented or dropped silently.
* ``notes`` (structured kind "source" / "uncertainty") are kept as editorial
  reference in the seed files only; they are **not** persisted into user-facing
  content fields. Seeded content is clean, unflagged prose.
* All seeded nodes are marked published (``is_published`` = true).
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field

from sqlalchemy import text as sql_text
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import SessionLocal
from app.models import (
    Base,  # noqa: F401  (registers all models on the metadata)
    Concept,
    ContentLink,
    Deity,
    Festival,
    Node,
    NodeType,
    Practice,
    Story,
    Temple,
    Text,
    TextType,
    TextUnit,
    VerseUnitType,
)
from app.seed.seed_data import (
    concepts,
    durga,
    epics_gita,
    epics_mahabharata,
    epics_rama,
    epics_variety,
    ganesha,
    hanuman,
    krishna,
    lakshmi,
    parvati,
    rama,
    shiva,
    temples,
    vishnu,
)

CLUSTERS = (
    krishna,
    shiva,
    ganesha,
    durga,
    rama,
    vishnu,
    lakshmi,
    hanuman,
    parvati,
    temples,
    concepts,
    epics_gita,
    epics_mahabharata,
    epics_rama,
    epics_variety,
)


@dataclass
class SeedReport:
    """Summary of a seed run."""

    nodes_inserted: int = 0
    nodes_by_type: dict[str, int] = field(default_factory=dict)
    links_created: int = 0
    blank_links: int = 0
    skipped: list[str] = field(default_factory=list)

    def lines(self) -> list[str]:
        out = [
            "Seed run complete:",
            f"  nodes inserted:        {self.nodes_inserted}",
            f"  by type:               {sorted(self.nodes_by_type.items())}",
            f"  content links created: {self.links_created}",
            f"  blank links removed:   {self.blank_links}",
        ]
        if self.skipped:
            out.append("  link targets skipped (no such node, external cluster):")
            for note in self.skipped:
                out.append(f"    - {note}")
        else:
            out.append("  link targets skipped: (none — all resolved)")
        return out


def _collect_records() -> list[dict]:
    records: list[dict] = []
    for cluster in CLUSTERS:
        records.extend(cluster.RECORDS)
    return records


def _collect_links() -> list[tuple[str, str, str]]:
    links: list[tuple[str, str, str]] = []
    seen: set[tuple[str, str, str]] = set()
    for cluster in CLUSTERS:
        for link in cluster.LINKS:
            if link not in seen:
                seen.add(link)
                links.append(link)
    return links


def _apply_notes(node_type: str, detail: dict, notes: list[dict]) -> None:
    """Notes (kind "source"/"uncertainty") are editorial-only reference data.

    They are deliberately not persisted into any user-facing content field, so
    seeded descriptions/commentaries/attributions stay clean prose.
    """
    return


async def _clear_content(session: AsyncSession) -> None:
    await session.execute(
        sql_text("TRUNCATE nodes, content_links, media, chunks RESTART IDENTITY CASCADE")
    )


async def _insert_nodes(session: AsyncSession, records: list[dict]) -> dict[str, Node]:
    slug_to_node: dict[str, Node] = {}
    for record in records:
        slug: str = record["slug"]
        if slug in slug_to_node:
            raise ValueError(f"Duplicate slug across clusters: {slug!r}")
        node = Node(
            node_type=NodeType(record["node_type"]),
            slug=slug,
            title=record["title"],
            subtitle=record.get("subtitle"),
            summary=record.get("summary"),
            is_published=True,
        )
        session.add(node)
        slug_to_node[slug] = node
    await session.flush()
    return slug_to_node


def _deity_detail(node: Node, detail: dict) -> Deity:
    return Deity(
        node_id=node.id,
        description=detail.get("description"),
        domain=detail.get("domain"),
        aliases=detail.get("aliases") or [],
        primary_mantra=detail.get("primary_mantra"),
        family=detail.get("family"),
        iconography=detail.get("iconography"),
        forms=detail.get("forms"),
        temples=detail.get("temples"),
    )


def _text_detail(node: Node, detail: dict) -> Text:
    return Text(
        node_id=node.id,
        text_type=TextType(detail["text_type"]),
        description=detail.get("description"),
    )


def _story_detail(
    node: Node, detail: dict, slug_to_node: dict[str, Node], report: SeedReport
) -> Story:
    source_slug = detail.get("source_text")
    source_text_node_id = None
    if source_slug:
        source = slug_to_node.get(source_slug)
        if source is not None:
            source_text_node_id = source.id
        else:
            report.skipped.append(
                f"story {node.slug!r}: unresolvable source_text {source_slug!r}"
            )
    return Story(
        node_id=node.id,
        source_text_node_id=source_text_node_id,
        body=detail.get("body"),
        sequence_number=detail.get("sequence_number"),
    )


def _festival_detail(node: Node, detail: dict) -> Festival:
    return Festival(
        node_id=node.id,
        significance=detail.get("significance"),
        calendar_rule=detail.get("calendar_rule"),
        region=detail.get("region"),
    )


def _practice_detail(node: Node, detail: dict) -> Practice:
    return Practice(
        node_id=node.id,
        purpose=detail.get("purpose"),
        frequency=detail.get("frequency"),
        steps=detail.get("steps") or [],
    )


def _concept_detail(node: Node, detail: dict) -> Concept:
    return Concept(node_id=node.id, description=detail.get("description"))


def _verse_detail(
    node: Node, detail: dict, slug_to_node: dict[str, Node], report: SeedReport
) -> TextUnit | None:
    text_slug = detail.get("text")
    text_node = slug_to_node.get(text_slug) if text_slug else None
    if text_node is None:
        report.skipped.append(
            f"verse {node.slug!r}: unresolvable text {text_slug!r}"
        )
        return None

    parent_unit_id = None
    parent_slug = detail.get("parent")
    if parent_slug:
        parent = slug_to_node.get(parent_slug)
        if parent is not None:
            parent_unit_id = parent.id
        else:
            report.skipped.append(
                f"verse {node.slug!r}: unresolvable parent unit {parent_slug!r}"
            )

    return TextUnit(
        node_id=node.id,
        text_node_id=text_node.id,
        parent_unit_id=parent_unit_id,
        unit_type=VerseUnitType(detail["unit_type"]),
        sequence_number=detail["sequence_number"],
        # Original-language (Sanskrit/Devanagari) text, optional; nulls fall
        # back to the translation for the audio feature.
        text_content=detail.get("text_content"),
        translation=detail.get("translation"),
        commentary=detail.get("commentary"),
        source_attribution=detail.get("source_attribution"),
    )


async def _insert_details(
    session: AsyncSession,
    records: list[dict],
    slug_to_node: dict[str, Node],
    report: SeedReport,
) -> None:
    # Two passes so foreign keys always resolve at flush time:
    #   pass 1: deities, texts, festivals, practices, concepts (no FK to other
    #           detail tables)
    #   pass 2: stories and verses, which reference texts (source_text_node_id
    #           / text_node_id) and text_units (parent_unit_id).
    leaf = [r for r in records if r["node_type"] not in {"story", "verse"}]
    referencing = [r for r in records if r["node_type"] in {"story", "verse"}]

    for record in leaf:
        await _insert_detail_row(session, record, slug_to_node, report)
    await session.flush()

    for record in referencing:
        await _insert_detail_row(session, record, slug_to_node, report)
    await session.flush()


async def _insert_detail_row(
    session: AsyncSession,
    record: dict,
    slug_to_node: dict[str, Node],
    report: SeedReport,
) -> None:
    node = slug_to_node[record["slug"]]
    detail = dict(record["detail"])
    _apply_notes(record["node_type"], detail, record.get("notes") or [])

    if record["node_type"] == "deity":
        session.add(_deity_detail(node, detail))
    elif record["node_type"] == "text":
        session.add(_text_detail(node, detail))
    elif record["node_type"] == "story":
        session.add(_story_detail(node, detail, slug_to_node, report))
    elif record["node_type"] == "festival":
        session.add(_festival_detail(node, detail))
    elif record["node_type"] == "practice":
        session.add(_practice_detail(node, detail))
    elif record["node_type"] == "concept":
        session.add(_concept_detail(node, detail))
    elif record["node_type"] == "temple":
        session.add(
            Temple(
                node_id=node.id,
                location=detail.get("location"),
                description=detail.get("description"),
                temple_type=detail.get("temple_type"),
            )
        )
    elif record["node_type"] == "verse":
        unit = _verse_detail(node, detail, slug_to_node, report)
        if unit is not None:
            session.add(unit)
    else:
        raise ValueError(
            f"Unknown node_type {record['node_type']!r} for slug {record['slug']!r}"
        )


async def _insert_links(
    session: AsyncSession,
    links: list[tuple[str, str, str]],
    slug_to_node: dict[str, Node],
    report: SeedReport,
) -> None:
    for source_slug, target_slug, relation in links:
        source = slug_to_node.get(source_slug)
        target = slug_to_node.get(target_slug)
        if source is None or target is None:
            report.skipped.append(
                f"{source_slug} -> {target_slug} ({relation}): "
                f"missing {source_slug if source is None else target_slug!r}"
            )
            continue
        if source.id == target.id:
            report.blank_links += 1
            report.skipped.append(f"{source_slug} -> {source_slug}: self link dropped")
            continue
        session.add(
            ContentLink(
                source_node_id=source.id,
                target_node_id=target.id,
                relation_label=relation,
            )
        )
        report.links_created += 1
    await session.flush()


async def run_seed(session: AsyncSession) -> SeedReport:
    report = SeedReport()
    records = _collect_records()
    links = _collect_links()

    await _clear_content(session)

    slug_to_node = await _insert_nodes(session, records)
    for node in slug_to_node.values():
        report.nodes_inserted += 1
        report.nodes_by_type[node.node_type.value] = (
            report.nodes_by_type.get(node.node_type.value, 0) + 1
        )

    await _insert_details(session, records, slug_to_node, report)
    await _insert_links(session, links, slug_to_node, report)

    await session.commit()
    return report


async def main() -> None:
    async with SessionLocal() as session:
        report = await run_seed(session)
    print("\n".join(report.lines()))


if __name__ == "__main__":
    asyncio.run(main())