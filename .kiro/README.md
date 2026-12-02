# .kiro — how Kiro built BooRoute

This directory is the audit trail for the Kiroween 2026 submission. It is not
decoration: the spec drove the build order, the steering files kept the safety
rules consistent between sessions, and the MCP server let the agent read the
neighborhood data instead of guessing it.

| Artifact | What it does | Why it exists |
| --- | --- | --- |
| `specs/trick-or-treat-route-planner/requirements.md` | 10 numbered requirements with acceptance criteria | Turns a vague "route planner" into testable behaviour |
| `specs/.../design.md` | Architecture, data model, exact algorithms, trade-offs | Every number on screen traces back here |
| `specs/.../tasks.md` | 12 task groups with file-level proof and honest gaps | Shows what shipped vs. what needs keys |
| `steering/product.md` | Product rules: safety over candy, no fake live data, no children's data | Stops the demo from over-claiming under deadline pressure |
| `steering/tech.md` | Stack, commands, env, resilience rules | Consistent decisions across sessions |
| `steering/structure.md` | File tree and layering rules | Keeps `lib/` pure and the two map renderers interchangeable |
| `hooks/type-check-on-save.json` | `tsc --noEmit` on edits | Caught type drift while the planner evolved |
| `hooks/audit-dataset.json` | `npm run audit:data && npm run export:data` | Dataset edits cannot silently break the demo |
| `settings/mcp.json` | Registers the neighborhood MCP server | Agent reads real data, not hallucinated houses |
| `agents/candy-auditor.json` | Reviewer agent for data + honesty checks | A second pass on claims before submission |

## MCP server

`tools/mcp-candy-server.mjs` is a dependency-free stdio server (JSON-RPC 2.0,
newline framing) exposing:

- `list_houses` — filter by block, decor, generosity
- `get_house` — full door record
- `audit_candy_data` — counts, histograms, treat frequency, missing fields

It reads `public/data/houses.json`, which is generated from `lib/data.ts` by
`npm run export:data`, so the agent and the UI always agree.

Quick check:

```bash
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"audit_candy_data","arguments":{}}}' \
  | node tools/mcp-candy-server.mjs
```

## Honest note

The hooks and agent files follow Kiro's documented formats; the MCP server is a
real implementation and was tested over stdio. Specs describe the shipped state,
including the two items that need a real API key or token.

> AI生成
