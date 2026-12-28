"""FastAPI application entrypoint.

Serves the GraphQL schema (with an interactive GraphiQL playground at /graphql
in any environment) and a tiny health endpoint.

Run with:  uvicorn app.main:app --reload
"""

from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter

from app.config import get_settings
from app.database import SerializedSession, SessionLocal
from app.graphql.schema import schema
from app.rate_limit import RateLimiter
from app.rag.chat_service import RagService
from app.rag.embeddings import OpenAICompleter, OpenAIEmbedder
from app.rag.web_fallback import TavilySearcher
from app.routers.chat import router as chat_router

settings = get_settings()

app = FastAPI(title=settings.app_name, debug=settings.debug)

# Allow the web client (Expo/React Native web dev server on :8081, plus any
# configured origin) to call the API cross-origin. Native apps bypass CORS.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def build_rag_service() -> RagService:
    """Construct the production chat service (OpenAI + optional Tavily)."""
    return RagService(
        embedder=OpenAIEmbedder(),
        responder=OpenAICompleter(),
        web_searcher=TavilySearcher() if settings.tavily_api_key else None,
        top_k=settings.rag_top_k,
        similarity_threshold=settings.rag_similarity_threshold,
    )


app.state.rag = build_rag_service()
app.state.rate_limiter = RateLimiter(
    daily_budget=settings.chat_daily_budget,
    min_interval_seconds=settings.chat_min_interval_seconds,
)
app.state.chat_require_identity = settings.chat_require_identity


async def get_graphql_context(request: Request) -> AsyncIterator[dict[str, Any]]:
    # One async session per GraphQL request; the per-request node cache makes
    # repeated Node lookups (via ContentLink endpoints, verse parents, etc.)
    # free for the duration of the request. Sessions are wrapped in a
    # SerializedSession because graphql-core resolves sibling fields
    # concurrently, which a shared AsyncSession does not allow.
    async with SessionLocal() as session:
        yield {"session": SerializedSession(session), "node_cache": {}}


# The GraphQL schema is anonymous, so queries are bounded: depth and token
# limits are enforced on every request (not just expensive field queries), and
# the interactive GraphiQL playground is only served when explicitly enabled —
# never in production, where only programmatic POSTs are allowed.
graphql_app = GraphQLRouter(
    schema,
    context_getter=get_graphql_context,
    graphql_ide=settings.graphql_playground,
)
app.include_router(graphql_app, prefix="/graphql")
app.include_router(chat_router)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/")
async def root() -> dict[str, str]:
    return {"app": settings.app_name, "graphql": "/graphql", "chat": "/chat"}