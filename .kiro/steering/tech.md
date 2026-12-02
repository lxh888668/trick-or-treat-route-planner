# Tech steering — BooRoute

## Stack

- Next.js 15.5 App Router, React 19, TypeScript strict
- Tailwind 3.4 with custom tokens (no UI kit, no component library)
- Mapbox GL JS 3 (lazy, token-gated) + a dependency-free SVG fallback
- Zero database. Deterministic models + URL-encoded share state
- Node 20+ (developed on Node 24), npm

## Commands

```bash
npm install
npm run dev           # http://localhost:3000
npm run build         # strict type-check + production build
npm run start
npm run audit:data    # dataset gate (also a Kiro hook)
npm run export:data   # regenerate public/data/houses.json for MCP
```

## Environment

| var | required | effect when missing |
| --- | --- | --- |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | no | SpookyMap SVG renderer |
| `OPENAI_API_KEY` | no | heuristic planner, UI says so |
| `OPENAI_BASE_URL` | no | `https://api.openai.com/v1` |
| `OPENAI_MODEL` | no | `gpt-4o-mini` |

Rules: never commit `.env*` values. Never log keys. Server-only modules import
`server-only`.

## Code conventions

- Pure logic in `lib/`, no React imports, no `window`.
- Every user-visible number comes from a function in `lib/`; components format,
  they do not calculate.
- Types are shared from `lib/types.ts`; no `any` in domain code. Mapbox interop
  may use `any` at the boundary only.
- Server routes validate input and always return a usable plan.
- Errors: user-facing copy is short and actionable; details stay in server logs.
- Tailwind: tokens from `tailwind.config.ts`; arbitrary values only for one-off
  layout. Opacity steps beyond the default scale are declared in the theme.

## Performance budget

- Client JS for `/planner` under ~130 kB first load.
- No web fonts, no raster assets, no analytics.
- Planner must stay under 10 ms for 64 doors on a laptop.
- Mapbox loads only when a token is configured.

## Resilience rules

1. Missing key is a supported mode, not an error state.
2. AI failure degrades silently in the API but visibly in the UI (engine label).
3. Mapbox errors swap renderers at runtime; never show an empty canvas.
4. Malformed share links render a recovery screen, never a crash.

## Security / privacy

- No user accounts, no cookies, no localStorage writes.
- Share payload is base64url of route intent; treat it as untrusted input and
  validate every field on decode.
- The OpenAI call sends only demo-neighborhood constraints, no personal data.
- Rate limiting is out of scope for the demo; note it in future work if deployed.

## Testing

- `npm run build` is the type gate.
- `npm run audit:data` is the data gate.
- Manual matrix: 390 px / 1440 px, no-token / token, no-key / key, valid /
  invalid share link.
- Prefer adding pure-function tests in `lib/` when time allows; no test runner is
  installed yet and that is a known gap.

> AI生成
