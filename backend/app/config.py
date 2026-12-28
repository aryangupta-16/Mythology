from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings, loaded from environment variables / .env file."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Scripture Companion API"
    debug: bool = False
    # When false, the interactive GraphiQL playground is disabled at /graphql
    # and only programmatic POSTs are served. Force it off in production.
    graphql_playground: bool = False

    database_url: str = (
        "postgresql+asyncpg://scripture:scripture@localhost:5433/scripture_companion"
    )

    # Allowed CORS origins for the web client (React Native / Expo web dev
    # server). Native iOS/Android fetches are not subject to CORS, so this only
    # matters for `expo start --web` and any static web deployment. Override
    # with a JSON-formatted env var, e.g.
    # CORS_ORIGINS='["http://localhost:8080","https://app.example.com"]'
    cors_origins: List[str] = [
        "http://localhost:8081",
        "http://127.0.0.1:8081",
    ]

    # ------------------------------------------------------------------
    # Phase 3 — RAG chatbot
    # ------------------------------------------------------------------
    openai_api_key: str = ""
    # text-embedding-3-small has a NATIVE output of 1536 dimensions, which is
    # exactly what `chunks.embedding vector(1536)` declares in the schema, so
    # no schema change is needed for the chosen model.
    openai_embedding_model: str = "text-embedding-3-small"
    openai_chat_model: str = "gpt-4o-mini"
    tavily_api_key: str = ""
    # Top-N chunks fed to the LLM context, and the minimum cosine similarity a
    # retrieval hit must meet to count as grounded (pgvector cosine distance =
    # 1 - similarity, so the retriever compares against 1 - this value).
    rag_top_k: int = 5
    rag_similarity_threshold: float = 0.30

    # ------------------------------------------------------------------
    # Phase 3 hardening — chat abuse/cost controls & GraphQL guards
    # ------------------------------------------------------------------
    # A single anonymous device is allowed at most chat_daily_budget chat turns
    # per UTC day, and at most one turn per chat_min_interval_seconds. Budgets
    # are enforced per process by an in-memory window; a stateless DNS-like
    # store (Redis) is the upgrade path for multi-worker deployments.
    chat_daily_budget: int = 60
    chat_min_interval_seconds: float = 1.0
    # When true, POST /chat without any device identity (device_id or
    # session_id) is rejected, so abuse cannot hide behind a fresh session UUID.
    chat_require_identity: bool = True

    # GraphQL query guards (run on every request; no auth on the anonymous API).
    graphql_max_query_depth: int = 8
    graphql_max_query_tokens: int = 2048


@lru_cache
def get_settings() -> Settings:
    return Settings()