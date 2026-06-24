# AI Frontend Integration — 2026-06-23

## What Changed

Connected the two Gemini API routes to the UI. Users now have three ways to add food to their log, all accessible via a three-tab switcher below the calorie summary.

### Files Modified

| File | Change |
|------|--------|
| `types/index.ts` | Added `NutritionItem` and `NutritionResult` interfaces (moved from `lib/gemini.ts`) |
| `lib/gemini.ts` | Re-exports `NutritionItem`/`NutritionResult` from `@/types` to avoid duplicating definitions |
| `app/page.tsx` | Added `inputMode` state, tab switcher UI, `handleAddAiItems()` handler, imports for new components |

### Files Created

| File | Purpose |
|------|---------|
| `components/AiTextInput.tsx` | Textarea + "Analyze with AI" button + results |
| `components/AiImageInput.tsx` | File upload area + image preview + "Analyze Photo" + results |
| `components/AiResultList.tsx` | Shared checkbox list for confirming AI-returned nutrition items |

---

## UX Design

### Three-tab input switcher

```
[ Quick Add ]  [ ✨ Describe ]  [ 📷 Photo ]
```

Selected tab is highlighted with `bg-gray-700`. Switching tabs replaces the input panel but the food log beneath is always visible.

### AI Describe flow

1. User types a free-text meal description in a `<textarea>`
2. Clicks "Analyze with AI" (or presses Enter)
3. Button shows a spinner + "Analyzing…" label while the `POST /api/ai/text` request is in flight
4. Results appear as a checkbox list — all items pre-selected by default
5. User deselects anything they want to skip
6. "Add N items to Log" button shows the count and saves all selected items simultaneously with `Promise.all`
7. On success: the text input and results reset; the food log and calorie total update

### AI Photo flow

1. Upload area (dashed border) responds to both click-to-browse and drag-and-drop
2. Once a file is picked, an `<img>` preview replaces the upload area (using `URL.createObjectURL`)
3. "Change" button (bottom-right of preview) re-opens the file picker without losing the current image
4. ✕ button clears the image
5. "Analyze Photo with AI" sends the file as `multipart/form-data`
6. Same checkbox/confirm result flow as text tab
7. Object URL is revoked on component unmount to prevent memory leaks

### Error handling

Both components show a red `ErrorBanner` (`⚠ message`) below the analyze button when:
- The API returns a non-200 status
- The fetch itself throws (network error, server crash)

The error clears on the next successful analyze.

### Loading state

Both components disable the analyze button and replace its label with a spinning SVG + "Analyzing…" text. The "Add to Log" button shows "Saving…" while `Promise.all` posts individual entries to the DB.

---

## Technical Decisions

### 1. `NutritionItem` moved to `types/index.ts`

**Problem:** Client components (`AiTextInput`, `AiImageInput`, `AiResultList`) need the `NutritionItem` type, but `lib/gemini.ts` imports `@google/generative-ai` — a heavy Node.js-only module. Importing `lib/gemini.ts` from a client component would attempt to bundle the Gemini SDK for the browser, causing a build error.

**Solution:** Define `NutritionItem` and `NutritionResult` in `types/index.ts` (a plain type-only file with no runtime imports). Client components import from `@/types`; `lib/gemini.ts` re-exports the same types for the API routes. Both sides share one source of truth.

### 2. `AiResultList` as a shared component

Both text and image flows show the same checkbox list of AI-returned foods. Extracting it into `AiResultList.tsx` eliminates ~60 lines of duplication and ensures the visual design is identical across both entry modes.

### 3. All AI items added with `quantity: 1`

The Gemini API returns nutritional values *for the portion it estimated*, encoded in `serving_size` (e.g. "6 oz fillet", "1 cup cooked"). Unlike the hardcoded food tiles (where calories are per-unit and the `ServingModal` multiplies by quantity), AI items already have their calories computed for the identified portion. Using `quantity: 1` ensures the DB stores the correct numbers without double-multiplication.

### 4. `Promise.all` for multi-item DB saves

When the user adds 3+ AI items, all `POST /api/entries` calls fire in parallel rather than sequentially. On a local server where each call takes ~5–10 ms, this is imperceptible, but the pattern correctly communicates the independence of the writes.

### 5. `URL.createObjectURL` for image preview (not `FileReader`)

`URL.createObjectURL(file)` creates a blob URL synchronously and is significantly simpler than `FileReader.readAsDataURL`. The blob URL is revoked in the component's `useEffect` cleanup to free memory as soon as the component unmounts.

### 6. Optimistic UI is NOT used for AI items

Quick-add uses optimistic deletion (entry disappears before the server confirms). AI item *addition* does not use optimism — `handleAddAiItems` awaits the `Promise.all` before updating state — because:
- The server must assign `id` values for each entry (needed for deletion)
- Without IDs, the log can't render delete buttons correctly
- The save is fast enough (~10 ms per entry on localhost) that the wait is unnoticeable

---

## Verified Working

**Text tab:**
- Input: `"grilled salmon with quinoa and steamed broccoli"`
- Gemini returned 3 items: grilled salmon (412 kcal), quinoa (222 kcal), steamed broccoli (55 kcal)
- All three added to log; calorie summary updated to 689 kcal
- Results and textarea reset after save

**Photo tab:**
- Upload area renders correctly with dashed border
- File picker opens on click; drag-and-drop wired up
- Image preview replaces upload area once file is selected
- "Analyze Photo with AI" button disabled until a file is chosen

**Quick Add tab:**
- Unchanged from previous build; search + grid + ServingModal all functional
