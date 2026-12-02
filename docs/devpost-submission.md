# Devpost submission pack — BooRoute

Copy-paste fields for the Kiroween 2026 submission. Replace the two bracketed
links before submitting.

---

## Project name

BooRoute

## Tagline (≤ 60 chars)

Plan a candy route that gets everyone home safe.

## Elevator pitch (≤ 200 chars)

BooRoute orders the doors, scores safety from lighting to sidewalks, forecasts
the haul and flags crowded porches — then shares the whole loop as one link.
Runs with zero API keys.

## Track

Best Demo (bonus prize). Also eligible for the overall ranking.

## Inspiration

Every October the same argument happens on the sidewalk: which street first,
whether that dark block is worth it, and how long the kids can last. Candy maps
show doors but never answer safety, yield or queue time. We wanted the plan a
parent would draw on the back of a receipt — but with the numbers actually
worked out, and shareable with the other adult who is still getting ready.

## What it does

- **Plans** a 45–120 minute loop from a start point with kids, adults, youngest
  age, preferred start time and a priority (candy / balanced / safety).
- **Scores** every door on six weighted factors — lighting, traffic exposure,
  sidewalk and path, porch visibility, adult supervision, time of night — then
  scores the route with a weakest-link penalty so one bad door cannot hide
  behind nine good ones.
- **Forecasts** candy as a range: expected pieces, treat mix, sugar, calories and
  full-size-bar odds, from decoration effort, generosity and the clock.
- **Shows a crowd radar** per block at your actual arrival time, with a trend and
  a quieter second-pass window. Clearly labelled simulated.
- **Shares** the route as a ~450-character link that regenerates identical doors,
  times and scores on the other parent's phone. No login, no database.
- **Survives without keys**: the map falls back to a hand-built SVG neighborhood
  and the planner to a deterministic engine. With keys, Mapbox and an LLM take
  over the basemap and the ordering.

## How we built it

Next.js 15 App Router + React 19 + TypeScript strict + Tailwind. Pure domain
logic lives in `lib/` (`planner`, `safety`, `candy`, `crowd`, `share`, `ai`) so
it can run in an API route, a script and the UI without duplication.

- **Planner**: value-weighted greedy selection with travel and crowd priced in,
  then 2-opt improvement, then a budget re-check; every stop re-scored at its
  real arrival time.
- **Safety**: explicit weights and a `(55 − min) × 0.55` weakest-link penalty.
- **Candy**: multiplicative model with deterministic jitter (hash of house id),
  so a shared link reproduces the forecast exactly.
- **Crowd**: gaussian around each block's peak hour; the UI says "simulated" in
  three places.
- **Map**: Mapbox GL when `NEXT_PUBLIC_MAPBOX_TOKEN` exists, otherwise a
  dataset-derived SVG map with animated route, numbered pins and crowd halos;
  Mapbox runtime errors swap renderers mid-session.
- **AI**: one JSON-mode call to an OpenAI-compatible endpoint with 26 candidate
  doors and hard constraints. The response is validated against the candidate
  ids and then re-scored locally — the model can reorder, never redefine safety.

### How Kiro was used

- `.kiro/specs/trick-or-treat-route-planner/` — requirements (10 numbered, with
  acceptance criteria), design (data model, exact formulas, trade-offs) and a
  12-group task list where every shipped task names the file that proves it.
- `.kiro/steering/` — product rules (safety over candy, no fake live data, no
  children's data), tech conventions (pure `lib/`, resilience rules) and
  structure rules.
- `.kiro/hooks/` — `tsc --noEmit` on edits, and a dataset audit/export hook.
- `.kiro/settings/mcp.json` + `tools/mcp-candy-server.mjs` — a dependency-free
  stdio MCP server exposing `list_houses`, `get_house`, `audit_candy_data` over
  the same dataset the UI renders, so the agent queried real doors instead of
  inventing them.
- `.kiro/agents/candy-auditor.json` — a reviewer agent for data ranges and
  honesty of copy.

## Challenges

1. **Making safety legible.** A single 0–100 number is easy to ignore. The
   breakthrough was showing each factor with a one-line explanation and grading
   the route on its weakest door — that changed how the route looked, not just
   how it scored.
2. **A demo that cannot fail.** Judges may never add a token or key. Every
   external dependency needed a designed fallback with the same interactions,
   plus visible honesty about which engine ran.
3. **Time-aware scoring.** Candy yield and crowd density change minute by minute,
   so the route had to be re-scored after ordering, not before.
4. **Share without a backend.** Encoding intent instead of the rendered plan
   keeps links short and deterministic — but requires the planner to be a pure
   function of its inputs, which forced discipline in `lib/`.

## Accomplishments we're proud of

- A route planner where the safety number is arguable: you can see the sidewalk
  factor that dragged a stop down.
- A share link that reproduces the exact same 16 stops and scores, with no
  server state.
- A zero-key mode that looks intentional rather than broken.
- Clean separation: the AI can change the order and the story, never a score.

## What we learned

- The weakest-link penalty is the most useful line of code in the project; it
  makes "average safety" honest.
- Models are good at sequencing and narration and bad at being trusted with
  numbers. Validate ids, re-score locally, state the engine.
- Explicit disclaimers ("simulated", "estimate", "not turn-by-turn") make the
  demo stronger, not weaker.
- Mobile-first is not a layout pass; the map had to lead the page and the
  controls had to stay reachable with one thumb.

## What's next

- Real OSM footpaths and sidewalk tags, plus city block-party feeds.
- Household opt-in decorations so the dataset is live and local.
- Allergen-aware candy swaps per child.
- Multi-family meetup points and printable route cards.
- Optional rate limiting and a hosted dataset pipeline for a public deployment.

## Built with

`next.js` `react` `typescript` `tailwindcss` `mapbox-gl` `openai` `mcp`
`node.js` `svg`

## Try it

- Live demo: **[ADD VERCEL URL]**
- GitHub: **[ADD PUBLIC REPO URL]**
- Demo video: **[ADD YOUTUBE URL — public]**

## Judge's 60-second path

1. Open `/planner` — a route is already on screen.
2. Change time budget to 90 and priority to "Max candy", hit **Generate route**.
3. Open **Why this score** and point at the sidewalk factor.
4. Hit **Share route** → copy link → open it in a new tab: same doors, same
   numbers, read-only view.
5. Resize to phone width: map first, sticky share bar.

## Honest limitations

- The neighborhood, addresses and candy values are synthetic; the app says so in
  the map footer and README.
- Crowd data is a documented simulation, not a live feed.
- Legs are straight-line haversine estimates; the UI says "illustrative route ·
  not turn-by-turn".
- Mapbox-token mode is implemented but visual QA needs a real public token.
- No automated test runner yet; build, dataset audit and a manual matrix are the
  current gates.

> AI生成
