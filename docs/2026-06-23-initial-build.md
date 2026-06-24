# Initial Build — 2026-06-23

## What Was Built

A complete single-page calorie tracker web app built from scratch in one session. It runs locally at `http://localhost:3000`, requires no login, and persists data across page refreshes.

### Features Shipped

- **Daily calorie summary** with a progress bar toward a 2000 kcal goal and macro totals (protein, carbs, fat)
- **Food search** — instant search across 25 common foods, filtered as you type
- **Quick-add grid** — 25 food tiles for one-click access without typing
- **Serving modal** — quantity picker (±0.5 step) with live macro preview before logging
- **Daily food log** — all entries for today with per-entry macros and delete button
- **Persistence** — food log survives page refresh via a server-side JSON file

### Files Created

```
app/layout.tsx, app/page.tsx, app/globals.css
app/api/entries/route.ts
app/api/entries/[id]/route.ts
components/CalorieSummary.tsx
components/FoodSearch.tsx
components/QuickAddGrid.tsx
components/FoodLog.tsx
components/ServingModal.tsx
lib/db.ts
data/foods.ts
types/index.ts
CLAUDE.md, docs/2026-06-23-initial-build.md
package.json, next.config.ts, tailwind.config.ts, tsconfig.json, postcss.config.mjs
```

---

## Technical Decisions

### 1. JSON file storage instead of SQLite

**Decision:** Use `data/entries.json` + `fs` read/write instead of a SQLite database.

**Why:** The system running this app (Windows 11, Node.js 24) has no C++ build tools (no Visual Studio), which is required to compile `better-sqlite3` from source. `better-sqlite3` ships no prebuilt binary for Node.js 24 on Windows, so `npm install` fails with a `node-gyp` error. Rather than require the user to install multi-gigabyte build toolchains, a JSON file achieves the same result — data persists across restarts, reads/writes are synchronous, and the format is human-readable.

**Trade-off:** For a single-user local app with daily entries, a JSON file is fine. It would not scale to concurrent writes or large datasets, but that's not a requirement here.

### 2. Next.js App Router API routes for server-side persistence

**Decision:** Use Next.js API routes (`app/api/...`) rather than localStorage or `IndexedDB`.

**Why:** localStorage is browser-only and doesn't survive server restarts in a meaningful way for this app. More importantly, the food log needs to be accessible from the server to power API queries. API routes give us a clean REST interface (`GET`, `POST`, `DELETE`) that the frontend calls via `fetch`.

### 3. Hardcoded food database (no Gemini API)

**Decision:** 25 foods hardcoded in `data/foods.ts` instead of calling the Gemini API.

**Why:** Offline-first and deterministic. A hardcoded list loads instantly, requires no network, costs nothing, and never fails. The Gemini API key in `.env` is available for future features (e.g., recognizing foods from text or photos). For the MVP, fixed data is strictly better.

### 4. React `useState` for client state (no Zustand/Redux)

**Decision:** Single `useState` in `app/page.tsx` owns the entries array. Components receive entries as props.

**Why:** This is a single-page app with one data collection. A global store would be premature. All mutations flow through `handleAddEntry` and `handleDelete` in the root component, keeping data flow predictable.

### 5. Next.js 16 (latest) over pinned 15.x

**Decision:** `"next": "latest"` in package.json, resolved to 16.2.9.

**Why:** 15.3.3 had a published security advisory (CVE-2025-66478). Using `latest` gets the patched version automatically.

### 6. Optimistic UI for deletes

**Decision:** Remove entry from state immediately on delete, then call `DELETE /api/entries/:id` in the background.

**Why:** The delete is nearly instantaneous — the row disappears the moment the user clicks ✕ rather than waiting for a round-trip. If the network call somehow failed (unlikely for a local server), a re-fetch on next load would restore consistency.

### 7. Local time for date scoping

**Decision:** Use `new Date().toLocaleDateString("en-CA")` (returns `YYYY-MM-DD` in local time) instead of `toISOString().split("T")[0]`.

**Why:** `toISOString()` returns UTC time. If the user is east of UTC, entries added in the evening could be filed under tomorrow's date. Local time matches how users think about "today".

---

## Known Limitations / Future Work

- No date navigation (only today's log is shown)
- Calorie goal is hardcoded to 2000 kcal in `CalorieSummary.tsx`
- No custom food entry — foods must be in the hardcoded list
- JSON file has no locking — concurrent requests from multiple browser tabs could interleave writes (unlikely in practice for a local single-user app)
- No test suite
