# Requirements — Trick-or-Treat Route Planner (BooRoute)

## 1. Purpose

A single-page planner that turns a neighborhood into an ordered, safety-scored
Halloween route with a candy forecast and a crowd forecast, shareable by link.
Built for the Kiroween 2026 hackathon (Best Demo track), on a synthetic demo
neighborhood so the experience works with zero API keys.

## 2. Glossary

| Term | Meaning |
| --- | --- |
| Door | One house in the demo dataset (`House`) |
| Crew | Kids + adults walking together |
| Safety score | 0–100 weighted score for a door or a route |
| Candy forecast | Expected pieces, range, sugar/calories, treat mix |
| Crowd radar | Simulated porch-queue pressure per block, by arrival time |
| Plan intent | The minimal state encoded in a share link |
| Engine | `ai` (model-ordered) or `heuristic` (deterministic) |

## 3. Requirements

### R1 — Set up the run

**As a parent**, I want to describe my crew and constraints in under 30 seconds,
so the planner reflects my night.

Acceptance criteria:
1. WHEN the planner loads, THEN a demo route SHALL render without any input.
2. The form SHALL accept start point, time budget (45/60/90/120 min), start time,
   youngest child's age, kids, adults, priority (`candy` / `balanced` / `safety`),
   avoid stairs, avoid busy streets.
3. Start points SHALL be fixed demo presets; no geocoding key SHALL be required.
4. Inputs SHALL be clamped to sane ranges before planning (kids 1–6, adults 0–6,
   age 2–16, duration 20–180).

### R2 — Generate a route

**As a parent**, I want an ordered list of doors that fits my time budget, so I do
not improvise at 7 pm with tired kids.

1. WHEN a plan is requested, THE system SHALL return stops with arrival time,
   leg distance, leg duration, expected candy and per-stop safety.
2. The total walk plus door dwell SHALL NOT exceed the requested budget.
3. IF `avoidStairs` is on, THEN houses with stairs SHALL be excluded.
4. IF `avoidBusyStreets` is on, THEN houses with traffic exposure above 68 SHALL
   be excluded.
5. Priority SHALL change the weighting of candy, decoration, safety and crowd.
6. The order SHALL be improved with 2-opt after greedy selection.
7. IF an AI suggestion is available, THEN its order SHALL be validated against
   the candidate set and re-scored by the local engine before display.

### R3 — Safety score

**As a parent**, I want to know why a route is risky, not just a number.

1. Each door score SHALL combine lighting (0.22), traffic (0.22), sidewalk/path
   (0.14), porch visibility (0.12), adult supervision (0.18) and time of night
   (0.12).
2. Route score SHALL penalise the weakest link rather than only averaging.
3. The UI SHALL show each factor's 0–100 sub-score with a one-line explanation.
4. Flags SHALL surface thin adult coverage, late starts, missing sidewalks,
   porch stairs and stops below 55.
5. The product SHALL state that scores are a planning aid, not a guarantee.

### R4 — Candy forecast

**As a kid (and their parent)**, I want a realistic haul estimate.

1. Expected pieces SHALL depend on decoration effort, generosity, arrival hour
   and crowd dilution, with a deterministic jitter so results are reproducible.
2. The UI SHALL show a range, not a single number, plus sugar, calories, treat
   mix and full-size-bar odds.
3. Estimates SHALL be labelled as modelled, not measured.

### R5 — Crowd radar

**As a parent**, I want to avoid the porch queue that eats 15 minutes.

1. Each block SHALL expose density 0–100 at the planned arrival time, a trend
   (`rising` / `falling` / `steady`) and a short tip.
2. The UI SHALL label the model as simulated; it SHALL NOT claim live data.
3. The planner SHALL recommend a quieter second-pass window per block.

### R6 — Share the route

1. A share link SHALL carry the plan intent and regenerate identical stops,
   times and scores on another device.
2. Sharing SHALL NOT require an account, database or server-side session.
3. IF a link is malformed, THEN a friendly recovery screen SHALL be shown.
4. The share dialog SHALL offer link copy, summary copy and the native share
   sheet when available.

### R7 — Map and mobile

1. WITH a Mapbox token, THE map SHALL render route lines, numbered stops, start
   marker and crowd halos.
2. WITHOUT a token or on Mapbox failure, THE map SHALL fall back to a stylized
   SVG map with the same interactions.
3. The layout SHALL be usable at 390 px width with no horizontal overflow.
4. Tap targets for stops and primary actions SHALL be at least 32 px.

### R8 — AI, with a floor

1. IF `OPENAI_API_KEY` is present, THE server SHALL ask a model for an ordering
   plus narrative, with a 14 s timeout.
2. IF the model fails, times out or returns invalid ids, THE deterministic engine
   SHALL produce the plan and the UI SHALL say which engine ran.
3. The model SHALL never invent doors: ids are validated server-side.

### R9 — Kiro artifacts

1. The repository SHALL contain `.kiro/specs`, `.kiro/steering`, `.kiro/hooks`,
   `.kiro/settings/mcp.json` and `.kiro/agents`.
2. The MCP server SHALL expose the same dataset the UI uses.
3. A data audit SHALL be runnable via `npm run audit:data` and as a Kiro hook.

### R10 — Honesty and privacy

1. The dataset SHALL be labelled synthetic.
2. No personal data SHALL be collected; the share link contains only route intent.
3. Safety copy SHALL NOT imply professional advice.

> AI生成
