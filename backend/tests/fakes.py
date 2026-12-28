"""Deterministic fakes for the OpenAI/Tavily boundaries in Phase 3 tests.

``FakeEmbedder`` is a bag-of-words hashing embedder: identical texts always
produce identical 1536-dimension vectors, and overlapping vocabulary gives
positive cosine similarity — enough signal to exercise pgvector ranking and
grounding decisions without any network calls.

Terms on the first line get triple weight. Indexed chunk text always starts
with the citation header (``# <title> — <node type> (slug: …)``), so this makes
a document whose *title* matches the query's own words dominate a merely
related one — the same way a strong title/brand alignment wins in real semantic
retrieval, where plain bag-of-words frequencies would otherwise let any long,
topic-skewed description (or a cluster of short, keyword-dense neighbours)
crowd out the exact-titled node. The transform is symmetric (applied to both
query and document text), so an identical query and document still embed to the
same unit vector.
"""

from __future__ import annotations

import math
import re

from app.rag.web_fallback import WebSearchResult

_TOKEN_RE = re.compile(r"[a-z0-9]+")

# Multiplier for terms on the first line (the citation header, which is the
# node's title). See the module docstring for the rationale.
_HEADER_WEIGHT = 3.0


class FakeEmbedder:
    def __init__(self, dim: int = 1536) -> None:
        self.dim = dim

    async def embed(self, texts: list[str]) -> list[list[float]]:
        return [self._embed_one(t) for t in texts]

    def _embed_one(self, text: str) -> list[float]:
        vec = [0.0] * self.dim
        lines = (text or "").lower().split("\n")
        for line_no, line in enumerate(lines):
            weight = _HEADER_WEIGHT if line_no == 0 else 1.0
            for token in _TOKEN_RE.findall(line):
                bucket = abs(hash(token)) % self.dim
                vec[bucket] += weight
        norm = math.sqrt(sum(x * x for x in vec))
        if norm == 0.0:
            return vec
        return [x / norm for x in vec]


class FakeCompleter:
    """Records every chat-completion call and returns a canned response."""

    def __init__(self, response: str = "This is a canned assistant answer.") -> None:
        self.response = response
        self.calls: list[list[dict]] = []
        self.stream_calls: list[list[dict]] = []

    async def complete(self, messages: list[dict]) -> str:
        self.calls.append(messages)
        return self.response

    async def stream(self, messages: list[dict]):
        """Yields the canned response as word-by-word deltas so the SSE path is
        exercised like the real streaming client (which emits many chunks)."""
        self.stream_calls.append(messages)
        for i, word in enumerate(self.response.split(" ")):
            yield word + (" " if i < len(self.response.split(" ")) - 1 else "")


class FakeTavily:
    """Records search calls; returns canned results or raises on demand."""

    def __init__(self, results: list[dict] | None = None, error: Exception | None = None) -> None:
        self.results = results or [
            {"title": "General knowledge result", "url": "https://example.com", "content": "General encyclopedic content about the topic."}
        ]
        self.error = error
        self.called = False
        self.query: str | None = None

    async def search(self, query: str) -> list[WebSearchResult]:
        self.called = True
        self.query = query
        if self.error is not None:
            raise self.error
        return [WebSearchResult(**r) for r in self.results]