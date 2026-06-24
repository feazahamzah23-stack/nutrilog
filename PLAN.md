# NutriLog — Plan

## What We Built

A single-page daily calorie and macro tracker with three food-entry methods:

- **Quick Add** — browse or search 25 common foods, set quantity, confirm
- **AI Describe** — type "grilled chicken and rice" and get structured nutrition back
- **AI Photo** — upload a meal photo and let Gemini identify the foods

All entries persist locally to `data/entries.json` (no database, no login).

The app tracks calories against a 2000 kcal daily goal and shows a macro breakdown (protein / carbs / fat) with progress bars toward recommended daily targets. Entries are tagged with a meal category (Breakfast / Lunch / Dinner / Snack) and displayed grouped in the food log with a color-coded left-edge indicator.

**Tech**: Next.js 16 App Router · TypeScript · Tailwind CSS v3 · Gemini 2.5 Flash Lite · Node.js 24 · JSON file storage.

---

## What We Improved

Starting from a functional but "hackathon demo" first build, a 3-round improvement loop produced these changes:

### Data model
- Added `MealCategory` type (`breakfast | lunch | dinner | snack`) to `FoodEntry`
- API route and `addEntry()` now accept and persist `meal_category`

### UI — new features
- `MealSelector` component: auto-advances by time of day, each meal has its own active color
- Food log groups entries by meal with per-group calorie totals
- Left-edge meal color bar on each entry card (amber=breakfast, lime=lunch, violet=dinner, cyan=snack)
- `ServingModal` shows "Adding to 🌅 Breakfast" and the exact kcal on the confirm button
- Macro bars show goal context: "32% · goal 150g"

### UI — polish
- Skeleton loading state (3 pulsing placeholders while entries load)
- Empty state with visual character (🍽️ icon + invitation copy)
- Delete button reveals on hover only — cleaner at rest
- Blue-tinted near-black background (`#040d14`) instead of flat gray-950
- App renamed "NutriLog" with a consistent identity

---

## Future Roadmap

### Ship it
- **Deploy to Vercel** — zero-config. Swap `data/entries.json` for Vercel KV or Turso (SQLite edge) for persistence across devices.

### Personalization
- **Calorie goal setting** — store target in `localStorage`, editable from a settings drawer
- **Custom macro targets** — per-user protein/carbs/fat goals
- **Custom food entry** — add foods not in the 25-item list with user-defined macros

### Richer data
- **Date picker** — navigate to past days, see historical entries
- **Food history charts** — weekly calorie and macro trend lines (Recharts or Chart.js)
- **CSV export** — download full history as a spreadsheet

### New input methods
- **Barcode scanning** — camera barcode reader → Open Food Facts API lookup
- **Voice input** — speech-to-text for hands-free logging

### Reliability
- **Retry logic** — graceful backoff when Gemini returns 503 (high demand)
- **Offline mode** — queue entries when offline, sync when reconnected
