# Tasks — BooRoute

Status legend: `[x]` shipped · `[~]` partial / needs keys · `[ ]` backlog.
Every shipped task names the file that proves it.

## T1 — Project foundation

- [x] Next.js 15 App Router + TypeScript strict + Tailwind 3.4 — `package.json`, `tsconfig.json`, `tailwind.config.ts`
- [x] Dark Halloween design tokens, glass cards, motion primitives — `app/globals.css`
- [x] Root layout, metadata, viewport, ambient sky — `app/layout.tsx`, `components/decor/SpookySky.tsx`
- [x] Icon + favicon — `app/icon.svg`
- [x] MIT licence and env template — `LICENSE`, `.env.example`

## T2 — Data and domain model

- [x] 64 deterministic houses across 8 streets — `lib/data.ts`
- [x] Shared types for input, plan, stops, forecasts — `lib/types.ts`
- [x] Geo helpers: haversine, projection, clock, hash — `lib/geo.ts`
- [x] Dataset export for MCP + audits — `scripts/export-data.ts`, `public/data/houses.json`
- [x] Dataset quality gate — `scripts/audit-data.ts`

## T3 — Scoring models

- [x] Safety model with six weighted factors + weakest-link penalty — `lib/safety.ts`
- [x] Candy forecast with deterministic jitter and range — `lib/candy.ts`
- [x] Crowd simulation, trend and tips — `lib/crowd.ts`

## T4 — Planner

- [x] Input normalisation and budget arithmetic — `lib/planner.ts`
- [x] Value-weighted greedy selection with travel pricing — `lib/planner.ts`
- [x] 2-opt improvement + budget enforcement — `lib/planner.ts`
- [x] Arrival-time re-scoring of safety / candy / crowd — `lib/planner.ts`
- [x] Narrative and tips generation — `lib/planner.ts`

## T5 — AI layer

- [x] OpenAI-compatible chat adapter, JSON mode, 14 s timeout — `lib/ai.ts`
- [x] Server-side id validation + local re-scoring — `lib/ai.ts`, `lib/planner.ts`
- [x] Heuristic fallback with visible reason in UI — `app/api/generate/route.ts`, `components/planner/PlannerShell.tsx`
- [~] Live model call — needs `OPENAI_API_KEY`; cannot be shipped in repo

## T6 — API

- [x] `POST /api/generate` returns plan + engine metadata — `app/api/generate/route.ts`
- [x] `GET /api/crowd?hour=` returns simulated readings — `app/api/crowd/route.ts`

## T7 — Map

- [x] Mapbox GL canvas: route layers, numbered markers, crowd halos, fit bounds — `components/map/MapboxCanvas.tsx`
- [x] Runtime fallback on Mapbox error — `components/map/MapboxCanvas.tsx`
- [x] Zero-key stylized SVG map with streets, pins, crowd halos, animation — `components/map/SpookyMap.tsx`
- [x] Token/no-token switch — `components/map/RouteMap.tsx`

## T8 — Planner UI

- [x] Control panel: start, budget, clock, age, crew, priority, filters — `components/planner/ControlPanel.tsx`
- [x] Summary: score ring, candy/doors/walk/crowd stats, narrative, tips — `components/planner/RouteSummary.tsx`
- [x] Safety / candy / crowd detail cards — `components/planner/DetailCards.tsx`
- [x] Door list with selection sync and top-haul badge — `components/planner/StopList.tsx`
- [x] Share dialog: link, summary, native share — `components/planner/ShareModal.tsx`
- [x] Desktop split layout + mobile sticky actions — `components/planner/PlannerShell.tsx`
- [x] Landing page with a real generated demo route — `app/page.tsx`

## T9 — Sharing

- [x] Compact intent codec (base64url) — `lib/share.ts`
- [x] Shared read-only view with recovery screen — `app/r/page.tsx`, `components/planner/SharedView.tsx`
- [x] Deterministic regeneration of the same doors — `app/r/page.tsx`

## T10 — Kiro artifacts

- [x] Requirements / design / tasks — `.kiro/specs/trick-or-treat-route-planner/`
- [x] Steering: product, tech, structure — `.kiro/steering/`
- [x] Hooks: type-check on save, dataset audit — `.kiro/hooks/`
- [x] MCP server exposing the dataset (3 tools, dependency-free) — `tools/mcp-candy-server.mjs`, `.kiro/settings/mcp.json`
- [x] Custom auditor agent — `.kiro/agents/candy-auditor.json`

## T11 — Docs and submission

- [x] README with quickstart, architecture, algorithms, Kiro usage — `README.md`
- [x] Devpost copy pack — `docs/devpost-submission.md`
- [x] 3-minute demo shot list — `docs/demo-video-script.md`
- [ ] Record and upload the demo video (owner: submitter)
- [ ] Add deployed URL + repo URL to Devpost (owner: submitter)

## T12 — Verification

- [x] `npm run build` passes with strict types — verified 2026-12-01
- [x] `npm run audit:data` passes — 64 houses, 8 blocks
- [x] Share link round-trip renders identical 16 stops — verified in browser
- [x] 390 px viewport has no horizontal overflow — verified in browser
- [x] Zero-key mode (SVG map + heuristic engine) — verified in browser
- [ ] Mapbox-token mode visual QA (needs a real `pk.*` token)
- [ ] Cross-browser pass (Safari iOS, Firefox)

> AI生成
