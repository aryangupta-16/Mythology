# Scripture Companion — Mobile App

A thin, cross-platform **Expo (React Native)** client for the Scripture
Companion knowledge graph. Browse interconnected deities, stories, festivals,
practices, concepts, texts, verses and temples, and chat with the Phase 3 RAG
companion.

The graph includes 166 nodes — 9 deities (each with full profile detail:
domain, aliases, mantra, **family, iconography, forms, temples**), 31 stories,
13 festivals, 16 practices, 7 concepts (dharma, karma, bhakti, moksha, samsara,
atman, maya), 14 texts, 26 verses, and **50 temples** — connected by 185 links
that let you hop story → deity → festival → source text → verse → concept →
temple.

Runs on **iOS, Android, and web** from a single codebase.

## What it does

- **Story reader** — story detail pages offer **Read the story**, opening a
  dedicated immersive reader: larger serif prose, a hairline scroll-progress
  bar, word count + estimated reading time, the story's source-text chip, and a
  continue-reading chain to the next/previous story in the same source text.
  The reader remembers where you left off per story (AsyncStorage), and
  everything respects reduced-motion + haptics settings.
- **Sacred sites (rich cards, deliberately no map)** — every deity profile
  closes with a **Sacred sites** gallery: the free-form temple prose is parsed
  into individual rich cards (serif temple name, a subtle shrine glyph, and a
  `(location/significance)` detail line) with a live site-count pillar, and
  editorial filler clauses ("worship in nearly every temple…") are dropped.
  Each card with a destination **deep-links to that temple's own detail page**
  (50 structured temple nodes, one per deed, with location, description and
  its dedicated deity). The parsing is a pure, unit-tested module pinned
  against every live deity's text, so the cards read clean across the whole
  corpus; unresolvable sites render untappable.
- **Temples** — a ninth content type (Sacred sites): each temple node carries
  location, description and a type badge (e.g. *Jyotirlinga*) and sits in the
  Browse categories and the search index.
- **Daily devotion** — the home screen shows a **verse of the day** and
  **mantra of the day** (deterministic per date, driven by the backend's
  `dailyFeature` query). Tap either to open its full detail page; press **Hear**
  to listen — verses with a seeded Sanskrit original speak in Devanagari
  (Hindi voice), others fall back to the English translation. One voice app-wide:
  starting a second playback stops the first. Ambient motion (breathing
  rotation/pulse, parallax, staggered entrances) respects the reduced-motion
  setting, and taps give light haptic feedback.
- **Browse** — home screen links to each content category; category screens
  paginate through the graph.
- **Detail** — one shared detail template per node. The mandatory **Related**
  section lists every connected node (with its relation label) and tapping one
  navigates to that node — the core Phase 4 "interconnected browsing" loop.
- **Search** — search all nodes by keyword from the Search tab.
- **Chat** — talk to the RAG companion. Answers are clean, label-free prose
  drawn from the app's content graph and (where needed) general knowledge.
  The assistant stays within Hindu scripture, mythology, and their teachings,
  and politely declines off-topic questions. Conversations persist locally
  (AsyncStorage UUID, no account required).

## Stack

- Expo SDK 57 / React Native 0.86 / React 19, **Expo Router** (file-based routes)
- **React Native StyleSheet only** (no Tailwind/NativeWind/styled-components)
- **Apollo Client (v3)** for the GraphQL content API
- **fetch + React Query (@tanstack/react-query)** for the chat REST API

## Design system

A **dark, rich, premium** look by default:

- **Typography**: Playfair Display serif for display/headings, system sans for body.
- **Mythic art engine** (`components/MythicBackdrop.tsx`): per-node-type aurora
  gradients + ornamental glyphs + animated glow, generated in-engine (no image
  assets). Used as hero headers, card art, and browse headers.
- **Tokens** live in `constants/theme.ts` (colors / spacing / type / radius /
  shadows / animation / opacity).

## Prerequisites

- Node 20+
- A running backend (Phase 3) exposing GraphQL at `/graphql` and chat at `/chat`.
  See the backend's own README. Note: it's commonly run on **port 8001** here.

## Setup

```bash
npm install
```

## Run

```bash
# start the backend on port 8001 (see backend README) …

# iOS simulator
npx expo start
# then press `i`

# Android emulator
npx expo start
# then press `a`

# web
npx expo start --web
```

### API URL

The app targets `http://localhost:8001` by default. Override with the
`EXPO_PUBLIC_API_URL` env var, or in `app.json` under `expo.extra.apiUrl`.

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.20:8001 npx expo start
```

> **iOS simulator / physical device note:** the simulator may resolve
> `localhost` to the device loopback rather than your Mac. When that happens,
> point the app at your Mac's LAN IP (as above) and make sure the backend is
> reachable on that interface.

## Tests

```bash
npm test
```

Runs jest-expo + React Native Testing Library. Includes component tests
(NodeCard, RelatedSection, MessageBubble, AudioPlayer, the Verse of the Day
card, StoryBlock, TempleBlock, TempleGallery) plus screen tests: the key
**navigation integration test** proving that tapping a related card recurses
through the shared node detail template, and the **Story Reader test** covering
editorial rendering, the source chip, the continue-reading chain, and library
entry points. The **sacred
sites parser** is pinned against every included deity's verbatim temple text —
site names, detail attribution, intro stripping, and narrative-clause removal
— and the **temple slug resolver** is pinned against every parsed name so the
cards can never dead-link — alongside the component tests and cross-platform
checklist. See `PHASE4_TESTING_NOTES.md` for the full test report and manual
cross-platform checklist.

## Project layout

```
app/                  # expo-router screens (tabs: browse, search, chat; node/[slug]; story/[slug]; browse/[type])
components/           # shared UI: MythicBackdrop, DetailHeader, RelatedSection, AudioPlayer, VerseOfDayCard, detail blocks, chat
graphql/              # Apollo client, queries, hand-written types
api/                  # REST chat client + API URL config
hooks/                # useNode, useConversationId, useDailyFeature, useAudioPlayer, useStoryLibrary, useReadingProgress
lib/ambience.ts       # ambient motion: loops, parallax, stagger, reduced-motion, haptics
lib/sacredSites.ts    # tolerant parser: deity temple prose → Sacred sites rich cards (+ templeSlug resolver)
constants/theme.ts    # design tokens (colors/spacing/type/radius/shadows/animation/opacity)
```
