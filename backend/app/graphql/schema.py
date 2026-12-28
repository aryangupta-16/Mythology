"""Assembled GraphQL schema.

Query guards (depth + token limits) are attached here so they run on every
request regardless of how the schema is mounted; the interactive playground is
toggled separately by the FastAPI router.
"""

import strawberry

from app.config import get_settings
from app.graphql.queries import Query

settings = get_settings()

schema = strawberry.Schema(
    query=Query,
    extensions=[
        lambda: strawberry.extensions.QueryDepthLimiter(
            max_depth=settings.graphql_max_query_depth
        ),
        lambda: strawberry.extensions.MaxTokensLimiter(
            max_token_count=settings.graphql_max_query_tokens
        ),
    ],
)