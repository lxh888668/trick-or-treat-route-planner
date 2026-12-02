"use client";

import Link from "next/link";
import { useState } from "react";

import { Brand } from "@/components/Brand";
import { RouteMap } from "@/components/map/RouteMap";
import { CandyCard, CrowdCard, SafetyCard } from "@/components/planner/DetailCards";
import { StopList } from "@/components/planner/StopList";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { StatCard } from "@/components/ui/StatCard";
import type { RoutePlan } from "@/lib/types";

export function SharedView({ plan }: { plan: RoutePlan }) {
  const [selected, setSelected] = useState<string | null>(null);
  const last = plan.stops[plan.stops.length - 1];

  return (
    <div className="min-h-screen pb-10">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-midnight-950/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <Link href="/planner" className="btn-primary px-4 py-2 text-xs sm:text-sm">
            Plan my own
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="chip border-slime-400/25 bg-slime-400/10 text-slime-400">
              <span className="h-1.5 w-1.5 rounded-full bg-slime-400" />
              Shared route
            </span>
            <h1 className="mt-3 font-display text-3xl text-white sm:text-4xl">
              Someone saved you a candy route.
            </h1>
            <p className="mt-2 text-sm text-white/50">
              {plan.input.startLabel} · {plan.input.startTime}–{last?.arrival} ·{" "}
              {plan.input.kids} kid{plan.input.kids > 1 ? "s" : ""} · {plan.input.durationMinutes} min
            </p>
          </div>
          <p className="max-w-xs text-[11px] leading-relaxed text-white/30">
            This link carries the route intent, so the same doors and numbers regenerate on your
            device. No account needed.
          </p>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <div className="order-2 min-w-0 space-y-4 lg:order-1">
            <section className="card p-5">
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <ScoreRing score={plan.totals.safety} grade={plan.safety.grade} size={104} />
                <div className="grid w-full flex-1 grid-cols-2 gap-2">
                  <StatCard
                    label="Candy"
                    value={`~${Math.round(plan.totals.candy)}`}
                    unit="pcs"
                    accent="text-pumpkin-300"
                    hint={`${plan.totals.candyLow}–${plan.totals.candyHigh}`}
                  />
                  <StatCard label="Doors" value={plan.totals.stops} hint={last?.arrival} />
                  <StatCard
                    label="Walk"
                    value={(plan.totals.distanceM / 1000).toFixed(1)}
                    unit="km"
                  />
                  <StatCard label="Crowd" value={plan.totals.crowd} unit="/100" accent="text-tox-300" />
                </div>
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-white/65">{plan.narrative}</p>
            </section>

            <SafetyCard plan={plan} />
            <CandyCard plan={plan} />
            <CrowdCard plan={plan} />
          </div>

          <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
            <div className="card h-[320px] overflow-hidden sm:h-[400px]">
              <RouteMap plan={plan} selectedId={selected} onSelect={setSelected} />
            </div>
            <div className="card overflow-hidden">
              <StopList plan={plan} selectedId={selected} onSelect={setSelected} />
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-pumpkin-500/25 bg-gradient-to-br from-pumpkin-500/[0.12] to-transparent p-6 text-center">
          <p className="font-display text-2xl text-white">Want your own loop?</p>
          <p className="mt-1.5 text-sm text-white/50">
            Set your crew, time budget and priorities — it takes about 20 seconds.
          </p>
          <Link href="/planner" className="btn-primary mt-4 px-6 py-2.5">
            Build my route
          </Link>
        </div>
      </main>
    </div>
  );
}