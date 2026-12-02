# Structure steering — BooRoute

## Tree

```
Kiroween2026/
├─ .kiro/                        # Kiro artifacts (specs, steering, hooks, MCP, agents)
│  ├─ specs/trick-or-treat-route-planner/
│  ├─ steering/
│  ├─ hooks/
│  ├─ settings/mcp.json
│  └─ agents/
├─ app/
│  ├─ layout.tsx                 # shell, metadata, ambient background
│  ├─ globals.css                # design tokens, components, map overrides
│  ├─ page.tsx                   # landing with a real generated demo plan
│  ├─ planner/page.tsx           # planner entry (server → client shell)
│  ├─ r/page.tsx                 # shared route (server decode → client view)
│  ├─ icon.svg
│  └─ api/
│     ├─ generate/route.ts       # POST plan (AI → validated → local scoring)
│     └─ crowd/route.ts          # GET simulated block density
├─ components/
│  ├─ Brand.tsx
│  ├─ decor/SpookySky.tsx
│  ├─ map/RouteMap.tsx           # token switch
│  ├─ map/MapboxCanvas.tsx       # Mapbox renderer
│  ├─ map/SpookyMap.tsx          # zero-key SVG renderer
│  ├─ planner/PlannerShell.tsx   # state, layout, generation
│  ├─ planner/ControlPanel.tsx
│  ├─ planner/RouteSummary.tsx
│  ├─ planner/DetailCards.tsx    # safety, candy, crowd
│  ├─ planner/StopList.tsx
│  ├─ planner/ShareModal.tsx
│  ├─ planner/SharedView.tsx
│  └─ ui/ScoreRing.tsx, ui/StatCard.tsx
├─ lib/                          # pure domain logic (no React)
│  ├─ types.ts  data.ts  geo.ts
│  ├─ safety.ts  candy.ts  crowd.ts
│  ├─ planner.ts  ai.ts  share.ts
├─ scripts/                      # export-data, audit-data (tsx)
├─ tools/mcp-candy-server.mjs    # dependency-free MCP stdio server
├─ public/data/houses.json       # exported dataset for MCP / audits
├─ docs/                         # Devpost pack + demo script
└─ README.md
```

## Rules

- **`lib/` never imports React or `next/*`.** It must be usable from a script,
  an API route and a component.
- **`lib/ai.ts` is server-only.** Use `import "server-only"`.
- **Components format, lib calculates.** If a component does arithmetic beyond
  display rounding, move it into `lib/`.
- **One map contract, two renderers.** Both must accept
  `{ plan, selectedId, onSelect }`; adding a renderer must not touch the planner.
- **The share payload is a public API.** Bump `version` before changing fields;
  keep decode tolerant of missing optional fields.
- **New scoring factor** ⇒ update `lib/safety.ts`, the safety card, and
  `design.md` §4 in the same change.
- **New dataset field** ⇒ update `House`, `scripts/audit-data.ts`,
  `public/data/houses.json` and the MCP tool description.

## Naming

- Files: `PascalCase.tsx` for components, `camelCase.ts` for lib modules.
- Plan fields are noun phrases (`expectedCandy`, `crowdWindows`).
- Route handlers stay thin: parse → call lib → return JSON.

## Where not to put things

- No page-specific fetch logic in components; the shell owns the request.
- No hard-coded copy of the dataset in components; import from `lib/data`.
- No secrets in `NEXT_PUBLIC_*` other than the Mapbox public token.
- Generated files (`public/data/houses.json`) are committed so a judge can run
  the MCP server without a build step.

> AI生成
