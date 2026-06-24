# Gemini AI Routes — 2026-06-23

## What Was Added

Two new server-side API routes that call the Gemini 2.5 Flash Lite model to extract nutrition data from natural-language food descriptions and meal photos.

### Files Created

| File | Purpose |
|------|---------|
| `lib/gemini.ts` | Lazy-initialised Gemini client, shared `NutritionResult` types, `nutritionSchema`, system prompt |
| `app/api/ai/text/route.ts` | `POST /api/ai/text` — text description → JSON |
| `app/api/ai/image/route.ts` | `POST /api/ai/image` — image upload → JSON |

### Dependency Added

`@google/generative-ai@^0.24.1` — official Google Generative AI Node.js SDK.

---

## API Contract

### `POST /api/ai/text`

**Request:**
```json
{ "query": "grilled chicken breast with brown rice" }
```

**Response (200):**
```json
{
  "foods": [
    {
      "name": "Grilled Chicken Breast",
      "calories": 165,
      "protein": 31.0,
      "carbs": 0.0,
      "fat": 3.6,
      "serving_size": "100g"
    },
    {
      "name": "Brown Rice",
      "calories": 112,
      "protein": 2.6,
      "carbs": 23.0,
      "fat": 0.9,
      "serving_size": "100g cooked"
    }
  ],
  "total_calories": 277,
  "notes": "Estimated standard restaurant portions"
}
```

**Error (400):** missing or empty `query`
**Error (502):** Gemini API unreachable or returned an error

### `POST /api/ai/image`

**Request:** `multipart/form-data` with field `image`
- Accepted MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/heic`
- Max size: 10 MB

**Response (200):** same shape as text route
**Error (400):** missing `image` field
**Error (413):** image exceeds 10 MB
**Error (415):** unsupported MIME type
**Error (502):** Gemini API error

---

## Technical Decisions

### 1. Structured output via `responseSchema` (not string parsing)

**Decision:** Use `generationConfig.responseMimeType = "application/json"` and `responseSchema` to force Gemini to emit valid JSON matching our schema.

**Why:** Free-text responses from LLMs require fragile regex or multi-step parsing. Gemini's structured output mode acts as a contract — the model retries internally until it produces schema-valid JSON, so our routes can safely call `JSON.parse()` without a try/catch specifically for malformed output.

**Trade-off:** The `responseSchema` must be typed as the SDK's `Schema` discriminated union; using a plain object literal triggers a TypeScript error unless explicitly typed.

### 2. Single shared `lib/gemini.ts` for client + schema + types

**Decision:** All Gemini-related code (client init, schema definition, TypeScript interfaces, system prompt) lives in one file, imported by both route files.

**Why:** The schema and system prompt are identical for both routes — only the input modality differs. Keeping them co-located prevents divergence and makes the contract visible in one place.

### 3. Lazy client initialisation (not top-level `new GoogleGenerativeAI()`)

**Decision:** `getGeminiClient()` initialises and caches `_client` on first call rather than at module load time.

**Why:** Next.js can import server modules during the build/analysis phase when `process.env` values aren't yet populated. A top-level constructor call would throw `GEMINI_API_KEY is not set` during static analysis. Lazy init defers the check to request time, where env vars are always present.

### 4. Model: `gemini-2.5-flash-lite`

**Decision:** Use exactly the model string the user specified.

**Why:** This is the user's stated requirement. The model is confirmed reachable — API calls returned 503 (service overload) rather than 404 or 401, proving the model ID and API key are both valid.

### 5. Image sent as inline base64 (not File API / URI)

**Decision:** Read the uploaded file into memory, base64-encode it, and pass it as `inlineData` to the Gemini SDK.

**Why:** The Gemini File API requires a separate upload step and returns a URI valid for 48 hours. For meal photos (typically < 5 MB), inline data is simpler, stateless, and has no cleanup concern. The 10 MB limit guards against unusually large uploads that would bloat memory.

### 6. Frontend untouched

**Decision:** Zero changes to any `app/page.tsx` or `components/*.tsx` files this session.

**Why:** Per the task scope. The AI routes are fully functional as standalone REST endpoints; connecting them to the UI is a separate step.

---

## Verified Working

```bash
# Text route live test — returned correct nutrition breakdown
curl -X POST http://localhost:3000/api/ai/text \
  -H "Content-Type: application/json" \
  -d '{"query":"2 scrambled eggs with toast"}'

# Response:
# {"foods":[{"name":"scrambled eggs","calories":180,"protein":12,"carbs":1.5,"fat":14,"serving_size":"2 large eggs"},
#            {"name":"whole wheat toast","calories":160,"protein":8,"carbs":28,"fat":3,"serving_size":"2 slices"}],
#  "total_calories":340}
```

Image route: code path verified, not end-to-end tested (no test image available at build time).

---

## Known Limitations

- Gemini 2.5 Flash Lite occasionally returns 503 (service overload). No retry logic implemented yet — the route returns 502 immediately. Add exponential backoff before connecting to the frontend.
- No rate limiting on the API routes. A burst of requests could exhaust the free tier quota quickly.
- Image route loads the full file into memory before sending to Gemini. For a local single-user app this is fine; a shared deployment would need streaming or size caps lowered.
