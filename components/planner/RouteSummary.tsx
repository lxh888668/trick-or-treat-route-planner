"use client";

import type { RoutePlan } from "@/lib/types";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { StatCard } from "@/components/ui/StatCard";

export function RouteSummary({
  plan,
  loading,
  engineNote,
}: {
  plan: RoutePlan | null;
  loading: boolean;
  engineNote: string;
}) {
  if (loading && !plan) {
    return (
      <section className="card p-5">
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-24 rounded bg-white/10" />
          <div className="flex items-center gap-5">
            <div className="h-[124px] w-[124px] rounded-full bg-white/5" />
            <div className="flex-1 space-y-3">
              <div className="h-3 w-2/3 rounded bg-white/10" />
              <div className="h-3 w-1/2 rounded bg-white/10" />
              <div className="h-3 w-3/4 rounded bg-white/10" />
            </div>
          </div>
          <div className="h-16 rounded-xl bg-white/5" />
        </div>
      </section>
    );
  }

  if (!plan) {
    return (
      <section className="card p-6 text-center">
        <p className="font-display text-lg text-white">No route yet</p>
        <p className="mt-1 text-xs text-white/45">Set your crew and tap Generate route.</p>
      </section>
    );
  }

  const lastStop = plan.stops[plan.stops.length - 1];

  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-4">
        <p className="label">Tonight&apos;s plan</p>
        <span className="chip">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              plan.engine === "ai" ? "bg-tox-300" : "bg-pumpkin-400"
            }`}
          />
          {plan.engine === "ai" ? "AI ordered" : "Safety-first engine"}
        </span>
      </div>

      <div className="flex flex-col items-center gap-4 px-5 pt-3 sm:flex-row sm:items-center">
        <ScoreRing score={plan.totals.safety} grade={plan.safety.grade} size={118} />
        <div className="grid w-full flex-1 grid-cols-2 gap-2 sm:w-auto">
          <StatCard
            label="Candy"
            value={`~${Math.round(plan.totals.candy)}`}
            unit="pcs"
            hint={`range ${plan.totals.candyLow}–${plan.totals.candyHigh}`}
            accent="text-pumpkin-300"
          />
          <StatCard
            label="Doors"
            value={plan.totals.stops}
            hint={`${plan.input.startTime}–${lastStop?.arrival ?? "—"}`}
          />
          <StatCard
            label="Walk"
            value={(plan.totals.distanceM / 1000).toFixed(1)}
            unit="km"
            hint={`${plan.totals.walkMinutes} min on foot`}
          />
          <StatCard
            label="Crowd"
            value={plan.totals.crowd}
            unit="/100"
            hint={plan.totals.crowd >= 70 ? "busy blocks ahead" : "comfortable pace"}
            accent="text-tox-300"
          />
        </div>
      </div>

      <div className="px-5 pb-5 pt-5">
        <p className="text-[13.5px] leading-[1.7] text-white/70">{plan.narrative}</p>
        <p className="mt-2 text-[11px] text-white/30">{engineNote}</p>

        <div className="mt-5 space-y-2">
          {plan.tips.slice(0, 3).map((tip) => (
            <div key={tip} className="flex gap-2 text-[11.5px] leading-snug text-white/55">
              <span className="mt-0.5 text-pumpkin-400" aria-hidden>
                ✦
              </span>
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}