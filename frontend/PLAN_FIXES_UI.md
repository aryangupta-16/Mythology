# Plan: Critical Fixes + UI Modernization

Three issues were reported: iOS simulator connection refused, chat message
duplication/distortion, and a dated UI. All three need attention before the
app is usable.

---

## Phase A — Critical Fixes (app broken without these)

### A1. iOS Simulator: `[Errno 61] Connection refused`

**Root cause**: The backend binds to `127.0.0.1` (IPv4 loopback only). On
iOS 15+ simulators, `localhost` resolves to IPv6 `::1` — a different socket
than `127.0.0.1`, hence connection refused.

**Fix (backend):**
- Change the uvicorn invocation to bind to `--host ::` (or `--host 0.0.0.0`)
  so the server accepts both IPv4 and IPv6 loopback connections.
- Document this in the app README as the correct dev invocation.

**Fix (app):**
- `api/config.ts`: auto-detect a reachable API URL instead of always using
  `http://localhost:8001`. Use `expo-constants` `expoConfig` for deployment,
  and for dev use `process.env.EXPO_PUBLIC_API_URL`. Add a helpful console
  warning on connection failure telling the user to set the env var or start
  the backend.

### A2. Chat Message Duplication / Distortion

**Root cause** in `chat.tsx`:
```
messages = [...history.data, ...localAssistant, ...pending]
```
After a successful send, `localAssistant` is appended but **never cleared**
once `history.refetch()` returns the same message from the server — the
assistant message now appears in *both* `history.data` (via the GET) and
`localAssistant`, and they have **different keys** so React renders both.

Additionally, `pending` (the user message placeholder) is cleared on success
but re-shown on error → correct, but the duplicate assistant is the visible bug.

**Fix:**
- Remove the `localAssistant` array entirely.
- Use a single `optimisticMessages` ref (or state) that is:
  - set to `[userMsg]` when send starts.
  - replaced by `[userMsg, assistantMsg]` on success.
  - cleared on error (or shows the error message).
  - **cleared completely** once `history.data` is updated by the refetch
    (useEffect watching `history.dataUpdatedAt` or `history.data?.messages`).
- This guarantees: for any turn the user sees user→assistant in order, and
  once history is synced, duplicates disappear.

**Also:**
- `api/chat.ts` ChatMessage type: ensure `citations` field is present (it is
  — added in the backend fix earlier; app already consumes it).
- Verify that `toUiMessage` maps `citations` correctly for reloaded history.

### A3. Stale Conversation Recovery (verify)
Already implemented (404 → reset → fresh send). Confirm the flow works end-to-end:
fresh install → null conversationId → first send (no conv id) → 200 → stored id
→ reload → history loads from stored id → works.

---

## Phase B — UI Modernization

**Constraints:**
- React Native StyleSheet only (no Tailwind, NativeWind, styled-components).
- Animations via `Animated` API or React Native's `LayoutAnimation` (both
  bundled, no new deps).
- No new npm packages for UI (keep the bundle lean).

### B1. Theme / Design Tokens (`constants/theme.ts`)
- Add shadow/elevation tokens (card shadow, subtle shadow).
- Add an `animation` object: standard spring/duration defaults.
- Refine the color palette: slightly lighter background, warmer surface,
  better contrast ratios. Keep the terracotta brand.
- Increase border radii slightly (modern look).
- Add an `opacity` object for press states.

### B2. MessageBubble (`components/chat/MessageBubble.tsx`)
- Animated entrance: new messages slide in from below (use `Animated.View`
  with translateY + opacity).
- Rounded bubble styling with avatar/icon for the assistant.
- Grounded tag: pill with icon (green check for app content, info icon for
  general knowledge) instead of plain text.
- Improved message spacing and alignment.
- Citation children styled as a horizontal scrollable row.

### B3. ChatInput (`components/chat/ChatInput.tsx`)
- Rounded pill-shaped input field (modern chat style).
- Animated send button: scale + color transition on press.
- Loading spinner inside send button while sending.
- Subtle shadow/elevation on the input bar.
- Haptic feedback on send (optional, via `expo-haptics`).

