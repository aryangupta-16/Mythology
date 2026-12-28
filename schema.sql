-- =====================================================================
-- Scripture Companion App — Database Schema (v1)
-- Postgres + pgvector
--
-- Design principle: every browsable "thing" (deity, story, festival,
-- practice, concept, text, verse) is registered as a row in `nodes`.
-- This gives one consistent way to:
--   - link any entity to any other entity (content_links)
--   - attach media to any entity (media)
--   - chunk + embed any entity for the RAG chatbot (chunks)
-- without messy per-type join tables multiplying as you add features.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS vector;     -- pgvector, for chatbot retrieval

-- ---------------------------------------------------------------------
-- ENUM types
-- ---------------------------------------------------------------------

CREATE TYPE node_type AS ENUM (
    'deity',
    'story',
    'festival',
    'practice',
    'concept',      -- teachings like Dharma, Karma, Moksha
    'text',         -- a whole scripture work, e.g. "Bhagavad Gita"
    'verse'         -- an individual chapter/section/verse within a text
);

CREATE TYPE text_type AS ENUM (
    'gita', 'itihasa', 'purana', 'upanishad', 'other'
);

CREATE TYPE verse_unit_type AS ENUM (
    'chapter', 'section', 'verse'
);

CREATE TYPE media_type AS ENUM ('image', 'audio');

-- ---------------------------------------------------------------------
-- CORE: nodes
-- Every entity in the system gets one row here first.
-- ---------------------------------------------------------------------

CREATE TABLE nodes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_type   node_type NOT NULL,
    slug        TEXT NOT NULL UNIQUE,     -- url-friendly id, e.g. "krishna"
    title       TEXT NOT NULL,
    subtitle    TEXT,                     -- e.g. "The Preserver", "Lord of Beginnings"
    summary     TEXT,                     -- short 1-3 sentence summary for cards/browse view
    is_published BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_nodes_type ON nodes (node_type);
CREATE INDEX idx_nodes_published ON nodes (is_published);

-- ---------------------------------------------------------------------
-- DEITIES
-- ---------------------------------------------------------------------

CREATE TABLE deities (
    node_id         UUID PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
    description     TEXT,                  -- full biography/description
    domain          TEXT,                  -- e.g. "wisdom", "preservation"
    aliases         TEXT[] DEFAULT '{}',   -- e.g. {"Govinda", "Vasudeva"}
    primary_mantra  TEXT
);

-- ---------------------------------------------------------------------
-- SCRIPTURE TEXTS + VERSES
-- ---------------------------------------------------------------------

CREATE TABLE texts (
    node_id     UUID PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
    text_type   text_type NOT NULL,
    description TEXT
);

-- A verse/chapter/section is ALSO a node (node_type = 'verse'), so it can
-- be linked, embedded, and cited just like any other entity.
CREATE TABLE text_units (
    node_id         UUID PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
    text_node_id    UUID NOT NULL REFERENCES texts(node_id) ON DELETE CASCADE,
    parent_unit_id  UUID REFERENCES text_units(node_id) ON DELETE CASCADE, -- e.g. verse -> chapter
    unit_type       verse_unit_type NOT NULL,
    sequence_number INT NOT NULL,          -- ordering within parent/text
    translation     TEXT,                  -- English translation/content (v1: single translation)
    commentary      TEXT,                  -- optional plain-language explanation
    source_attribution TEXT                -- which translator/edition this came from
);

CREATE INDEX idx_text_units_text ON text_units (text_node_id);
CREATE INDEX idx_text_units_parent ON text_units (parent_unit_id);
CREATE UNIQUE INDEX idx_text_units_order ON text_units (text_node_id, parent_unit_id, sequence_number);

-- ---------------------------------------------------------------------
-- STORIES
-- ---------------------------------------------------------------------

CREATE TABLE stories (
    node_id             UUID PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
    source_text_node_id UUID REFERENCES texts(node_id),   -- e.g. "Mahabharata"
    body                TEXT,               -- the story summary itself
    sequence_number     INT                 -- ordering within an epic, if applicable
);

-- ---------------------------------------------------------------------
-- FESTIVALS
-- ---------------------------------------------------------------------

