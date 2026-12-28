# Phase 2 Build Prompt — FastAPI Content API

Copy everything below the line into a coding LLM/agent (e.g. Claude Code) along with the `schema.sql` file and the Phase 1 research report as reference documents.

---

## Context

I'm building a Hindu scripture/mythology app called [Scripture Companion]. Phase 1 (schema design + content research) is done. I need you to build Phase 2: a FastAPI backend that serves this content via GraphQL, backed by Postgres, with a re-runnable seed script and a test suite. This backend will later also host a RAG chatbot (Phase 3), so structure it to accommodate that without needing a rewrite — but do NOT build the chatbot now, only the content API.

I'm attaching the finalized database schema (`schema.sql`) and the Phase 1 content research report. Use the schema exactly as given — do not redesign it. Some content in the research report is flagged as unverified (dates, a few verses/stories) — seed it as-is anyway; I will correct specific rows later. Do not "fix" or invent replacement content yourself.

## Tech stack (fixed — do not substitute)

- **FastAPI** — web framework
- **SQLAlchemy 2.x** (async) — ORM
- **Alembic** — migrations
- **Strawberry GraphQL** — GraphQL layer
- **Postgres + pgvector** — database (pgvector unused for now, but the extension and `chunks` table should exist per the schema, ready for Phase 3)
- **Pydantic v2** — validation, used alongside Strawberry types where needed
- **pytest** + **pytest-asyncio** + **httpx** — testing
- **Poetry** or **uv** for dependency management (your choice, pick one and be consistent)

## Required folder structure

```
scripture-companion-backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app entrypoint, mounts GraphQL router
│   ├── config.py                  # settings via pydantic-settings (DB URL, env vars)
│   ├── database.py                # async engine/session setup
│   ├── models/                    # SQLAlchemy ORM models, one file per table group
│   │   ├── __init__.py
│   │   ├── node.py                 # Node model + node_type enum
│   │   ├── deity.py
│   │   ├── text.py                 # Text + TextUnit models
│   │   ├── story.py
│   │   ├── festival.py
│   │   ├── practice.py
│   │   ├── concept.py
│   │   ├── content_link.py
│   │   ├── media.py
│   │   └── chunk.py                 # present now for Phase 3, unused for now
│   ├── graphql/
│   │   ├── __init__.py
│   │   ├── schema.py                # Strawberry schema assembly
│   │   ├── types.py                 # Strawberry types mirroring models
│   │   ├── queries.py                # query resolvers (node by slug, list by type, search)
│   │   └── loaders.py                # dataloaders for batching linked-node fetches (avoid N+1)
│   ├── services/
│   │   └── content_links.py         # helper functions: get related nodes for a given node (both directions)
│   └── seed/
│       ├── __init__.py
│       ├── seed_data/                # structured seed content, one file per cluster
│       │   ├── krishna.py
│       │   ├── shiva.py
│       │   ├── ganesha.py
│       │   ├── durga.py
│       │   └── rama.py
│       └── run_seed.py               # entrypoint: clears + reseeds the DB
├── alembic/
│   ├── versions/
│   └── env.py
├── tests/
│   ├── conftest.py                  # test DB fixture (separate test database or transactional rollback)
│   ├── test_models.py               # model/constraint tests (e.g. no_self_link constraint)
│   ├── test_content_links.py        # graph traversal tests
│   ├── test_graphql_queries.py       # end-to-end GraphQL query tests against seeded data
│   └── test_seed_integrity.py        # sanity checks on seeded data itself
├── alembic.ini
├── pyproject.toml
├── .env.example
└── README.md
```

## Implementation steps (do these in order)

### 1. Project setup
- Initialize the project with the dependency manager, add all packages listed above.
- Set up `.env.example` with `DATABASE_URL` and any other config needed.
- Set up `app/config.py` using pydantic-settings to load env vars.

### 2. Database + models
- Set up `app/database.py` with an async SQLAlchemy engine and session dependency for FastAPI.
- Implement all SQLAlchemy models exactly matching `schema.sql` — same table names, column names, types, constraints, and indexes. Use the polymorphic `nodes` table pattern as given (shared `node_id` primary keys on detail tables).
- Set up Alembic, generate an initial migration from the models, and confirm it matches `schema.sql` structurally (enums, constraints, indexes included).
- Run the migration against a local Postgres instance and confirm it applies cleanly.

