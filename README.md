# BooRoute 🎃

**A trick-or-treat route planner that optimizes for safety first, candy second.**

BooRoute turns a neighborhood into an ordered, safety-scored Halloween loop:
which doors, in what order, what it's worth, and which porch queue will eat your
night. Built for **Kiroween 2026** (Best Demo track) with Next.js 15, Mapbox and
an optional AI ordering pass — and it runs fully without any API key.

> Demo data only. 64 fictional doors across 8 Salem-style streets. Safety and
> candy numbers are modelled estimates, not guarantees.

![BooRoute planner](docs/screenshots/planner-desktop.png)

| Mobile planner | Landing |
| --- | --- |
| ![Mobile](docs/screenshots/planner-mobile.png) | ![Landing](docs/screenshots/landing.png) |

---

## Why it exists

Every candy map shows you doors. None of them answer the three questions a
parent actually argues about at 18:30:

1. **Is this loop safe?** Lighting, traffic exposure, sidewalks, porch
   visibility, adult coverage, time of night — scored per door, then penalised
   by the weakest door, not averaged away.
2. **What is the haul actually worth?** A range, treat mix, sugar/calories and
   full-size-bar odds based on decoration effort, generosity and the clock.
3. **Where will we waste 15 minutes in a queue?** A crowd radar per block at
   your arrival time, with a quieter second-pass window.

Then it hands the whole plan to the other parent as one link.

---

## Features

| | |
| --- | --- |
| 🗺️ **Route map** | Mapbox GL with route glow, numbered stops and crowd halos — or a zero-key illustrated map that keeps every interaction |
| 🛡️ **Safety score** | 6 weighted factors, weakest-link penalty, letter grade, plain-language flags |
| 🍫 **Candy forecast** | Expected pieces ± range, treat mix, sugar, calories, premium odds |
| 👥 **Crowd radar** | Simulated block density at your arrival time, trend and tip — labelled simulated, never fake-live |
| ✨ **AI ordering** | Optional OpenAI-compatible pass over 26 candidate doors; every suggestion is validated and re-scored locally |
| 🔗 **Share by link** | ~450-char link regenerates identical doors and numbers, no login, no database |
| 📱 **Mobile first** | 390 px layout, sticky actions, tap-to-sync pins and cards |
| 🎃 **Halloween UI** | Midnight/violet palette, pumpkin accents, floating bats, glass cards — no image assets |

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

That's it. With no environment variables you get the full experience:

- map → built-in SVG renderer (`SpookyMap`)
- planner → deterministic safety-first engine
- share links → work exactly the same

### Optional keys

```bash
cp .env.example .env.local
```

```env
# Real basemap (public token)
NEXT_PUBLIC_MAPBOX_TOKEN=pk....

# AI ordering + narrative (any OpenAI-compatible endpoint)
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

Missing or broken keys degrade gracefully — the UI tells you which engine ran.

### Production

```bash
npm run build
npm run start
```

### Data tooling

```bash
npm run audit:data    # dataset integrity gate (also a Kiro hook)
npm run export:data   # regenerate public/data/houses.json for the MCP server
```

---

## How the planner works

1. **Filter** doors by radius (`400 + 5.2 × minutes`), stairs and busy-street
   preferences.
2. **Score** each door by priority-weighted value: candy, decoration, safety,
   crowd — with travel time and crowd-at-arrival priced into the greedy pick.
3. **Order** greedily, then improve with 2-opt.
4. **Re-score at arrival time** — safety time factor, live crowd density and
   time-decayed candy yield.
5. **Summarise** the route: distance, walk time, candy range, safety report,
   treat mix, crowd windows.
6. **Narrate** via the deterministic template, or the model when a key exists.

Budget assumptions are explicit: 58 m/min walking with kids, 3.1 min per door,
5 min buffer. Every constant lives at the top of `lib/planner.ts`.

**Safety** = lighting .22 + traffic .22 + sidewalk .14 + visibility .12 +
supervision .18 + time .12, minus a weakest-link penalty.

**Candy** = 2.0 × decor × generosity × time-of-night × crowd dilution ×
deterministic jitter. Range = total × [0.76, 1.28].

**Crowd** = block popularity × gaussian around its peak hour + ripple. Peak
18:45–19:30. All simulated.

Full formulas and trade-offs: [`.kiro/specs/trick-or-treat-route-planner/design.md`](.kiro/specs/trick-or-treat-route-planner/design.md).

---

## Stack

- **Next.js 15.5** App Router, **React 19**, **TypeScript strict**
- **Tailwind CSS 3.4** with custom tokens
- **Mapbox GL JS 3** (lazy, token-gated) + dependency-free SVG fallback
- **OpenAI-compatible** chat completions (server-side only)
- **No database.** Share state is base64url-encoded intent in the URL
- **No fonts, images or analytics.** SVG + CSS only

---

## Project structure

```
app/                 routes: landing, planner, shared route, 2 APIs
components/          map renderers + planner UI
lib/                 pure domain logic (safety, candy, crowd, planner, ai, share)
scripts/             dataset export + audit
tools/               MCP server for Kiro (stdio, zero deps)
.kiro/               specs, steering, hooks, settings, agents
docs/                Devpost copy pack + demo script
```

---

## Built with Kiro

The `.kiro` directory is the paper trail:

- **Specs** (requirements → design → tasks) drove the build order; each task
  names the file that proves it.
- **Steering** pinned the non-negotiables: safe over sweet, no fake live data,
  no children's data, `lib/` stays pure.
- **Hooks** run `tsc --noEmit` on save and audit/export the dataset on demand.
- **MCP server** (`tools/mcp-candy-server.mjs`) exposes `list_houses`,
  `get_house` and `audit_candy_data` over stdio, so the agent reads the real
  neighborhood instead of inventing doors.
- **Custom agent** `candy-auditor` reviews data ranges and honesty of copy.

See [`.kiro/README.md`](.kiro/README.md) for details and the one-command smoke
test.

---

## Verification

| Check | Result |
| --- | --- |
| `npm run build` (strict types) | passes |
| `npm run audit:data` | 64 houses · 8 blocks · passes |
| 390 px viewport | no horizontal overflow |
| Share round-trip | identical 16 stops regenerated |
| No-key mode | SVG map + heuristic engine |
| Mapbox token mode | implemented, needs a real `pk.*` token for visual QA |

---

## Privacy

No accounts, cookies, localStorage or analytics. The share link contains only
route intent (start, budget, crew counts, house ids). The optional AI call sends
only demo-neighborhood constraints.

---

## License

MIT — see [LICENSE](LICENSE). Demo dataset is synthetic; addresses are fictional.

> AI生成
