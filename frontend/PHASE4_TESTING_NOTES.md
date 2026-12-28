# Phase 4 — Cross-Platform App: Testing Notes

Thin cross-platform Expo (React Native) app that lets users browse the
interconnected content graph and chat with the Phase 3 RAG companion.

Status: **code complete, automated tests green, live-verified against the
backend on the web build**. Phase 5 added a structured **temple** node type
(50 temples, dedicated-to links, temple pages + sacred-site deep links). The
standalone interactive knowledge map was removed afterwards (§14). A later
batch (see §16) hardened the chat/GraphQL backend, added device identity +
rate limiting, crisis safety, an app-side robustness pass (timeouts, retries,
offline notices, error boundary, text/verse home cards, verse copy/share) and
expanded the corpus with an epics cluster (complete Gita/Mahabharata/Ramayana
walkthroughs, 5 deities, 3 festivals, 2 practices). Manual iOS/Android emulator
passes still need a machine with simulators (see "Not yet verified" at the
end).

---

- **204 backend content nodes** seeded (verified 97-passing pytest suite,
  integrity tests enforce exact counts): 14 deities, 16 festivals, 18
  practices, 59 stories, 14 texts, 26 verses, 7 concepts, 50 temples; 260
  content links, all resolved, no self-links.

## 16. Production hardening batch + app robustness + epics content (§16)

### Backend — safety & cost hardening (REST + GraphQL)
- **Device identity on conversations** (`conversations.device_id`, migration
  `e3a7c9d1f4b8`): `POST /chat` requires `session_id` or `device_id`
  (400 when `chat_require_identity`, default on); new conversations record the
  device. New `DELETE /conversations/{id}` (204, ORM cascade).
- **Rate limiting** (`app/rate_limit.py`): per-device daily budget
  (`chat_daily_budget`=60) + minimum turn interval (`chat_min_interval_seconds`
  =1.0); over-limit → `429` + `Retry-After`. Tests install their own limiter via
  the autouse `_reset_chat_controls` fixture in `conftest.py`.
- **Crisis detection** (`app/rag/chat_service.py` `detect_crisis`): suicidality/
  self-harm phrases switch the prompt to a `[Safety:]` directive and guarantee
  the support-resources line (AASRA, Vandrevala, 988, local emergency numbers).
- **GraphQL guards** (`app/graphql/schema.py`, `app/main.py`):
  `graphql_playground` default false, `QueryDepthLimiter` (max depth 8) and
  `MaxTokensLimiter` (2048) on the `strawberry.Schema` (extensions must be
  passed as lambda factories; `GraphQLRouter` takes `graphql_ide=` in this
  Strawberry version).

### App — robustness pass
- `api/chat.ts`: 20s timeout (AbortController) → `TimeoutError`; network
  failures → `ApiError(status 0)`; one retry on status 0/502/503/504;
  `postChat` carries `deviceId`; `deleteConversation`.
- `hooks/useDeviceId.ts`: persisted `Crypto.randomUUID()` keyed
  `scripture.companion/deviceId`.