### 3. Seed data + seed script
- Convert the Phase 1 research report into structured Python data files under `app/seed/seed_data/`, one file per cluster (Krishna, Shiva, Ganesha, Durga, Rama), each exporting the nodes/details/links for that cluster in a plain structured format (e.g. list of dicts or dataclasses) — not raw SQL.
- Write `run_seed.py` to: (a) clear existing seeded data (safe truncate, not full DB drop), (b) insert all nodes and detail rows for all 5 clusters, (c) insert all `content_links` rows from each cluster's suggested links section.
- Make the seed script idempotent and re-runnable — running it twice should not create duplicates or error (use upserts keyed on `slug`, or clear-then-insert).
- Preserve `source_attribution` and any "uncertainty flag" text from the report as data (e.g. append flagged notes into the `commentary` or a dedicated notes field if one exists) so flagged content stays traceable in the DB, not silently dropped.

### 4. GraphQL layer
- Build Strawberry types mirroring the models: `Deity`, `Story`, `Festival`, `Practice`, `Concept`, `Text`, `Verse` (TextUnit), each including a `related` field that resolves linked nodes via `content_links` (both directions — source and target).
- Implement dataloaders (`graphql/loaders.py`) so fetching a node's related items doesn't trigger N+1 queries.
- Core queries to implement:
  - `node(slug: String!)` — fetch any node by slug, resolved to its concrete type, including its `related` nodes
  - `nodesByType(type: NodeType!)` — list/browse query, paginated
  - `search(query: String!)` — basic text search across node titles/summaries (simple ILIKE for now, not full-text search — that's a later optimization)
- Mount the GraphQL router in `app/main.py` with the GraphQL Playground/GraphiQL UI enabled in development.

### 5. Content-editing helper script
- A small CLI script (can live in `app/seed/` or a separate `scripts/` folder) that lets me add or edit a single node and its links without writing raw SQL or re-running the full seed — needed for ongoing content corrections after Phase 2 ships.

## Testing requirements

Do not skip this — write real tests, not placeholders.

1. **Test DB setup** (`conftest.py`): use a separate test database (or a transactional fixture that rolls back after each test) so tests never touch dev data. Document how to run tests in the README.
2. **Model/constraint tests**: confirm the `no_self_link` check constraint on `content_links` actually rejects a self-link; confirm unique constraints (slug uniqueness, `(text_node_id, parent_unit_id, sequence_number)` uniqueness) are enforced.
3. **Content-links traversal tests**: seed a small fixture cluster (doesn't need to be the full 5 — 3-4 linked nodes is enough), then test that fetching "related nodes for X" correctly returns links in both directions (X as source, X as target) and doesn't return duplicates.
4. **GraphQL query tests**: run actual GraphQL queries against the FastAPI test client with seeded data and assert on the response shape — specifically, test that querying Krishna returns his deity fields AND his linked Janmashtami/story/verse nodes in one nested response. This is the most important test in the whole suite — it's the proof that the interconnected-browsing model works end to end.
5. **Seed integrity tests**: after running the real seed script (against a test DB), assert basic sanity — expected number of nodes per type, no orphaned `content_links` (source/target both exist), no duplicate slugs.
6. Include a `README.md` section explaining how to run migrations, run the seed script, and run the test suite locally.

## Acceptance criteria (what "done" looks like)

- [ ] `alembic upgrade head` applies cleanly to a fresh Postgres DB matching `schema.sql`
- [ ] `python -m app.seed.run_seed` populates all 5 clusters and their content_links, and can be re-run safely
- [ ] GraphQL Playground is reachable locally and a query for `node(slug: "krishna")` returns the deity plus its related Janmashtami festival, a story, and a Gita verse in one response
- [ ] Full test suite passes (`pytest`)
- [ ] README documents setup, migration, seeding, and testing steps clearly enough that I can run this on a fresh machine

## Important constraints

- Do not modify the schema structure from `schema.sql` — if you believe a change is needed, flag it to me instead of changing it silently.
- Do not invent or "clean up" any flagged/uncertain content from the research report — seed it exactly as given, flags and all.
- Keep the chatbot/RAG code out of scope entirely for this phase — just make sure the `chunks` table and pgvector extension exist per the schema so Phase 3 has something to build on.

---

End of prompt.