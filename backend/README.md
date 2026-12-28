# Scripture Companion — Backend (Phase 3)

Async FastAPI + GraphQL (Strawberry) content API for the Scripture Companion app,
backed by PostgreSQL with `pgvector`, plus a REST chat service that grounds its
answers in the app's own content graph: OpenAI embeddings + pgvector retrieval,
content-link enrichment, and a Tavily/general-knowledge fallback. Answers are
clean prose with no visible source markers; a structured `grounded` flag is
tracked server-side (never silently mixed) but not shown to the user.

The content model is polymorphic: a single `nodes` table carries every entity
(deity, festival, practice, story, concept, text, verse), each extended by a
node-type-specific detail table, and a `content_links` table forms a typed
graph of `source -> target` relationships between nodes (e.g. a festival's
origin story, a story's source text, a verse's parent chapter).

## Stack

| Piece                      | Choice                                              |
| -------------------------- | --------------------------------------------------- |
| API                        | FastAPI + Strawberry GraphQL (`/graphql`, GraphiQL) |
| Chat                       | REST `/chat`, `/conversations/{id}`                 |
| ORM                        | SQLAlchemy 2.x (async, asyncpg)                     |
| DB                         | PostgreSQL 16 + `pgvector` (docker)                 |
| Migrations                 | Alembic                                             |
| Seed                       | `app.seed.run_seed` (re-runnable, idempotent)       |
| Embeddings / chat          | OpenAI (`text-embedding-3-small`, `gpt-4o-mini`)    |
| Web fallback               | Tavily                                              |
| Tests                      | pytest (+ pytest-asyncio, httpx)                    |

## Prerequisites

Docker running with the Postgres container on the host port `5433`:

```bash
docker run -d --name sc-postgres \
  -p 5433:5432 \
  -e POSTGRES_USER=scripture \
  -e POSTGRES_PASSWORD=scripture \
  -e POSTGRES_DB=scripture_companion \
  pgvector/pgvector:pg16
```

Create the test database once:

```bash
docker exec sc-postgres createdb -U scripture scripture_companion_test
```

## Setup

```bash
cd scripture-companion-backend
uv sync --dev
cp .env.example .env        # already points at the local container by default
```

Phase 3 needs API keys in `.env` for live chat/indexing (the automated test
suite uses fakes and never needs them):

```bash
OPENAI_API_KEY=sk-...
TAVILY_API_KEY=tvly-...
```

## Run

```bash
uv run uvicorn app.main:app --reload
```

- GraphQL playground / API: http://127.0.0.1:8000/graphql
- Health check: http://127.0.0.1:8000/health

## Apply migrations

```bash
uv run alembic upgrade head
```

The initial migration is structurally identical to the authoritative
`schema.sql` at the repository root (verified with `pg_dump`).

## Seed the database

```bash
uv run python -m app.seed.run_seed
```

The seeder loads the deity clusters, the epics clusters, and the concepts and
temples clusters
(`app/seed/seed_data/{krishna,shiva,ganesha,durga,rama,vishnu,lakshmi,hanuman,
parvati,temples,concepts,epics_gita,epics_mahabharata,epics_rama,epics_variety}.py`),
truncates `nodes`-owned tables, then inserts nodes, detail rows, and content
links. It is idempotent and reports linkage health:

- **204 nodes** — 14 deities, 16 festivals, 18 practices, 59 stories, 14 texts, 26 verses, 7 concepts, **50 temples**
- **260 content links**, all targets resolved, no self-links
- **Epics cluster** fills out the big texts without inventing scripture: all
  eighteen Gita chapters (`gita-chapter-1`…`gita-chapter-18`), an eight-arc
  Mahabharata walkthrough, and two Ramayana gaps (the princes' birth, the
  bridge to Lanka) — plain-language editorial guides resolved against the
  existing `bhagavad-gita` / `mahabharata` / `ramayana` text nodes, plus five
  new deities (Saraswati, Surya, Indra, Kartikeya, Kali), Ratha Yatra, Guru
  Purnima, Onam, and the practices of aarti and japa-mala. No new verse nodes:
  deep verse corpora must come from a verified public-domain edition.