### B4. Chat Screen Layout (`app/(tabs)/chat.tsx`)
- Better empty state: illustration or icon + descriptive text.
- Smooth scroll to bottom on new messages (use `onContentSizeChange`).
- Timestamp grouping or subtle divider between conversation turns.
- Header: show "Scripture Companion" title with subtitle "Ask about
  deities, stories, festivals..."

### B5. NodeCard (`components/NodeCard.tsx`)
- Animated press: scale down + shadow reduction on press.
- Subtle shadow on the card at rest.
- Type pill styled as a small colored dot or badge.
- Improved typography hierarchy: title bolder, subtitle lighter, summary
  more compact.
- `badgeLabel` (relation tag) styled as a small secondary pill.

### B6. DetailHeader (`components/DetailHeader.tsx`)
- Animated fade-in of the header content on mount.
- Larger, bolder title with better spacing.
- Type pill with icon (matching the card's icon set).
- Separator line styled as a gradient or thicker divider.

### B7. RelatedSection (`components/RelatedSection.tsx`)
- Cards animate in with a staggered fade/slide.
- Section heading with a subtle icon or decorative element.
- Better empty state with icon.

### B8. Home/Browse Screen (`app/(tabs)/index.tsx`)
- Hero section with better typography and subtle animation.
- Category cards with shadow, icon, and better tap feedback.
- Smooth transition to category list on tap.

### B9. Search Screen (`app/(tabs)/search.tsx`)
- Search input with a magnifying glass icon.
- Clearer empty state with prompt.
- Debounce the search input (300ms) to avoid spamming GraphQL on every
  keystroke.

### B10. Tab Bar (`app/(tabs)/_layout.tsx`)
- Slightly taller tab bar with a subtle top border.
- Active tab: filled icon + color.
- Inactive tab: outline icon + subtle color.
- Tab bar background matches surface color.

### B11. Detail Screen Polish (`app/node/[slug].tsx`)
- Content sections with better spacing and visual separation.
- Related section separated by a clear divider.
- Smooth scroll, loading skeleton.

### B12. Animations (cross-cutting)
- Card press: `Animated.timing` scale → 0.97 on pressIn, 1.0 on pressOut.
- Message bubble: `Animated.spring` slide-in from bottom on mount.
- Screen transitions: expo-router handles these natively (no custom needed).
- Loading states: subtle pulse animation on skeleton cards.

---

## Phase C — Verification & Documentation

### C1. Run all automated tests
- `npx tsc --noEmit` (app) — zero errors.
- `npx jest` (app) — all 13 tests pass.
- `uv run pytest` (backend) — all 63 tests pass.

### C2. Web bundle verification
- `npx expo export --platform web` — clean bundle, no errors.

### C3. Live verification
- Backend running on port 8001 (with `--host ::` for IPv6 support).
- iOS simulator: browse loads, search works, chat sends/receives, no CORS.
- Web: same checks on localhost:8081.
- Chat: verify no message duplication, alternating user/assistant, citation
  chips visible on both live responses AND reloaded history.

### C4. Documentation
- Update `PHASE4_TESTING_NOTES.md` to reflect:
  - A1: iOS simulator networking fix (backend binds to `::`).
  - A2: Chat duplication fix (no more localAssistant accumulation).
  - B*: UI modernization summary.
- Update `app/README.md`:
  - Correct dev backend invocation (`--host ::`).
  - Note `EXPO_PUBLIC_API_URL` env var for device/simulator testing.

---

## Execution Order

1. **A1 + A2** first — the app is unusable without these.
2. **B1** (theme tokens) — foundation for all UI work.
3. **B2–B4** (chat stack) — the user is actively in this screen.
4. **B5–B7** (browse stack) — cards + detail + related.
5. **B8–B10** (home, search, tabs) — secondary screens.
6. **B11–B12** (polish + animations) — final pass.
7. **C1–C4** (verification) — after all changes.

---

## Open Questions

None at this time — all requirements are clear. Proceed to implementation.
