# Design — BooRoute

## 1. Shape of the solution

```mermaid
flowchart LR
  UI[Planner UI<br/>Next.js client] -->|POST /api/generate| API[Route API]
  API --> AI[AI adapter<br/>OpenAI-compatible]
  AI -. optional .-> LLM[(Chat completions)]
  API --> P[Planner]
  P --> SEL[Greedy selection]
  P --> OPT[2-opt ordering]
  P --> SAF[Safety model]
  P --> CAN[Candy model]
  P --> CR[Crowd model]
  UI --> MAP{Mapbox token?}
  MAP -->|yes| MBX[Mapbox GL]
  MAP -->|no / error| SVG[SpookyMap SVG]
  UI --> SHARE[Share link<br/>base64url intent]
  SHARE --> R[/r shared view/]
  R --> P
```

Three deliberate properties:

1. **The deterministic engine is the product, the model is the narrator.**
   A hackathon demo cannot fail because an API key is missing. Every AI call is
   optional and validated.
2. **The share link carries intent, not pixels.** ~450 chars, no database,
   regenerated deterministically on the other side.
3. **Every number is explainable.** Safety factors, candy inputs and crowd
   assumptions are visible in the UI, including the word "simulated".

## 2. Data model

`House` (64 rows, 8 blocks):

| field | type | use |
| --- | --- | --- |
| `id` | string | stable share-link key |
| `address`, `block` | string | display, grouping |
| `lat`, `lng` | number | map + distance |
| `decor` | 1–5 | candy model, visibility |
| `candy` | 1–5 | generosity multiplier |
| `lighting` | 0–100 | safety |
| `traffic` | 0–100 | safety + filters |
| `sidewalk`, `stairs` | boolean | accessibility |
| `treats` | string[] | candy mix |

`PlannerInput` normalises every field; `RoutePlan` is the serialisable output
consumed by the planner UI, the shared view and the fallback map.

## 3. Route algorithm

**Budget arithmetic**

```
speed        = 58 m/min          (kids, slower than 4.2 km/h adult average)
dwell        = 3.1 min/door
buffer       = 5 min
walkMin(d)   = max(0.7, d / 58)
```

**Candidate filter**: radius `400 + 5.2 × budgetMinutes` metres; optional stair
and traffic filters.

**Value function**

```
value = 100 × ( candy/5·wC + decor/5·wD + safety/100·wS + (100−crowd)/100·wK )
weights: candy   {candy .46, decor .20, safety .20, crowd .14}
         balanced{candy .28, decor .16, safety .36, crowd .20}
         safety  {candy .18, decor .10, safety .56, crowd .16}
```

**Selection**: greedy loop that scores `value × sameBlockBonus(1.12) / (1 + d/340)`
against the wall-clock budget, so travel time and crowd-at-arrival are priced in.

**Improvement**: 2-opt over the open path from the start point (max 24 passes),
then a budget re-check that drops trailing stops if the order change pushed the
clock over.

**Arrival-aware re-scoring**: after ordering, each stop is re-evaluated at its
real arrival minute for safety (time factor), crowd density and candy yield.

## 4. Safety model

Per door, six weighted factors:

| factor | weight | inputs |
| --- | --- | --- |
| lighting | .22 | `lighting` (32 + 0.68·L) |
| traffic exposure | .22 | `100 − 0.78·traffic − (avoidBusy ? 8 : 0)` |
| sidewalk & path | .14 | sidewalk, stairs |
| porch visibility | .12 | `46 + 9.4·decor` |
| adult supervision | .18 | adults/kids ratio, group size |
| time of night | .12 | piecewise 17:30 → 22:00 |

Route score = weighted mean − weakest-link penalty `(55 − min)` × 0.55 when a
door scores under 55. Grades: A ≥ 85, B ≥ 72, C ≥ 60, else D.

## 5. Candy model

```
perKid = 2.0 × (0.78 + 0.11·decor)
             × (0.72 + 0.14·generosity)
             × timeMultiplier(hour)      // 1.08 at 19:00 → 0.38 after 21:30
             × (1 − crowd/100 × 0.22)
             × jitter(0.88…1.12, hash(houseId))
total  = perKid × kids        range = total × [0.76, 1.28]
```

Deterministic hash means a shared link reproduces the same forecast. Sugar
3.6 g and 24 kcal per piece are rough published averages, labelled as estimates.

## 6. Crowd model

```
density(block, hour) = popularity × (0.36 + 0.68·e^(−(hour−peak)²/1.05)) + ripple
```

Peak popularity and peak hour live on `Block`; the 18:45–19:30 peak is a
documented assumption. Trend compares t and t+0.18 h. UI always shows
"simulated".

## 7. AI integration

- `lib/ai.ts` sends the top 26 candidates (compact JSON) plus constraints.
- Model returns `{order, narrative, tips, costNote}`; ids are filtered to the
  allowed set; fewer than 3 valid ids ⇒ discard.
- `planRoute` re-runs the full local scoring on the AI order, so the model can
  never change a safety number or invent a house.
- 14 s AbortController timeout; any failure returns `engine: heuristic` and the
  UI states why.

## 8. Sharing

`SharePayload` = version, start (5 dp), label, duration, kids, adults, age,
priority, both flags, start time, ordered house ids → JSON → base64url.
`/r?d=…` decodes, calls `planRoute` with `lockedOrder`, and renders a read-only
view with the same map and cards. Nothing is stored server-side.

## 9. Rendering and resilience

- `RouteMap` picks Mapbox when `NEXT_PUBLIC_MAPBOX_TOKEN` exists, else SpookyMap.
- Mapbox failures (bad token, blocked style) switch to SpookyMap at runtime.
- SpookyMap derives streets from the dataset, projects with preserved aspect,
  draws route glow + animated dash, numbered pins, start marker, crowd halos.
- Mobile: single column, map first, sticky bottom action bar; desktop: 400 px
  control rail + map/door split.

## 10. Performance

- Planner is pure and synchronous: < 5 ms for 64 doors.
- Page is statically prerendered where possible; `/api/generate` is dynamic.
- Mapbox bundle loads only when a token exists (dynamic import).
- No fonts, images or analytics requests; SVG + CSS only.

## 11. Testing strategy

| layer | check |
| --- | --- |
| data | `npm run audit:data` (ids, ranges, distributions) |
| types | `npm run build` (strict TS) |
| planner truth | budget never exceeded; filters respected (manual matrix) |
| share | round-trip encode/decode equals original stops |
| UI | mobile 390 px / desktop 1440 px screenshots, no horizontal overflow |
| resilience | no token, invalid token, no API key |

## 12. Trade-offs

- **Synthetic data over OSM**: a demo that always looks right beats a real map
  that half-loads. Real addresses would need geocoding keys and licence review.
- **Straight-line legs**: no routing API; distances are haversine and the UI says
  "illustrative route", not turn-by-turn.
- **Simulated crowd**: honest simulation beats fake "live" numbers.
- **No database**: share links beat accounts for a 4-day build, and avoid storing
  anything about children.
- **Deterministic engine first**: guarantees the demo works offline; the model
  adds ordering + narrative, not truth.

## 13. Future work

Real OSM footpaths + sidewalk tags, city API for block parties, household opt-in
decorations, allergen-aware candy swaps, multi-family meetup points, printable
route cards.

> AI生成