- Deity profiles carry full detail rows: description, domain, aliases,
  primary mantra, **family, iconography, forms, and temples**.
- **Temples** (ninth node type, seeded from
  `app/seed/seed_data/temples.py`): each shrine row carries location,
  description, and a type badge (Jyotirlinga, Shakti Pitha, …), and links to
  the deity it is dedicated to via `dedicated_to` (55 links).
- Concepts are wired into the graph: verses `exemplifies` the concepts they
  teach; stories `teaches` them as narrative; stories `features_deity` the
  deities who appear in them.
- Content is **clean, unflagged prose**. Structured `notes` (kind
  `source`/`uncertainty`) are editorial reference in the seed files only and
  are never persisted into user-facing fields — no `[SOURCE]` /
  `[UNCERTAINTY FLAG]` markers reach the database.
- Link targets that live outside the covered clusters are skipped and
  reported, never invented.

## Index the content for chat

``postgres`` needs the `vector` extension enabled once (`docker exec
sc-postgres psql -U scripture -d scripture_companion -c "CREATE EXTENSION IF
NOT EXISTS vector;"`), then build/refresh the embeddings:

```bash
uv run python -m app.rag.indexer
```

The indexer walks every published node, chunks its canonical content, embeds
the whole corpus in batches, and delete-then-inserts rows keyed `(node_id,
chunk_index)` — so re-running after edits updates (never duplicates) vectors.
`text-embedding-3-small` outputs a native 1536-dimension vector, which is what
`chunks.embedding vector(1536)` already declares, so no schema change was
needed.

## Chat API

```bash
# ask a grounded question (omitting conversation_id starts a new conversation)
curl -s http://127.0.0.1:8000/chat \
  -H 'content-type: application/json' \
  -d '{"message":"What is the significance of Krishna Janmashtami?","device_id":"<device-ulid-or-uuid>"}'

# continue a conversation (multi-turn context) or view a past one
curl -s http://127.0.0.1:8000/chat -H 'content-type: application/json' \
  -d '{"message":"Tell me more","conversation_id":"<id>","device_id":"<device-ulid-or-uuid>"}'
curl -s http://127.0.0.1:8000/conversations/<id>

# list a device's conversations (newest activity first) for a history screen
curl -s "http://127.0.0.1:8000/conversations?device_id=<device-ulid-or-uuid>"

# stream an answer as server-sent events (same request shape as POST /chat)
curl -sN http://127.0.0.1:8000/chat/stream -H 'content-type: application/json' \
  -d '{"message":"What is the significance of Krishna Janmashtami?","device_id":"<device-ulid-or-uuid>"}'

# delete a conversation (cascades to its messages)
curl -s -X DELETE http://127.0.0.1:8000/conversations/<id>

# re-answer the last question of a conversation (replaces the last exchange;
# same request/response shape as POST /chat)
curl -s -X POST http://127.0.0.1:8000/conversations/<id>/regenerate \
  -H 'content-type: application/json' \
  -d '{"device_id":"<device-ulid-or-uuid>"}'
```

**Streaming.** `POST /chat/stream` is the SSE variant of `POST /chat`. Identity,
rate limiting, and conversation validation all run **before** the stream starts,
so `400`/`404`/`429` mean exactly the same thing on both endpoints. The stream
then emits `event: delta` (`{"text": "<token>"}`) repeatedly, and finishes with
`event: done` carrying the same `conversation_id`/`grounded`/`citations`/
`best_similarity`/`mode` payload `POST /chat` returns. A failure after the
stream started emits `event: error` instead. The turn is persisted exactly once,
on `done` — including crisis-turn support resources, which are appended as a
final delta regardless of model behaviour. A responder without a streaming
method falls back to a single full-text delta.

