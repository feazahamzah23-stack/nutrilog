# NutriLog

A single-page daily calorie and macro tracker. No login. No accounts. Log food, see your numbers.

## Running the App

```bash
npm run dev        # dev server at http://localhost:3000
npm run build      # production build
npm start          # run production build
```

## Tech Stack

| Layer     | Choice                        | Notes                            |
|-----------|-------------------------------|----------------------------------|
| Framework | Next.js 16 (App Router)       | Server + client in one project   |
| Language  | TypeScript (strict)           |                                  |
| Styling   | Tailwind CSS v3               | Dark theme, utility-first        |
| Storage   | JSON (`data/entries.json`)    | Zero-dep local persistence       |
| AI        | Gemini 2.5 Flash Lite         | Text + image nutrition analysis  |
| Runtime   | Node.js 24                    | API routes run server-side       |

## Folder Structure

```
calories/
├── app/
│   ├── layout.tsx              # root layout, app title
│   ├── page.tsx                # main page — owns all state
│   ├── globals.css             # Tailwind + custom base styles
│   └── api/
│       ├── entries/route.ts    # GET (by date), POST (add)
│       ├── entries/[id]/route.ts  # DELETE
│       ├── ai/text/route.ts    # POST: text → nutrition JSON
│       └── ai/image/route.ts   # POST: photo → nutrition JSON
├── components/
│   ├── CalorieSummary.tsx      # daily totals, progress bar, macro bars
│   ├── MealSelector.tsx        # Breakfast/Lunch/Dinner/Snack category picker
│   ├── FoodSearch.tsx          # search input + dropdown
│   ├── QuickAddGrid.tsx        # 25-food tile grid
│   ├── FoodLog.tsx             # entries grouped by meal, card-style
│   ├── ServingModal.tsx        # quantity picker + macro preview
│   ├── AiTextInput.tsx         # AI text description input
│   ├── AiImageInput.tsx        # AI photo upload + preview
│   └── AiResultList.tsx        # shared checkbox list for AI results
├── data/
│   ├── foods.ts                # 25 hardcoded foods with macros
│   └── entries.json            # runtime storage (gitignored)
├── lib/
│   ├── db.ts                   # read/write helpers for entries.json
│   └── gemini.ts               # Gemini client + shared types
├── types/index.ts              # Food, FoodEntry, MealCategory, NutritionItem
└── docs/                       # dated change log entries
```

## How It Works

**Four ways food gets logged — all persist to `data/entries.json`:**

**Quick Add** — user picks from 25 common foods, sets quantity in modal → `POST /api/entries`

**✨ Describe** — user types a meal description → `POST /api/ai/text` → Gemini returns items → checkbox confirm → `POST /api/entries` per item

**📷 Photo** — user uploads a meal photo → `POST /api/ai/image` → same checkbox/confirm flow

**Meal categories** — each method tags the entry with Breakfast / Lunch / Dinner / Snack. The active category is selected via `MealSelector` and auto-advances by time of day. Entries in `FoodLog` are grouped by category and marked with a left-edge color bar.

## Design System

| Element      | Value                                              |
|--------------|----------------------------------------------------|
| Background   | `#040d14` (blue-tinted near-black)                 |
| Surface      | `bg-gray-900` cards, `bg-gray-800` inputs          |
| Accent       | Emerald (`#10b981`) — actions, focus, progress     |
| Protein      | Blue (`text-blue-400`)                             |
| Carbs        | Amber (`text-amber-400`)                           |
| Fat          | Orange (`text-orange-400`)                         |
| Meal colors  | Breakfast=amber, Lunch=lime, Dinner=violet, Snack=cyan |
| Progress bar | Emerald → amber at 75% → red at 100%               |

## Data Model

```typescript
type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

interface FoodEntry {
  id: number;
  food_name: string;
  calories: number;
  protein: number; carbs: number; fat: number;
  serving_size: string;
  quantity: number;
  date: string;           // YYYY-MM-DD
  created_at: string;     // ISO 8601
  meal_category?: MealCategory;
}
```

## Environment

```bash
# .env
GEMINI_API_KEY=your_key_here
```

## Next Steps

- **Deploy to Vercel** — zero-config Next.js deploy; swap `data/entries.json` for a Vercel KV or Turso (SQLite) store
- **Food history charts** — weekly calorie and macro trend charts using Recharts or Chart.js
- **User preferences** — per-device calorie goal (store in `localStorage`), custom macro targets, preferred units
- **Barcode scanning** — use the camera to scan barcodes; look up nutrition via Open Food Facts API
- **Date picker** — browse and edit past days
- **Custom foods** — user-defined entries with saved macros
- **CSV export** — one-click download of the full `entries.json` as a spreadsheet
- **Retry / fallback** — graceful handling when Gemini returns 503 (high demand)