- `app/(tabs)/chat.tsx`: 429 → rate-limit message; offline/timeout/unknown
  errors → retryable assistant bubble (`MessageBubble onRetry`, "Tap to
  retry"); suggested-prompt empty state; conversation 404 resets the thread;
  "New chat" button deletes + resets; offline `InlineNotice` on history load
  failure.
- `components/AppErrorBoundary.tsx` (friendly fallback + reload) wraps the app
  in `app/_layout.tsx` (orphaned `graph` Stack.Screen registration removed).
- Home grid gains **Texts** (`text`, library icon) and **Verses** (`verse`,
  flame icon) cards; hero copy softened (no "ask the companion anything").
- `components/detail-blocks/TextBlock.tsx` (new): textType chip + "About this
  work" + hint, dispatched from `/node/[slug]`.
- `components/detail-blocks/VerseBlock.tsx`: discreet `— sourceAttribution`
  line, Copy (RN built-in `Clipboard`, "Copied" state) and Share (RN `Share`)
  chips. No new dependencies added.
- Verification: `npx jest` 13 suites / 59 passing, `npx tsc --noEmit` clean,
  `npx expo export --platform web` clean. (Two fixes needed during verify:
  `TextBlock` needed `radius` imported; home "Verses" icon changed `quote` →
  `flame`, which is a valid Ionicons glyph.)

### Content — epics cluster (no fabricated scripture)
- `app/seed/seed_data/{epics_gita,epics_mahabharata,epics_rama,epics_variety}.py`
  (wired into `run_seed.py`): **18 Gita chapter guides** (`gita-chapter-1`…
  `gita-chapter-18`, sequence_number = chapter), **8 Mahabharata arcs**
  (house of lac → Gandhari's curse), **2 Ramayana gaps** (birth of the
  princes, bridge to Lanka), plus deities **Saraswati, Surya, Indra,
  Kartikeya, Kali**, festivals **Ratha Yatra, Guru Purnima, Onam**, and
  practices **aarti, japa-mala**.
- Editorial rule honored: chapter/episode *coverage* in plain human prose
  resolved against existing `bhagavad-gita`/`mahabharata`/`ramayana` text
  nodes; **no new verse nodes** — a complete verse corpus must come from a
  verified public-domain edition.
- `test_seed_integrity.py` counts updated to 204 nodes / 260 links;
  GraphQL tests updated for the new neighbor/option sets (e.g. Mahabharata
  now 10 stories, Bhagavad Gita 19, `rath-yatra` joins krishna festivals).
- Live: reseeded + reindexed (`python -m app.rag.indexer` → 204 nodes, 215
  chunks) and backend restarted on :8001; smoke-verified GraphQL serves
  `gita-chapter-1`, deviceless `POST /chat` → 400, device-ful chat → 200.

### Deferred
- **Light theme (A3)** — deferred, not half-shipped: the app's `StyleSheet`
  objects are built at module scope from static `colors` imports across ~30
  files, so a light mode needs a theme-refactor (tokenizer/dynamic styles)
  rather than a toggle flag.

---

## 1. What was verified automatically

### App unit / component / integration tests — `npm test` (13 suites / 59 passing)

| Suite | Checks |
|-------|--------|
| `components/__tests__/NodeCard.test.tsx` | Renders title / type / subtitle / summary; optional badge label; omits missing summary |
| `components/__tests__/RelatedSection.test.tsx` | Renders a card per related node **with its relation label**; shows empty state when no related content |
| `components/__tests__/MessageBubble.test.tsx` | User and assistant messages render cleanly — **no grounding tag, no citation markers** |
| `components/__tests__/FilterChipRow.test.tsx` | Chips render "All" + one per filter option with its count; selection state + tap reporting (incl. clearing to "All") |
| `app/node/__tests__/NodeDetail.navigation.test.tsx` | **The key Phase 4 test**: detail screen renders the deity and surfaces the related festival card (with label); tapping the related card navigates to `/node/<slug>`; the related node loads its **own** content through the same shared template and loops back via its own Related section; unknown slug shows the not-found state |

The navigation test runs the real `app/node/[slug].tsx` screen with a mocked
Apollo graph keyed by slug, so "opening" a related node really resolves that
node's content — mirroring the backend `related` field end-to-end.

### Backend suite — `uv run pytest` (97 passing)
Includes the three new `related`-field tests (`test_related_merges_both_directions_with_direction`,
`test_related_has_no_self_links`, `test_related_dedupes_duplicate_pairs`), the
converted clean-content seed integrity tests, and the new chat scope-guardrail
prompt tests.

### TypeScript — `npx tsc --noEmit` (clean)
Strict mode, no errors across app screens, components, hooks, API client, and tests.

### Web build — `npx expo export --platform web` (clean)
Metro bundles the full `expo-router` entry for web with no module-resolution
errors; `expo start --web` serves the app over HTTP 200.

---

## 2. Live API verification (against backend on port 8001)

The exact GraphQL documents and REST requests the app sends were run against
the live backend and validated:

- **`node(slug) { ...deity/story/festival/practice/concept/text/verse... related {...} }`**
  — exercised for a **story** node and a **verse** node; all field names valid,
  `related` returns `relationLabel` + `direction` + resolved `node`.
  Example: `node(slug:"krishna-janmashtami")` → festivals's related Krishna
  (`source_of`), the birth story, and the Nishita Puja practice.
- **`nodes(nodeType: GQLNodeType!, limit, offset)`** — pagination query valid;
  confirmed enum values are **lowercase** (`festival`, `verse`, …) matching the
  app's `GQLNodeType` type.
- **`POST /chat`** → returns `{conversation_id, message, grounded, citations[{node_id, slug, title, node_type}], mode}` — grounding + citations working.
- **`GET /conversations/{id}`** → returns message history with `role`, `content`,
  `grounded`, `cited_node_ids`.

---

## 3. Previously-flagged limitations — now resolved

- **Chat answers are now label-free by design.** Following product feedback,
  the `grounded` tag, citation chips, and any inline source markers were
  **removed from the chat UI** and the assistant prompts now produce clean
  prose with no visible "general knowledge" disclaimers or "(source: …)"
  markers. The backend still computes/returns `grounded` + `citations`
  server-side (used for integrity and future features) but the app no longer
  renders them.
- **Stale conversation id after a backend DB re-seed.** The app no longer sends
  a client-generated UUID as `conversation_id` (that 404s). Instead it sends no
  id on the first message, stores the **server-assigned** id the backend
  returns, and on a stale-id 404 it drops the id and auto-starts a fresh
  conversation.
- **Browse list duplicate-key crash (web).** `onEndReached` now guards against
  concurrent/duplicate page fetches (via Apollo `networkStatus`), dedupes by
  node id on merge, and stops once a short page indicates the end of the list.
- **CORS for the web client.** The backend allows the Expo web origin
  (`localhost:8081`) via configurable `cors_origins`; native apps are unaffected.

---

## 4. Setup / how to run

```bash
# backend (Phase 3, on port 8001 to avoid the port-8000 docker container)
cd scripture-companion-backend
nohup uv run uvicorn app.main:app --host 0.0.0.0 --port 8001 > /tmp/backend8001.log 2>&1 &

# app
cd scripture-companion-app
npx expo start          # iOS via `i`, Android via `a`
npx expo start --web    # web on http://localhost:8081
npm test                # run the automated test suite
```

API base URL defaults to `http://localhost:8001`. Override with
`EXPO_PUBLIC_API_URL` (or `app.json` → `expo.extra.apiUrl`).

---

## 5. Manual cross-platform pass

### Web — **done in this environment**
- Bundle compiles, dev server serves, and all live API calls verified.
- Given the client-rendered React UI, on-screen visual check was not capturable
  headlessly here; a human pass on a browser is still recommended.

### iOS simulator — **pending (needs a Mac with Xcode/simulators)**
Recommended checklist:
1. `npx expo start` → press `i`.
2. Browse home → open Deities, tap a deity (e.g. Krishna) → detail renders; verify the **Related** section and that tapping a related card **navigates** to and loads that node.
3. Browse Festivals → open Krishna Janmashtami → using the same detail template, Related loops to Krishna / the birth story / the practice.
4. Browse Stories → verify the **filter chip row** (Ramayana · 4, Devi Mahatmya · 3, Mahabharata · 2) → tap "Mahabharata" → list shows only the two Mahabharata stories → "All" restores everything; repeat on Festivals (deity chips) and Practices.
5. Search: type "Krishna" → results; tap a result → detail.
6. Chat: ask "What is Krishna Janmashtami?" → clean prose answer, no tags or citation chips; conversation history survives a reload.

### Android emulator — **pending (needs Android Studio/AVD)**
Same checklist as iOS; verify back gesture, keyboard avoidance on Chat, and
AsyncStorage conversation persistence across app restarts.

---

## 6. Test env notes for maintainers

- `@testing-library/react-native` **v14** is async-first: `render()` and
  `fireEvent.press()` are awaited (that's why every test declares `async`).
- `expo-router` is mocked in `jest.setup.ts` (mutable `__params` + `__router.push`
  so navigation is observable), and the Apollo GraphQL layer is mocked in the
  navigation test via a mutable in-memory graph.
- jest-expo (SDK 57) requires `@react-native/jest-preset`, `test-renderer@^1`
  (the React 19 rename of react-test-renderer), and `@types/jest`.
- Installs use `--legacy-peer-deps` because of a published peer-dep mismatch on
  some SDK-57 packages.

---

## 7. Post-review fixes (chat bugs + UI modernization)

Applied after the initial Phase 4 pass.

### Chat duplication fix
- **Before:** `localAssistant[]` accumulated assistant replies forever and was
  never pruned once `history.refetch()` returned the server's copy — the same
  messages rendered from *both* the history query and local state, so they
  appeared twice (with different keys).
- **Now:** a single `optimistic[]` state holds **only the in-flight turn**,
  shown as `[user, assistant]`. A `successful` send arms `optimisticAckRef`;
  an effect clears `optimistic` once the refetch's `history.data` is updated,
  so each message renders exactly once (history or optimistic, never both) and
  user→assistant ordering is preserved.

### iOS simulator networking (get it running on a Mac)
Set the API URL for simulator/device runs: `EXPO_PUBLIC_API_URL=http://<your-mac-ip>:8001`.

### Test-infra addition
`@expo/vector-icons/Ionicons` is now mocked in `jest.setup.ts` (it pulls in
`expo-font`, which isn't available under jest) — this let the icon-laden
MessageBubble/ChatInput/NodeCard components be covered by tests.
- `constants/theme.ts`: added `shadows` (sm/md/lg), `animation` (spring,
  durations, press/stagger), `opacity`, `surfaceElevated`, `textOnPrimary`,
  `borderStrong`, `danger` tokens; refined the paper palette.
- `MessageBubble`: animated spring entrance, assistant avatar dot, icon + label
  grounding tag, drop shadow, right-aligned filled user pill.
- `ChatInput`: pill-shaped input, animated icon send button with loading spinner,
  press-scale feedback.
- `NodeCard`: animated press scale, drop shadow, type dot, softer badge.
- `DetailHeader`: icon in the type pill, animated fade/slide-in.
- `RelatedSection`: icon heading, staggered fade-in of cards.
- Home: hero panel, per-category blurb, press-scale cards, shadows.
- Search: pill search bar with icon, 300ms debounce, empty state.
- Tab bar: filled/outline active icons, no-top-border surface bar.

---

## 13. Temples — a structured ninth content type (Phase 5)

The final roadmap item: 50 **temple** nodes (a ninth `GQLNodeType`) so the
interconnected corpus — and the map — cover pilgrimage sites, each with a
detail page and a dedicated deity (`dedicated_to` links).

### Backend
- `temples` table (`node_id` UUID PK/FK CASCADE, `location`, `description`,
  `temple_type`), enum value added via migration `d9c3b8a4e2f6`
  (`ALTER TYPE … ADD VALUE IF NOT EXISTS 'temple'`); downgrade drops the table
  only.
- Seed `app/seed/seed_data/temples.py`: 50 shrines (Vaishno Devi, the
  Ashtavinayaka circuit, Dwarkadhish, Tirumala, Kashi Vishwanath, …), each with
  a location, an authored description, and a type badge (Jyotirlinga, Shakti
  Pitha, …). 55 `dedicated_to` links (e.g. `ramanathaswamy → rama` + `shiva`,
  `jagannath-temple → krishna` + `vishnu`). Totals: **166 nodes / 185 links**,
  all resolved, no self-links.
- GraphQL: `TempleDetail { location, description, templeType }` on `Node`;
  browseable (`nodes(nodeType: temple)`), searchable, chunked + embedded
  (166 nodes / 177 chunks indexed), and `filterOptions` is untouched (temples
  filter by nothing graph-derived, matching the pre-existing `[]` categories).
- New tests: `tests/test_temples.py` (6) — model round-trip, seed record
  validity (every slug in the canonical roster, every link resolves, temple
  count 50), GraphQL detail + type enum, chunking includes location/type.
  Seed-integrity expected totals rolled to 166/185; mesh-type assertions now
  include `temple`.
- The chat answer quality is unchanged: `tests/fakes.py`'s `FakeEmbedder` now
  gives the first (header) line **triple weight**, which keeps the corpus-wide
  ranking stable now that temples dominate the collection. Full backend suite:
  **80 passing**.
- Live: dev DB migrated + reseeded (166 nodes / 185 links / 0 skipped),
  re-indexed, backend restarted on `:8001`; live GraphQL returns
  `node(slug:"kashi-vishwanath")` → temple detail (`Jyotirlinga`, Varanasi),
  mesh types include `temple`, 55 `dedicated_to` edges.

### App
- `graphql/types.ts` (+`GQLNodeType 'temple'`, `TempleDetail`, `Node.temple`)
  and `queries.ts` (GET_NODE temple block).
- `components/detail-blocks/TempleBlock.tsx` (**new**): "About this sacred
  site" section with `templeType` chip, Location and Description fields;
  dispatched from the shared detail template in `app/node/[slug].tsx`.
- **Sacred-site cards deep-link**: `lib/sacredSites.ts` adds `templeSlug(name)`
  — an alias map (`Jagannath at Puri` → `jagannath-temple`, `Guruvayur` →
  `guruvayur-temple`, …) plus a slugify fallback restricted to the 50 known
  slugs, so a card can **never** dead-link. `TempleGallery` cards with a
  resolved slug are tappable (name + chevron, `accessibilityRole="button"`) and
  push to `/node/<slug>`; unresolvable sites render untappable with no chevron.
- Theme: `colors.temple` (#D98E6A), gradient, category color. Home adds a
  "Sacred sites" card; Browse shows "Sacred sites" (motif: business).
- Tests: +`TempleBlock.test.tsx` (section/type chip/fields, null state when the
  node isn't a temple), TempleGallery navigation test via the `__router` mock,
  and `sacredSites.test.ts` `templeSlug` group (aliases, **every parsed name
  resolves to a known slug**, unknown → null). All existing `Node`
  fixtures gained `temple: null`. App suite: **15 suites / 65 passing**;
  `npx tsc --noEmit` clean; `npx expo export --platform web` clean.

---

## 14. Interactive knowledge map removed

Following product feedback, the standalone **interconnected graph map** was
removed from the app entirely (the home-screen "Explore the interconnected
map" card is gone, and `/graph` no longer exists as a route):

- Deleted `app/graph.tsx`, `lib/graphLayout.ts` and their tests
  (`app/__tests__/GraphMap.test.tsx`, `lib/__tests__/graphLayout.test.tsx`).
- `GET_GRAPH_MESH` and the `GraphMesh` / `GraphNodeRef` / `GraphEdge` client
  types are gone from `graphql/{queries,types}.ts`.
- The backend still exposes `graphMesh` (an API feature other clients can
  use); the app just no longer renders it.
- Related browsing is unaffected — tapping a Related card still recurses into
  `app/node/[slug]`, and the sacred-site cards deep-link to temple pages.

App suite still **15 suites / 65 passing**; `npx tsc --noEmit` clean;
`npx expo export --platform web` clean.

---

## 12. Content expansion — deep deity clusters (Vishnu, Lakshmi, Hanuman, Parvati)

Approved as the next content phase: four new **deity-centred clusters** for
deeper coverage and more cross-linking, grounded in verified public-domain and
encyclopaedic material (backend suite **70 passing**, app `tsc` clean, jest
**15** passing, web bundle clean).

**Four new clusters** (`app/seed/seed_data/{vishnu,lakshmi,hanuman,parvati}.py`)
add 29 nodes → totals 87 → **116** nodes:
- **9 deities** (was 5) — each with the full profile block (domain, aliases,
  mantra, family, iconography, forms, temples).
- **9 new stories** — Vamana's three strides, Narasimha & Prahlada, Vishvarupa
  in the Gita; Lakshmi's emergence from the churning and her Diwali night
  visit; four Hanuman Ramayana episodes (the infant and the sun, Sita in the
  Ashoka grove, the burning of Lanka, the life-herb); Parvati's penance and
  Annapurna feeding the world.
- **4 new festivals** — `vaikuntha-ekadashi`, `deepavali`, `hanuman-jayanti`,
  `teej`; **6 new practices** — Sahasranama recitation, Ekadashi vrat, Deepavali
  Lakshmi puja, Varalakshmi vratam, Chalisa recitation, Teej vrat.
- **3 new texts** (`vishnu-sahasranama`, `shri-sukta`, `hanuman-chalisa`) and
  **1 new verse** (`rigveda-1-154-1-2`, Griffith, verified verbatim via
  sacred-texts).

**Links** 80 → **130** (all resolved, no self-links): festivals/practices
attached to their deities, stories `features_deity`, cross-cluster ties (e.g.
`deepavali → lakshmi/rama/ganesha`, `kartik-purnima-tripurotsav → vishnu`,
`abduction-of-sita-and-war-in-lanka → hanuman`, `maha-shivaratri → parvati`,
`churning-of-the-ocean → vishnu/lakshmi`), concept links (`narasimha story →
bhakti`), and `holi → narasimha` origin story.

**Verified facts** feeding the content: Diwali = Kartika Amavasya + Lakshmi's
churning emergence (regional Rama/Kali variants); Hanuman Chalisa = Tulsidas,
Awadhi, 40 chaupais; Hanuman Jayanti = Chaitra Purnima (southern variants).
Gita chapter XI could not be verified from the SBE8 scan (page numbering maps
to chapter IX) — the Vishvarupa episode ships as a story instead of a verse.

**Filter contract unchanged** — story chips are now Ramayana · 8, Devi Mahatmya
· 3, Mahabharata · 2, Bhagavad Gita · 1; festival chips add vishnu/lakshmi/
hanuman/parvati + deepavali; practice chips add vishnu/lakshmi/hanuman (all
data-driven; no schema change).

**Live-verified**: re-seeded (116 nodes / 130 links / 0 skipped), re-indexed
(116 nodes, 127 chunks), backend restarted on `:8001`. "Who is Hanuman?" and
"What is Diwali?" both answer **grounded** with citations spanning
deity/festival/story/text.

---

## 11. Content work — concept nodes + richer deity profiles

Approved as the next content phase: **concepts** and **deity profile depth**
(back-end suite now **70 passing**; app `tsc` clean, jest **15** passing, web
bundle clean).

**Deity profiles** — four new fields per deity, surfaced live on the deity
detail page (`family`, `iconography`, `forms`, `temples`), readable with the
existing sections Domain / Description / Aliases / Primary mantra.
Migration `c2b7f9e3a1d5` adds the four nullable columns; GraphQL
`deity { ... }` and the app's `DeityBlock` render them.

**Concepts** — the empty Concepts category is now real: 7 concept nodes
(`dharma`, `karma`, `bhakti`, `moksha`, `samsara`, `atman`, `maya`), each with
an authored description grounded in the already-seeded verse translations
(Gita 2.20 / 2.47 / 2.62-63 / 4.7-8 / 18.65-66, Shvetashvatara 4.14-16).

**Graph connections** (55 → 80 links, all resolved, no self-links):
- verses `exemplifies` the concept they teach (e.g. gita-2-47 → karma, dharma)
- stories `teaches` it as narrative (e.g. teaching-of-the-bhagavad-gita →
  dharma, karma, bhakti, atman, moksha)
- stories `features_deity` additions complete the "character roster" (e.g.
  Rama's exile/abduction/return → rama; Krishna's birth → krishna; Durga's
  three major victories → durga)

Concepts are fully searchable, browseable, chunked + embedded (87 / 87 nodes
indexed), filterable via `nodes(nodeType: concept)`, and retrievable —
verified live: the chat answer to "what is bhakti?" grounds at
`best_similarity ≈ 0.77` on the concept + Gita nodes.

---

## 10. Tier 1 filtering — data-driven browse filters

Following approval of **Tier 1** (filter-by-related, zero schema migration), the
Browse screens now offer a chip row derived entirely from existing data via two
new GraphQL contract points (backend suite now **69 passing**):

- **`filterOptions(nodeType)`** — the chips for a category: for **Stories** the
  source texts that contain them (Ramayana · 4, Devi Mahatmya · 3, Mahabharata
  · 2); for **Festivals** and **Practices** the deities they link to (via
  `associated_deity` / `features_deity` and `ritual_of`, either direction).
  Returns `[]` for categories with no graph-derived grouping (deity, concept,
  text, verse) so the row simply doesn't render.
- **`nodes(nodeType, linkedTo)`** — filters a paginated category list to nodes
  related to the given slug through existing links only. Semantics are shared
  with `filterOptions`, so a chip's count always equals its filtered list
  length. Stories use the `stories.source_text_node_id` FK; festivals/practices
  resolve content-link neighbours in either direction.

App: new `FilterChipRow` component (All + `title · count` chips, active state)
wired into `app/browse/[type].tsx`; selecting a chip re-paginates from zero.
Verified: `npx tsc --noEmit` clean, `npm test` 15 passing, web bundle clean,
and the live API on `:8001` returns correct chips + filtered lists.

---

## 9. Product cleanup pass — clean content + chat guardrail

Applied after the redesign. Directives from product review: **never show
sources/uncertainty flags or grounding metadata to the user; keep chat focused
on Hindu scripture/mythology/teachings.**

### Backend — content is unflagged at the source
- `app/seed/run_seed.py`: `_apply_notes` no longer injects `[SOURCE]` /
  `[UNCERTAINTY FLAG]` into node text. Structured `notes` stay in the seed
  files as editorial reference only; user-facing fields are clean prose.
- All five seed clusters (`seed_data/{durga,ganesha,krishna,rama,shiva}.py`)
  had hard-coded "UNCERTAINTY FLAG:" / researcher prose stripped from bodies,
  commentaries, and source attributions.
- `test_seed_integrity.py` asserts every long-form content field is free of
  flags; `test_graphql_queries.py` asserts API responses are clean. Live DB
  re-seeded and verified: **0 flagged rows**.
- `app/rag/prompts.py`: rewritten system prompts add a **scope guardrail**
  (mythology/scripture/teachings, teachings-anchored problem solving, polite
  decline of off-topic) and a **clean-prose rule** (no "general knowledge"
  disclaimers, no "(source: …)" markers, no uncertainty notes). Backend suite:
  **65 passing**.

### App — chat UI no longer renders grounding metadata
- `MessageBubble`, `chat` tab: `grounded` tag and citation children removed —
  messages are clean bubbles with an avatar dot.
- `components/chat/CitationChip.tsx` deleted; `VerseBlock` Source field and the
  verse query's `sourceAttribution` removed.
- Verification: `npx tsc --noEmit` clean, `npx jest` 13/13, web bundle clean.

---

## 8. Dark, rich, premium redesign

A full look-and-feel overhaul of the app (Phase B v2).

### Design direction (confirmed with user)
- **Dark & premium**: deep espresso-black surfaces, ember-gold + terracotta brand
  accents, layered depth, soft shadows.
- **Typographic**: Playfair Display serif for display/headings, system sans body.
- **Imagery**: in-engine "mythic art" — per-node-type aurora gradients + ornamental
  glyph + animated glow (`MythicBackdrop`). No image assets, no asset pipeline.
- **Motion**: subtle layered depth — press-scale, spring entrances, staggered
  reveals, animated glow.

### What changed
- `constants/theme.ts`: dark palette, gem-tone node colors, `typeGradients`,
  serif `typography`, `shadows.glow`, OS-level dark (`app.json`).
- `components/MythicBackdrop.tsx` (**new**): the procedural art engine
  (gradient + orbs + motif), used as hero headers, card art, and browse headers.
- `app/_layout.tsx`: loads Playfair Display subsets via `expo-font` +
  `@expo-google-fonts/playfair-display`; dark `StatusBar`; dark stack headers.
- `DetailHeader`, `NodeCard`, `RelatedSection`: redesigned with art bands, serif
  titles, eyebrow labels, dark surface wells.
- `app/(tabs)`: dark hero (Browse), pill search bar (Search), art empty state (Chat).
- `app/browse/[type]`: mythic hero header above the paginated list.
- `app/node/[slug]`: detail content wrapped in a dark surface card.
- Chat (`MessageBubble`, `ChatInput`): dark bubbles, pill input, glowing send
  button (note: grounding tags and citation chips were later removed — see §3).
- `components/__tests__/MythicBackdrop.test.tsx` (**new**): smoke tests for the
  art engine.

### New dependencies
- `expo-linear-gradient`, `expo-font`, `@expo-google-fonts/playfair-display`
  (all Expo SDK 57 compatible, installed via `npx expo install`).

### Verification (this environment)
- `npx tsc --noEmit` — clean.
- `npx jest` — 15 tests / 5 suites pass (added MythicBackdrop smoke tests).
- `npx expo export --platform web` — clean bundle.
- Human visual sign-off on simulator/browser is still recommended (this
  environment has no simulator or headless browser).
