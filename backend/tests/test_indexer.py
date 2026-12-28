"""Indexer tests: covers every node, stores 1536-dim vectors, idempotent on
re-run, and groups chunks contiguously per node."""

from sqlalchemy import func, select

from app.models import Chunk, Node, NodeType
from app.rag.indexer import run_indexer
from tests.fakes import FakeEmbedder


async def test_indexer_indexes_every_published_node(db):
    published = (await db.execute(select(Node).where(Node.is_published.is_(True)))).scalars().all()
    assert published, "seed must contain published nodes"

    report = await run_indexer(db, FakeEmbedder())

    assert report.nodes_indexed == len(published)
    assert report.nodes_skipped == []
    chunks = (await db.execute(select(Chunk))).scalars().all()
    assert report.chunks_stored == len(chunks)
    assert len(set(c.node_id for c in chunks)) == report.nodes_indexed


async def test_indexer_stores_dimension_matching_schema(db):
    await run_indexer(db, FakeEmbedder())
    chunks = (await db.execute(select(Chunk))).scalars().all()
    assert chunks
    assert all(len(c.embedding) == 1536 for c in chunks)


async def test_indexer_is_idempotent_and_contiguous(db):
    r1 = await run_indexer(db, FakeEmbedder())
    r2 = await run_indexer(db, FakeEmbedder())

    assert r2.nodes_indexed == r1.nodes_indexed
    assert r2.chunks_stored == r1.chunks_stored

    count = (await db.execute(select(func.count()).select_from(Chunk))).scalar_one()
    assert count == r2.chunks_stored

    # chunk_index must be contiguous per node (delete-then-insert keyed on
    # (node_id, chunk_index) — no gaps, no duplicates, no stale rows).
    duplicates = (await db.execute(
        select(Chunk.node_id, Chunk.chunk_index)
        .group_by(Chunk.node_id, Chunk.chunk_index)
        .having(func.count() > 1)
    )).all()
    assert duplicates == []

    # every stored chunk_index < the count of chunks for that node -> no gaps.
    from sqlalchemy import text

    broken = (await db.execute(text(
        """
        select c.node_id, c.chunk_index
        from chunks c
        join (select node_id, count(*) as n from chunks group by node_id) s
          on s.node_id = c.node_id
        where c.chunk_index < 0 or c.chunk_index >= s.n
        """
    ))).all()
    assert broken == []


async def test_indexer_skips_contentless_nodes_correctly(db):
    # An unpublished node must not be indexed.
    from uuid import uuid4

    node = Node(node_type=NodeType.deity, slug=f"unpublished-{uuid4().hex[:8]}",
                title="Unpublished", is_published=False)
    db.add(node)
    await db.commit()

    report = await run_indexer(db, FakeEmbedder())
    assert node.slug not in report.nodes_skipped  # skipped only collects published-but-empty
    assert not (await db.execute(
        select(func.count()).select_from(Chunk).where(Chunk.node_id == node.id)
    )).scalar_one()