**Regenerate.** `POST /conversations/{id}/regenerate` re-answers a
conversation's last question: it prunes the final user+assistant exchange and
re-runs the retrieval-and-completion pipeline on the same question, returning
the same JSON shape as `POST /chat`. Because the old exchange is *replaced* (not
duplicated), regenerating produces exactly one user and one assistant message
per turn. A `409` is returned when the conversation has no complete last
exchange to regenerate. Identity and rate limiting behave exactly like
`POST /chat`, and a non-identical caller receives `404` (the history is private
to the device that owns it). First-turn regenerations are retryable within the
daily budget, e.g. a `daily_budget: 1` test sends twice and gets a `429` on the
second.

**Identity & rate limiting.** Since the hardening batch, `POST /chat` requires
a caller identity — either `session_id` (a device-scoped UUID) or `device_id`
— returning `400` when `chat_require_identity` is on (default) and the request
carries neither. Identity gates a per-device daily message budget
(`chat_daily_budget`, default 60) and a minimum interval between turns
(`chat_min_interval_seconds`, default 1.0); both exceeded return `429` with a
`Retry-After` header. New sessions/conversations store the device on the
conversation row.

**Safety.** A crisis phrase in a user message (suicidality or self-harm) sets
a `[Safety:]` directive in the prompt and guarantees the support-resources
line (AASRA, Vandrevala, 988, local emergency numbers) appears in the answer.

Responses carry a structured grounding signal:

```json
{
  "conversation_id": "...",
  "message": "...",
  "grounded": true,
  "citations": [{"node_id":"...","slug":"krishna-janmashtami","title":"Krishna Janmashtami","node_type":"festival"}],
  "best_similarity": 0.62,
  "mode": "factual"
}
```

- `grounded: true` — answered from the app's own content; every `citations`
  entry is a node the answer drew on.
- `grounded: false` — the store had nothing relevant above
  `RAG_SIMILARITY_THRESHOLD`, so the assistant answered from general
  knowledge / a Tavily web search. Answers are **clean prose with no visible
  labels or uncertainty markers**; content is never fabricated.
- `mode` is `factual` or `conversational` (adaptive tone; same retrieval +
  grounding pipeline for both).
- The assistant enforces a **scope guardrail**: it answers about Hindu
  scripture, mythology, and their teachings (including teachings-anchored
  help with personal problems) and politely declines off-topic questions.

Both `grounded` and the citations are saved per message; verify with
`GET /conversations/{id}`.

## Tests

```bash
uv run pytest
```

Tests run against `scripture_companion_test` (not the dev DB); `conftest.py`
points `DATABASE_URL` at it, applies migrations once, and re-seeds before every
test. All 110 currently pass (Phase 1–6: daily verse/mantra feature, graph mesh
dump, chunking, indexer, retrieval, content-graph enrichment, grounding/
fallback, persistence, temple nodes, the API, the production hardening batch —
rate limiting + device identity + crisis detection + GraphQL depth/token
guards — the epics content expansion, and the conversation-list + SSE
streaming endpoints).

A deterministic `FakeEmbedder`/`FakeCompleter`/`FakeTavily` replace the
OpenAI/Tavily boundaries, so the suite is hermetic.

## Editing a single node (content fixes)

For fixing one incorrect content node without re-running the whole seed:

```bash
# view everything about a node
uv run python -m scripts.edit_node show ramayana

# update a deity's long-form/domain/alias fields
uv run python -m scripts.edit_node upsert krishna \
  --title "Krishna" --detail-json '{"description":"...","domain":"...","aliases":[]}'

# update a verse's translation/commentary (text/parent take node slugs)
uv run python -m scripts.edit_node upsert gita-2-20 --node-type verse \
  --detail-json '{"text":"bhagavad-gita","unit_type":"verse","sequence_number":20,"translation":"...","commentary":"..."}'

# add a typed link between two existing nodes
uv run python -m scripts.edit_node link death-of-kamsa krishna features_deity
```

## GraphQL quick start

