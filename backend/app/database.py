from collections.abc import AsyncGenerator
from typing import Any

import asyncio

from sqlalchemy.ext.asyncio import (AsyncEngine, AsyncSession,
                                    async_sessionmaker, create_async_engine)
from sqlalchemy.orm import DeclarativeBase

from app.config import get_settings

settings = get_settings()

engine: AsyncEngine = create_async_engine(settings.database_url, echo=False, pool_pre_ping=True)

SessionLocal: async_sessionmaker[AsyncSession] = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)


class SerializedSession:
    """AsyncSession wrapper that serializes database access on one connection.

    graphql-core resolves sibling fields concurrently, which would otherwise
    trip SQLAlchemy's "concurrent operations are not permitted" guard on a
    shared AsyncSession. All I/O here flows through a single asyncio.Lock so
    request-level use is effectively single-flight (ordering does not matter
    for read-only GraphQL traffic).
    """

    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._lock = asyncio.Lock()

    async def execute(self, *args: Any, **kwargs: Any) -> Any:
        async with self._lock:
            return await self._session.execute(*args, **kwargs)

    async def get(self, *args: Any, **kwargs: Any) -> Any:
        async with self._lock:
            return await self._session.get(*args, **kwargs)

    async def commit(self) -> None:
        async with self._lock:
            await self._session.commit()

    async def rollback(self) -> None:
        async with self._lock:
            await self._session.rollback()

    async def close(self) -> None:
        async with self._lock:
            await self._session.close()

    async def flush(self) -> None:
        async with self._lock:
            await self._session.flush()

    def add(self, instance: Any) -> None:
        return self._session.add(instance)

    def add_all(self, instances: Any) -> None:
        return self._session.add_all(instances)

    def delete(self, instance: Any) -> None:
        return self._session.delete(instance)

    def __getattr__(self, name: str) -> Any:
        return getattr(self._session, name)


class Base(DeclarativeBase):
    """Declarative base shared by all ORM models."""


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency that yields a database session."""
    async with SessionLocal() as session:
        yield session