CREATE TABLE festivals (
    node_id       UUID PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
    significance  TEXT,
    calendar_rule TEXT,     -- e.g. "Krishna Paksha Ashtami, Bhadrapada month"
    region        TEXT      -- nullable; some festivals are regional
);

-- ---------------------------------------------------------------------
-- PRACTICES (rituals, pujas, fasting rules, etc.)
-- ---------------------------------------------------------------------

CREATE TABLE practices (
    node_id   UUID PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
    purpose   TEXT,
    frequency TEXT,             -- e.g. "daily", "festival-only", "weekly"
    steps     JSONB NOT NULL DEFAULT '[]'  -- ordered array of {step_number, instruction}
);

-- ---------------------------------------------------------------------
-- CONCEPTS / TEACHINGS (Dharma, Karma, Moksha, etc.)
-- ---------------------------------------------------------------------

CREATE TABLE concepts (
    node_id     UUID PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
    description TEXT
);

-- ---------------------------------------------------------------------
-- CONTENT LINKS — the graph that makes everything interconnected
-- ---------------------------------------------------------------------

CREATE TABLE content_links (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_node_id  UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    target_node_id  UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    relation_label  TEXT NOT NULL,   -- e.g. 'origin_story', 'associated_deity',
                                      --      'ritual_of', 'teaches_concept', 'appears_in'
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT no_self_link CHECK (source_node_id <> target_node_id),
    UNIQUE (source_node_id, target_node_id, relation_label)
);

CREATE INDEX idx_links_source ON content_links (source_node_id);
CREATE INDEX idx_links_target ON content_links (target_node_id);

-- Note: links are stored in ONE direction. To show "what links to this
-- node" (reverse lookups, e.g. "festivals about Krishna"), query
-- content_links WHERE target_node_id = :id, in addition to the
-- source_node_id direction. This avoids storing/maintaining duplicate
-- reverse rows.

-- ---------------------------------------------------------------------
-- MEDIA — images/audio attached to any node
-- ---------------------------------------------------------------------

CREATE TABLE media (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id     UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    media_type  media_type NOT NULL,
    url         TEXT NOT NULL,
    caption     TEXT,
    is_primary  BOOLEAN NOT NULL DEFAULT false,  -- e.g. main deity image for cards
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_media_node ON media (node_id);

-- ---------------------------------------------------------------------
-- CHUNKS + EMBEDDINGS — for the RAG chatbot
-- A node's content may be split into multiple chunks for retrieval.
-- ---------------------------------------------------------------------

CREATE TABLE chunks (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id     UUID NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
    chunk_index INT NOT NULL,          -- order within the node's content
    chunk_text  TEXT NOT NULL,
    embedding   vector(1536),          -- adjust dimension to your embedding model
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (node_id, chunk_index)
);

CREATE INDEX idx_chunks_node ON chunks (node_id);
-- Vector similarity index (choose ivfflat or hnsw based on your pgvector version/scale)
CREATE INDEX idx_chunks_embedding ON chunks USING hnsw (embedding vector_cosine_ops);

-- =====================================================================
-- FUTURE-PROOFING NOTES (not built now, schema allows adding later
-- without breaking changes):
--
-- 1. Multiple translations per verse:
--    Add a `translations` table (id, text_unit_node_id FK, translator,
--    language, translation, commentary) and stop storing translation
--    directly on text_units — migrate existing data into it as the
--    "default" row. Flagged now so the future migration is additive,
--    not destructive.
--
-- 2. Sanskrit + transliteration:
--    Add `sanskrit TEXT` and `transliteration TEXT` columns to
--    text_units (or to the future `translations` table if going
--    multi-language) — simple additive column change.
--
-- 3. Multi-language support generally:
--    Add a `languages` table and a `language_code` column wherever
--    text content lives; default existing rows to 'en'.
--
-- 4. User accounts / personalization (v2):
--    Add `users`, `favorites (user_id, node_id)`,
--    `reading_progress (user_id, node_id, ...)` — all additive,
--    no changes needed to the tables above.
--
-- 5. Multi-tradition expansion (Buddhism, Jainism, etc.):
--    Add a `tradition` column to `nodes` (default 'hinduism') so
--    filtering/browsing by tradition works without restructuring.
-- =====================================================================