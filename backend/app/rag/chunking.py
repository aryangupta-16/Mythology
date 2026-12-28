"""Chunking strategy for indexing node content for retrieval.

Why this strategy
-----------------
Retrieval quality is dominated by chunk quality. We apply three rules:

1. **No silent content loss.** ``chunk_text`` splits text *by slicing the
   original string* (never by concatenating rebuilt fragments), so
   ``"".join(chunk_text(t, n)) == t`` always holds. Tests assert this
   invariant; a chunker that drops or duplicates content silently corrupts
   retrieval for every downstream question.

2. **One semantic unit per chunk.** Short content-bearing fields (a single
   verse, a practice) become one chunk. Longer fields (a deity biography, a
   story body) are split on natural boundaries — paragraph breaks first, then
   sentence breaks, then word breaks — so a chunk is a coherent span of prose,
   not an arbitrary token window.

3. **Chunks stay small enough to hit the most relevant span.** ``max_chars``
   (~2000, roughly 500 tokens) is comfortably under any embedding/LLM input
   limit while keeping neighbours (which the retriever later enriches via
   ``content_links``) the primary way to bridge across sections.

``content_for_node`` turns a node + its detail row into labelled plain text
(description / body / significance / translation ... labels included so the
embedding carries provenance and so the LLM can cite the source node).
"""

from __future__ import annotations

import uuid

from app.models import Deity, Festival, Node, Practice, Story, Text, TextUnit

# Target chunk size; deliberately modest so the boundary finder has room to
# snap to a paragraph/sentence end *within* the window.
DEFAULT_MAX_CHARS = 2000


def content_for_node(node: Node, detail) -> str:
    """Canonical, labelled content string for a node's detail row.

    ``detail`` is the node-type-specific ORM row (Deity/Story/Festival/
    Practice/Concept/Text/TextUnit). Labels keep each section self-describing.
    """
    node_type = node.node_type.value
    blocks: list[str] = []

    if node_type == "deity":
        if detail.description:
            blocks.append(detail.description)
        if detail.domain:
            blocks.append(f"Domain: {detail.domain}")
        if detail.aliases:
            blocks.append(f"Aliases: {', '.join(detail.aliases)}")
        if detail.primary_mantra:
            blocks.append(f"Primary mantra: {detail.primary_mantra}")
    elif node_type == "story":
        if detail.body:
            blocks.append(detail.body)
    elif node_type == "festival":
        if detail.significance:
            blocks.append(detail.significance)
        if detail.calendar_rule:
            blocks.append(f"Calendar rule: {detail.calendar_rule}")
        if detail.region:
            blocks.append(f"Region: {detail.region}")
    elif node_type == "practice":
        if detail.purpose:
            blocks.append(detail.purpose)
        if detail.frequency:
            blocks.append(f"Frequency: {detail.frequency}")
        for step in detail.steps or []:
            blocks.append(f"Step {step.get('step_number', '?')}. {step.get('instruction', '')}")
    elif node_type == "concept":
        if detail.description:
            blocks.append(detail.description)
    elif node_type == "temple":
        if detail.location:
            blocks.append(f"Location: {detail.location}")
        if detail.temple_type:
            blocks.append(f"Type: {detail.temple_type}")
        if detail.description:
            blocks.append(detail.description)
    elif node_type == "text":
        if detail.description:
            blocks.append(detail.description)
    elif node_type == "verse":
        if detail.translation:
            blocks.append(f"Translation: {detail.translation}")
        if detail.commentary:
            blocks.append(f"Commentary: {detail.commentary}")
        if detail.source_attribution:
            blocks.append(f"Source: {detail.source_attribution}")

    return "\n\n".join(blocks)


def _scan_end(text: str, start: int, max_chars: int) -> int:
    """Best slice end index in ``(start, start + max_chars]``.

    Three passes scanning backwards from the window end, preferring the latest
    (closest to the window end) paragraph boundary, then sentence, then word.
    A boundary is only accepted when it lands at least halfway through the
    window, so short content that fits easily stays in a single chunk instead
    of being shredded at every paragraph break. Returns the index *just after*
    the boundary so concatenation stays exact. Falls back to a hard cut at the
    window end so we always make progress.
    """
    window = min(len(text), start + max_chars)
    min_len = max_chars // 2

    for i in range(window, start, -1):
        j = i - 1
        if text[j] == "\n" and (j + 1 == len(text) or text[j + 1] == "\n") and i - start >= min_len:
            return i  # paragraph break (double newline) ends the chunk
    for i in range(window, start, -1):
        j = i - 1
        if text[j] in ".!?" and (j + 1 == len(text) or text[j + 1] in " \n") and i - start >= min_len:
            return i  # sentence end
    for i in range(window, start, -1):
        j = i - 1
        if text[j] == " " and i - start >= min_len:
            return i  # word boundary; the space starts the next chunk
    return window


def chunk_text(text: str, max_chars: int = DEFAULT_MAX_CHARS) -> list[str]:
    """Split ``text`` into ordered chunks that concatenate back to ``text``."""
    if not text:
        return []
    chunks: list[str] = []
    start = 0
    while start < len(text):
        end = _scan_end(text, start, max_chars)
        if end <= start:  # guard against pathological single-char windows
            end = min(len(text), start + max_chars)
            if end <= start:
                end = len(text)
        chunks.append(text[start:end])
        start = end
    return chunks


def build_chunk_texts(node: Node, detail) -> list[str]:
    """Chunk texts for a node, each prefixed with a citation header.

    The header repeats the node's slug/title so every embedding (and therefore
    every context block the LLM eventually sees) carries its own provenance.
    """
    content = content_for_node(node, detail)
    if not content.strip():
        return []
    header = f"# {node.title} — {node.node_type.value} (slug: {node.slug})"
    return [f"{header}\n{piece}" for piece in chunk_text(content)]