```graphql
# One related-content "page" in a single round trip:
# deity -> its festival -> the festival's origin story -> the source text
{
  lord: node(slug: "krishna") {
    title
    deity { domain aliases primaryMantra family iconography forms temples }
    incomingLinks { relationLabel source { slug nodeType } }
  }
  festival: node(slug: "krishna-janmashtami") {
    festival { significance calendarRule }
    outgoingLinks { relationLabel target { slug nodeType } }
  }
  origin: node(slug: "birth-in-mathura-prison") {
    story { body sourceText { slug title } }
  }
}

# a concept with the verses that exemplify it and stories that teach it
{
  concept: node(slug: "karma") {
    concept { description }
    incomingLinks { relationLabel source { slug nodeType title } }
  }
}

# search across all types
{
  nodes(search: "durga", nodeType: deity, limit: 10) { slug title summary }
}

# a verse with its text, the Devanagari original (for audio), and translation
{
  node(slug: "gita-2-20") {
    title
    verse { unitType textContent translation commentary sourceAttribution text { slug title } }
  }
}

# the verse + mantra of the day (deterministic per calendar date)
{
  dailyFeature(date: "2026-09-08") {
    date
    verse { slug title verse { textContent translation sourceAttribution { slug title } } }
    mantra { mantra node { slug title } }
  }
}
```

Top-level queries: `node(slug)`, `nodes(nodeType, search, linkedTo,
publishedOnly, limit, offset)`, `filterOptions(nodeType)`, `deities`
(convenience), `dailyFeature(date)`, and `graphMesh` (the full browsable
knowledge graph for the interactive map: every published node plus every
content link between them, flat and deterministic — nodes ordered by title,
edges by relation label then endpoint slug, so the client's layout is stable
across renders, restarts, and reseeds). `dailyFeature` derives two FNV-1a
hash indexes — one over published verses, one over deities with a
`primary_mantra` — sorted by `slug`, so the same date always yields the same
pick on every backend across reseeds (node UUID `id` reorders every reseed,
slug does not). No database writes, no background job; verses carry the
Sanskrit original in `verse.textContent` when one is seeded (null otherwise,
and the client falls back to the translation).

### Data-driven browse filters (`linkedTo` + `filterOptions`)

Zero-migration filtering built purely from existing links. `filterOptions`
returns the filter chips for a browse category; `nodes(linkedTo: <slug>)`
filters that category to nodes related to the slug:

```graphql
# chips for the Stories screen (source texts that contain stories)
{
  filterOptions(nodeType: story) { slug title count }
}
# the stories themselves, paginated
{
  nodes(nodeType: story, linkedTo: "mahabharata", limit: 50) {
    slug title summary
  }
}
```

Semantics (identical on both calls so a chip's `count` equals its filtered list
length): stories filter by `stories.source_text_node_id`; festivals and
practices filter by content links to the given node with the deity labels
(`associated_deity` / `features_deity` for festivals; `ritual_of` for
practices), in either direction. Categories with no graph-derived grouping
(deity, concept, text, verse) return `[]`.

## Notes

- The GraphQL surface is guarded: `graphql_playground` (default false) hides
  GraphiQL; a `QueryDepthLimiter` (max depth 8) and `MaxTokensLimiter` (max
  token count 2048) are installed on the `strawberry.Schema` to cap abuse.
- `chunks` and the `pgvector` extension back the Phase 3 RAG/chatbot layer; the
  GraphQL layer does not query them.
- Async sessions served to GraphQL requests are wrapped so concurrent sibling
  field resolution stays single-flight on one connection (`SerializedSession`
  in `app/database.py`).
- Phase 3 adds only new tables (`conversations`, `messages`); every Phase 2
  table and the GraphQL schema are untouched, and the constraint that
  `chunks.embedding` stays `vector(1536)` is preserved by using
  `text-embedding-3-small` (native 1536 dims).
- Chat is REST on purpose — a request/response interaction, not a queryable
  graph — so it never entered the Strawberry schema.
- See `phase2.md`/the Phase 3 brief and `schema.sql` (authoritative schema) at
  the repository root.