import Link from "next/link";

import { Brand } from "@/components/Brand";
import { SpookyMap } from "@/components/map/SpookyMap";
import { planRoute } from "@/lib/planner";
import { DEMO_START } from "@/lib/data";

const demoPlan = planRoute({
  start: DEMO_START.point,
  startLabel: DEMO_START.label,
  durationMinutes: 60,
  kids: 2,
  adults: 1,
  childAge: 8,
  priority: "balanced",
  avoidStairs: false,
  avoidBusyStreets: true,
  startTime: "18:30",
});

const FEATURES = [
  {
    emoji: "🛡️",
    title: "A safety score you can argue with",
    body: "Every door is scored on lighting, traffic, sidewalks, porch visibility, adult ratio and time of night — then the route is scored on the weakest link, not the average.",
    detail: "6 weighted factors · weakest-link penalty",
  },
  {
    emoji: "🍫",
    title: "Candy forecast, not candy hype",
    body: "Decor effort, generosity and the clock all move the estimate. You get a range, expected pieces per kid, sugar and calories, and the odds of full-size bars.",
    detail: "Range + chocolate share + premium odds",
  },
  {
    emoji: "👥",
    title: "Crowd radar on every block",
    body: "See which porches are slammed at your arrival time, which way the crowd is moving, and the quiet window to circle back. Explicitly simulated — never fake live data.",
    detail: "Peak 18:45–19:30 · labelled simulated",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-midnight-950/60 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <div className="flex items-center gap-2">
            <a
              href="#how"
              className="hidden rounded-full px-3 py-2 text-xs font-medium text-white/55 transition hover:text-white sm:block"
            >
              How it works
            </a>
            <a
              href="#kiro"
              className="hidden rounded-full px-3 py-2 text-xs font-medium text-white/55 transition hover:text-white sm:block"
            >
              Built with Kiro
            </a>
            <Link href="/planner" className="btn-primary px-4 py-2 text-xs sm:text-sm">
              Open planner
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:pt-20">
          <div>
            <span className="chip border-pumpkin-500/30 bg-pumpkin-500/10 text-pumpkin-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pumpkin-400" />
              Kiroween 2026 · Best Demo entry
            </span>

            <h1 className="mt-5 font-display text-4xl leading-[1.05] text-white sm:text-6xl">
              Plan the perfect
              <br />
              candy run.
              <br />
              <span className="bg-gradient-to-r from-pumpkin-300 via-pumpkin-400 to-pumpkin-600 bg-clip-text text-transparent">
                Get home safe.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/60">
              BooRoute turns a neighborhood into an ordered, safety-scored trick-or-treat loop.
              Set the crew, the clock and what matters — the planner handles the doors, the candy
              odds and the crowded porches.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/planner" className="btn-primary px-6 py-3 text-sm">
                Plan my route <span aria-hidden>→</span>
              </Link>
              <a href="#how" className="btn-ghost px-5 py-3 text-sm">
                See how scoring works
              </a>
            </div>

            <div className="mt-9 grid max-w-md grid-cols-3 gap-3">
              {[
                ["10–18", "doors per loop"],
                ["0–100", "safety score"],
                ["±21%", "candy range"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl text-white">{value}</p>
                  <p className="mt-0.5 text-[11px] text-white/35">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Live demo card */}
          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_40%,rgba(255,122,26,0.18),transparent_70%)] blur-2xl" />
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between px-4 pt-4">
                <div>
                  <p className="label">Live demo route</p>
                  <p className="mt-0.5 font-display text-lg text-white">
                    {demoPlan.input.startLabel.split(",")[0]}
                  </p>
                </div>
                <span className="chip">
                  {demoPlan.input.startTime} · {demoPlan.totals.stops} doors
                </span>
              </div>

              <div className="mt-3 h-[300px] sm:h-[340px]">
                <SpookyMap plan={demoPlan} selectedId={demoPlan.stops[2]?.house.id ?? null} />
              </div>

              <div className="grid grid-cols-3 divide-x divide-white/8 border-t border-white/8">                <div className="px-4 py-3">
                  <p className="label">Safety</p>
                  <p className="mt-1 font-display text-xl text-slime-400">
                    {demoPlan.totals.safety}
                    <span className="ml-1 text-[10px] text-white/35">/100</span>
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="label">Candy</p>
                  <p className="mt-1 font-display text-xl text-pumpkin-300">
                    ~{Math.round(demoPlan.totals.candy)}
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="label">Walk</p>
                  <p className="mt-1 font-display text-xl text-white">
                    {(demoPlan.totals.distanceM / 1000).toFixed(1)}
                    <span className="ml-1 text-[10px] text-white/35">km</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/8 px-4 py-3">
                <span className="text-[10px] uppercase tracking-[0.16em] text-white/35">
                  Weakest link
                </span>
                <span className="truncate text-[11.5px] font-medium text-pumpkin-200">
                  {demoPlan.safety.flags[0] ?? "No weak links on this loop"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="label">Not another candy map</p>
            <h2 className="mt-2 font-display text-3xl text-white sm:text-4xl">
              Three numbers parents actually need
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/55">
              Candy maps show you doors. BooRoute tells you whether the loop is safe, what the haul
              is worth, and where the queue will eat your night.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <article key={feature.title} className="card p-5">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-white/10 to-white/[0.02] text-xl">
                    {feature.emoji}
                  </span>
                  <span className="font-mono text-[11px] text-white/20">0{index + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-lg leading-snug text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">{feature.body}</p>
                <p className="mt-4 border-t border-white/8 pt-3 text-[10.5px] font-medium uppercase tracking-[0.14em] text-pumpkin-300/90">
                  {feature.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Kiro */}
        <section id="kiro" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="card overflow-hidden">
            <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.1fr_1fr]">
              <div>
                <p className="label">Built with Kiro</p>
                <h2 className="mt-2 font-display text-3xl text-white">
                  Specs first, then code.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/55">
                  The whole app was driven from <code className="rounded bg-white/8 px-1.5 py-0.5 text-[12px] text-pumpkin-200">.kiro/specs</code>{" "}
                  — requirements, design and a task list — with steering files keeping the safety
                  model and the visual language consistent between sessions.
                </p>
                <ul className="mt-5 space-y-2.5 text-[12.5px] text-white/55">
                  {[
                    "3 specs: requirements → design → tasks, each traced to a UI surface",
                    "Steering for product rules, tech constraints and file structure",
                    "Hooks for lint-on-save and a candy-data audit",
                    "MCP server exposing the neighborhood dataset to the agent",
                    "Custom agent for ingredient/allergen review of the candy model",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span className="mt-0.5 text-slime-400" aria-hidden>
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <pre className="scroll-thin overflow-x-auto rounded-2xl border border-white/10 bg-midnight-950/80 p-4 text-[11px] leading-relaxed text-white/45">
{`Kiroween2026/
├─ .kiro/
│  ├─ specs/trick-or-treat-route-planner/
│  │  ├─ requirements.md
│  │  ├─ design.md
│  │  └─ tasks.md
│  ├─ steering/{product,tech,structure}.md
│  ├─ hooks/{lint-on-save,audit-candy-data}.json
│  ├─ agents/candy-auditor.md
│  └─ settings/mcp.json
├─ app/            # Next.js 15 App Router
├─ components/     # map + planner UI
├─ lib/            # scoring, candy, crowd, planner
└─ README.md`}
              </pre>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-[32px] border border-pumpkin-500/25 bg-gradient-to-br from-pumpkin-500/[0.14] via-tox-600/[0.12] to-transparent p-8 text-center sm:p-12">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-pumpkin-500/20 blur-3xl" />
            <h2 className="font-display text-3xl text-white sm:text-4xl">
              The porch lights are on.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-white/55">
              Sixty seconds to a route that keeps the kids moving, the candy coming and the whole
              crew out of the busy intersections.
            </p>
            <Link href="/planner" className="btn-primary mt-6 px-7 py-3">
              Plan my route <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/8 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-[11px] text-white/30 sm:flex-row sm:px-6">
          <p>BooRoute · Kiroween 2026 entry · MIT licensed</p>
          <p>Demo dataset. Safety and candy estimates are not guarantees.</p>
        </div>
      </footer>
    </div>
  );
}