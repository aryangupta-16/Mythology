"""Tavily web-search wrapper, used only when app-content retrieval is
insufficient and the answer must be marked **ungrounded**."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from app.config import get_settings


@dataclass
class WebSearchResult:
    title: str
    url: str
    content: str


@dataclass
class TavilySearcher:
    """Thin async wrapper around Tavily's Python client.

    ``search(query)`` returns a compact, capped list of ``WebSearchResult``.
    Any Tavily failure (missing key, rate limit, network error) is surfaced as
    a ``TavilyUnavailable`` exception so the chat service can fall back to a
    plainly-labelled general-knowledge answer instead of a partial blend.
    """

    api_key: Optional[str] = None
    max_results: int = 4
    _client: Optional[object] = None

    async def search(self, query: str) -> list[WebSearchResult]:
        client = self._client or self._make_client()
        response = await client.search(query, max_results=self.max_results)
        if hasattr(response, "results"):
            raw_results = response.results
        elif isinstance(response, dict):
            raw_results = response.get("results", [])
        else:
            raw_results = response["results"]
        results: list[WebSearchResult] = []
        for r in raw_results or []:
            results.append(
                WebSearchResult(
                    title=r.get("title", ""),
                    url=r.get("url", ""),
                    content=(r.get("content") or "")[:1500],
                )
            )
        return results

    def _make_client(self):
        from tavily import AsyncTavilyClient

        api_key = self.api_key or get_settings().tavily_api_key
        if not api_key:
            raise TavilyUnavailable("TAVILY_API_KEY is not configured")
        self._client = AsyncTavilyClient(api_key=api_key)
        return self._client


class TavilyUnavailable(RuntimeError):
    """Raised when the Tavily search backend cannot be reached (no key,
    transport error, or empty response)."""