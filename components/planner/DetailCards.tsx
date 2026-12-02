"use client";

import type { RoutePlan } from "@/lib/types";
import { Meter } from "@/components/ui/StatCard";
import { crowdLabel, perfectWindow } from "@/lib/crowd";

function CardHeader({
  title,
  right,
  subtitle,
}: {
  title: string;
  right?: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="font-display text-[15px] text-white">{title}</h3>
        {subtitle ? <p className="mt-0.5 text-[11px] text-white/35">{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}

export function SafetyCard({ plan }: { plan: RoutePlan }) {
  return (
    <section className="card p-5">
      <CardHeader
        title="Why this score"
        subtitle="Weighted across every door on the route"
        right={
          <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-white/70">
            Grade {plan.safety.grade}
          </span>
        }
      />

      <div className="mt-4 space-y-3">
        {plan.safety.items.map((item) => {
          const tone = item.score >= 85 ? "slime" : item.score >= 70 ? "pumpkin" : "blood";
          return (
            <div key={item.key}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="text-[12px] text-white/70">{item.label}</span>
                <span className="font-mono text-[11px] tabular-nums text-white/45">
                  {Math.round(item.score)}<span className="text-white/25">/100</span>
                </span>
              </div>
              <Meter value={item.score} tone={tone as "slime" | "pumpkin" | "blood"} />
              <p className="mt-1 text-[10.5px] leading-snug text-white/30">{item.detail}</p>
            </div>
          );
        })}
      </div>

      {plan.safety.flags.length > 0 ? (
        <div className="mt-4 space-y-1.5 rounded-xl border border-pumpkin-500/20 bg-pumpkin-500/[0.06] p-3">
          {plan.safety.flags.map((flag) => (
            <p key={flag} className="flex gap-2 text-[11px] leading-snug text-pumpkin-300/90">
              <span aria-hidden>⚠</span>
              {flag}
            </p>
          ))}
        </div>
      ) : null}

      <p className="mt-3 text-[10px] leading-snug text-white/25">
        A planning aid, not a guarantee. Always walk with an adult and use crosswalks.
      </p>
    </section>
  );
}

export function CandyCard({ plan }: { plan: RoutePlan }) {
  const forecast = plan.candyForecast;
  return (
    <section className="card p-5">
      <CardHeader
        title="Candy forecast"
        subtitle="Modelled from decor, generosity and time of night"
        right={<span className="badge-live">est.</span>}
      />

      <div className="mt-4 flex items-end gap-3">
        <p className="font-display text-4xl leading-none text-pumpkin-300">
          ~{Math.round(plan.totals.candy)}
        </p>
        <div className="pb-1 text-[11px] leading-tight text-white/40">
          <p>pieces for {plan.input.kids} kid{plan.input.kids > 1 ? "s" : ""}</p>
          <p className="text-white/30">
            {plan.totals.candyLow}–{plan.totals.candyHigh} range
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="chip">🍬 {plan.totals.sugarGrams} g sugar</span>
        <span className="chip">🔥 {plan.totals.calories} kcal</span>
        <span className="chip">🍫 {forecast.chocolatePct}% chocolate houses</span>
      </div>

      <div className="mt-5 space-y-2.5">
        {forecast.byType.map((item) => (
          <div key={item.type} className="flex items-center gap-3">
            <span className="w-5 text-center text-sm" aria-hidden>
              {item.emoji}
            </span>
            <span className="w-24 truncate text-[11.5px] text-white/65">{item.type}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
              <div
                className="bar-grow h-full rounded-full bg-gradient-to-r from-pumpkin-500 to-pumpkin-300"
                style={{ width: `${Math.max(4, item.pct)}%` }}
              />
            </div>
            <span className="w-8 text-right font-mono text-[10.5px] text-white/40">{item.pct}%</span>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-white/55">Full-size bar odds</span>
          <span className="font-semibold text-pumpkin-300">{forecast.premiumChance}%</span>
        </div>
        <div className="mt-1.5">
          <Meter value={forecast.premiumChance} tone="pumpkin" />
        </div>
        <p className="mt-2 text-[10px] leading-snug text-white/25">
          Based on decoration effort and reported generosity. Not a promise.
        </p>
      </div>
    </section>
  );
}

export function CrowdCard({ plan }: { plan: RoutePlan }) {
  const busiest = plan.crowdWindows[0];
  return (
    <section className="card p-5">
      <CardHeader
        title="Crowd radar"
        subtitle="Porch queue pressure on your blocks"
        right={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-tox-400/25 bg-tox-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-tox-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-tox-300" />
            simulated
          </span>
        }
      />

      <div className="mt-4 space-y-3">
        {plan.crowdWindows.slice(0, 5).map((reading) => {
          const tone =
            reading.density >= 80 ? "blood" : reading.density >= 62 ? "pumpkin" : "tox";
          const arrow =
            reading.trend === "rising" ? "↗" : reading.trend === "falling" ? "↘" : "→";
          return (
            <div key={reading.block}>
              <div className="mb-1 flex items-center justify-between text-[11.5px]">
                <span className="text-white/70">{reading.name}</span>
                <span className="flex items-center gap-2 text-white/40">
                  <span className="tabular-nums">{reading.density}</span>
                  <span className="text-white/55">{arrow}</span>
                  <span className="w-12 text-right text-[10px] uppercase tracking-wide">
                    {crowdLabel(reading.density)}
                  </span>
                </span>
              </div>
              <Meter value={reading.density} tone={tone as "blood" | "pumpkin" | "tox"} />
            </div>
          );
        })}
      </div>

      {busiest ? (
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[11px] leading-relaxed text-white/55">
            <span className="font-semibold text-white/80">{busiest.name}</span> is the busiest block on
            your loop. {busiest.tip}
          </p>
          <p className="mt-1.5 text-[10px] text-white/30">
            Sweet spot for a second pass: {perfectWindow(busiest.block)}
          </p>
        </div>
      ) : null}

      <p className="mt-3 text-[10px] leading-snug text-white/25">
        Simulated from neighborhood rhythms (peak 18:45–19:30). No live foot-traffic feed is used.
      </p>
    </section>
  );
}