"""Shared pytest fixtures.

The test configuration runs against its own PostgreSQL database
(``scripture_companion_test``) by pointing ``DATABASE_URL`` at it before any
``app.*`` module is imported (env vars override the ``.env`` file in
pydantic-settings). The schema is applied once at import time via Alembic; each
test then receives a freshly seeded database through the ``db`` fixture.
"""

from __future__ import annotations

import os
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql+asyncpg://scripture:scripture@localhost:5433/scripture_companion_test",
)

# Must be set before any `app.*` import (alembic/env.py reads it via
# get_settings()); environment variables take precedence over the .env file.
os.environ["DATABASE_URL"] = TEST_DATABASE_URL

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402

command.upgrade(Config(str(BACKEND_DIR / "alembic.ini")), "head")


@pytest.fixture
async def db():
    """A SQLAlchemy session with a freshly truncated and seeded database.

    Re-running the seed per test is fast (~80 nodes) and gives every test an
    identical, predictable dataset without cross-test contamination.
    """
    from app.database import SessionLocal
    from app.seed.run_seed import run_seed

    async with SessionLocal() as session:
        await run_seed(session)
        yield session


@pytest.fixture(autouse=True)
def _reset_chat_controls():
    """Reset anonymous-chat abuse/cost controls before every test.

    The production limiter is process-global; without a reset, budget state
    would leak between tests. Tests get a permissive limiter by default (the
    same ``allow`` behaviour but no practical limits) and may install a strict
    one for explicit 429 tests. Identity requirements stay whatever settings
    dictate so the deny-missing-identity path is exercised by default.
    """
    from app.config import get_settings
    from app.main import app
    from app.rate_limit import RateLimiter

    settings = get_settings()
    app.state.rate_limiter = RateLimiter(
        daily_budget=1_000_000,
        min_interval_seconds=0.0,
    )
    app.state.chat_require_identity = settings.chat_require_identity
    yield


@pytest.fixture
async def api():
    """An httpx client wired to the FastAPI app over ASGI."""
    import httpx

    from app.main import app

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client