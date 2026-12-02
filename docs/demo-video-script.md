# 3-minute demo video — shot list

Goal: a judge understands the product in 15 seconds and trusts the numbers by
the end. Record at 1440×900 (or 1920×1080), browser at 100% zoom, no personal
tabs, no notifications. Capture the app **running**, per the rules.

Total: 3:00. Voice-over optional but recommended; on-screen captions carry the
story if you skip it.

---

## 0:00–0:15 — Hook

**Screen:** `/planner`, default route already rendered, slight slow zoom.

**Caption:** "Every Halloween, the same argument: which street first?"

**Say:** "Candy maps show doors. None of them tell you if the loop is safe, what
the haul is worth, or where you'll waste 15 minutes in a porch queue."

---

## 0:15–0:40 — The plan appears

**Do:** Scroll the left rail once: score ring, candy range, doors, walk, crowd.

**Caption:** "10 doors · 0.9 km · safety 78 · ~54 candies"

**Say:** "BooRoute turns a crew, a clock and a priority into an ordered loop — and
every number is computed, not guessed."

---

## 0:40–1:05 — Safety you can argue with

**Do:** Open "Why this score". Hover the sidewalk and traffic rows.

**Caption:** "6 factors · weakest link counts"

**Say:** "Lighting, traffic, sidewalks, porch visibility, adult coverage, time of
night. The route is penalised by its worst door, so one dark block can't hide
behind nine good ones."

---

## 1:05–1:25 — Change the night

**Do:** Set 90 minutes, priority "Max candy", tap **Generate route**. Let the
16-door route animate in.

**Caption:** "16 doors · max candy · still budget-safe"

**Say:** "Change the budget and the priority and it re-plans in under a second —
walking time and crowd at arrival are priced into every pick."

---

## 1:25–1:45 — Candy + crowd

**Do:** Scroll to Candy forecast, then Crowd radar. Point at the "simulated"
badge and a "Packed" block.

**Caption:** "Range, not a promise · crowd is simulated"

**Say:** "A range, not a promise — treat mix, sugar, premium odds. And the crowd
radar tells you which porch is slammed when you'd arrive, plus the quiet window
to circle back. It's simulated, and we say so."

---

## 1:45–2:05 — Share

**Do:** Click **Share route** → copy link → open in a new tab. Show the read-only
shared view with the same 16 stops.

**Caption:** "One link · same doors · no login"

**Say:** "One link. The other parent gets the same doors, times and scores — no
account, no app, no database."

---

## 2:05–2:35 — Built with Kiro

**Do:** Open the repo `.kiro/` tree, then `tools/mcp-candy-server.mjs` output in a
terminal (one command from `.kiro/README.md`).

**Caption:** "Specs → code · MCP reads the real dataset"

**Say:** "Requirements, design and tasks drove the build. A dependency-free MCP
server exposes the neighborhood so the agent queried real houses. Hooks run the
type check and the dataset audit."

---

## 2:35–2:55 — Mobile

**Do:** Resize to 390 px (or use device toolbar). Show map first, sticky
Re-route / Share bar, tap a pin and a door card.

**Caption:** "Map first · one-thumb actions"

**Say:** "On a phone the map leads, the actions stay under your thumb, and pins
sync with the door list."

---

## 2:55–3:00 — Close

**Screen:** Landing hero.

**Caption:** "BooRoute — plan the run, get home safe."

**Say:** "BooRoute. Because the best candy route is the one everyone gets home
from."

---

## Pre-record checklist

- [ ] Production build (`npm run build && npm run start`), not dev overlays
- [ ] Demo route regenerated so the numbers are the ones you narrate
- [ ] Close DevTools, hide bookmarks bar, mute notifications
- [ ] 1440×900 window, 100% zoom, light cursor highlight if available
- [ ] Record system audio + mic separately; captions burned in
- [ ] One clean take per section, cut on action
- [ ] Export 1080p, upload to YouTube as **Public**, title "BooRoute — Kiroween 2026 demo"
- [ ] No third-party trademarks or copyrighted music (use silence or licensed bed)
- [ ] Paste the URL into Devpost and the README

## Numbers to keep consistent

Use whatever the app shows on the take, but never mix takes:

- safety score and grade
- door count and end time
- candy total + range
- distance in km

If you change the inputs mid-video, say the new numbers out loud.

> AI生成
