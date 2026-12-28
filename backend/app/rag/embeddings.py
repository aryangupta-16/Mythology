"""OpenAI client wrappers for embeddings and chat completions.

Both wrappers keep the LLM SDK boundary small and shape the functions the chat
service depends on, so tests can substitute fakes easily.

Embedding model decision (flagged per the Phase 3 brief):
``text-embedding-3-small`` has a NATIVE output dimension of 1536, which matches
``chunks.embedding vector(1536)`` from the authoritative schema exactly. It is
also OpenAI's recommended default embedding model (cheaper than the legacy
ada-002 and better quality). We therefore do NOT change the schema dimension;
the chosen model is explicit and versioned in settings.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import List, Optional

from app.config import get_settings


@dataclass
class OpenAIEmbedder:
    """Batched wrapper around OpenAI's embeddings API.

    Exposes a single ``embed(texts) -> list[list[float]]`` method; batches
    inputs so large chunk sets are sent in efficient groups.
    """

    model: Optional[str] = None

    def __post_init__(self) -> None:
        self._client: Optional[object] = None

    @property
    def client(self):
        if self._client is None:
            from openai import AsyncOpenAI

            settings = get_settings()
            if not settings.openai_api_key:
                raise RuntimeError(
                    "OPENAI_API_KEY is not set. Add it to .env (or the "
                    "environment) before running the indexer or the chat endpoint."
                )
            self._client = AsyncOpenAI(api_key=settings.openai_api_key)
        return self._client

    async def embed(self, texts: List[str]) -> List[List[float]]:
        model = self.model or get_settings().openai_embedding_model
        vectors: List[List[float]] = []
        batch_size = 32
        for i in range(0, len(texts), batch_size):
            batch = texts[i : i + batch_size]
            response = await self.client.embeddings.create(model=model, input=batch)
            vectors.extend([item.embedding for item in response.data])
        return vectors

@dataclass
class OpenAICompleter:
    """Wrapper around OpenAI chat completions.

    ``complete(messages)`` takes a list of ``{"role": ..., "content": ...}``
    dicts (already including the system prompt) and returns the assistant
    text. ``stream(messages)`` is the async-generator variant yielding the
    same text token-by-token for SSE responses.
    """

    model: Optional[str] = None

    def __post_init__(self) -> None:
        self._client: Optional[object] = None

    @property
    def client(self):
        if self._client is None:
            from openai import AsyncOpenAI

            settings = get_settings()
            if not settings.openai_api_key:
                raise RuntimeError(
                    "OPENAI_API_KEY is not set. Add it to .env (or the "
                    "environment) before using the chat endpoint."
                )
            self._client = AsyncOpenAI(api_key=settings.openai_api_key)
        return self._client

    async def complete(self, messages: List[dict]) -> str:
        model = self.model or get_settings().openai_chat_model
        response = await self.client.chat.completions.create(
            model=model, messages=messages
        )
        return response.choices[0].message.content or ""

    async def stream(self, messages: List[dict]):
        model = self.model or get_settings().openai_chat_model
        response = await self.client.chat.completions.create(
            model=model, messages=messages, stream=True
        )
        async for chunk in response:
            if chunk.choices and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content