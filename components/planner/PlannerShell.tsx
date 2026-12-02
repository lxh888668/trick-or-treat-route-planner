"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Brand } from "@/components/Brand";
import { RouteMap } from "@/components/map/RouteMap";
import { ControlPanel } from "@/components/planner/ControlPanel";
import { CandyCard, CrowdCard, SafetyCard } from "@/components/planner/DetailCards";
import { RouteSummary } from "@/components/planner/RouteSummary";
import { ShareModal } from "@/components/planner/ShareModal";
import { StopList } from "@/components/planner/StopList";
import { BLOCKS, DEMO_START } from "@/lib/data";
import type { PlannerInput, RoutePlan } from "@/lib/types";

const DEFAULT_INPUT: PlannerInput = {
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
};

type AiInfo = { used: boolean; reason?: string };

export function PlannerShell({ aiEnabled }: { aiEnabled: boolean }) {
  const [input, setInput] = useState<PlannerInput>(DEFAULT_INPUT);
  const [plan, setPlan] = useState<RoutePlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [aiInfo, setAiInfo] = useState<AiInfo>({ used: false });
  const bootstrapped = useRef(false);

  const generate = useCallback(async (nextInput: PlannerInput) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: nextInput, useAi: true }),
      });
      if (!response.ok) throw new Error(`Route request failed (${response.status})`);
      const data = (await response.json()) as { plan: RoutePlan; ai: AiInfo };
      setPlan(data.plan);
      setAiInfo(data.ai ?? { used: false });
      setSelected((current) =>
        current && data.plan.stops.some((stop) => stop.house.id === current) ? current : null,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not generate a route.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    void generate(DEFAULT_INPUT);
  }, [generate]);

  const patch = (next: Partial<PlannerInput>) => {
    setInput((current) => ({ ...current, ...next }));
  };

  const engineNote = aiInfo.used
    ? "Doors ordered by the language model, then re-scored by the local safety engine."
    : aiInfo.reason === "no-api-key"
      ? "Deterministic safety-first engine. Add OPENAI_API_KEY for AI-ordered routes."
      : "AI ordering was unavailable, so the deterministic engine took over.";

  return (
    <div className="min-h-screen pb-24 lg:h-screen lg:overflow-hidden lg:pb-2">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-midnight-950/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1560px] items-center justify-between gap-3 px-3 sm:px-5 lg:px-8">
          <Brand />
          <div className="flex items-center gap-2">
            <span className="chip hidden sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-pumpkin-400" />
              Kiroween 2026
            </span>
            <Link href="/" className="btn-ghost hidden px-3 py-2 text-xs sm:inline-flex">
              About
            </Link>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              disabled={!plan}
              className="btn-primary px-4 py-2 text-xs sm:text-sm"
            >
              <span aria-hidden>🔗</span> Share route
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1560px] px-3 pb-6 pt-4 sm:px-5 lg:px-8 lg:pb-2">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="label">{BLOCKS.length} blocks · 64 doors · Salem MA</p>
            <h1 className="mt-1 font-display text-2xl text-white sm:text-[32px]">
              Trick-or-treat, <span className="text-pumpkin-400">optimized.</span>
            </h1>
          </div>
          <div className="hidden flex-wrap gap-1.5 sm:flex">
            <span className="chip">🛡️ Safety score 0–100</span>
            <span className="chip">🍫 Candy forecast</span>
            <span className="chip">👥 Crowd radar</span>
          </div>
        </div>

        {error ? (
          <div className="mb-4 rounded-2xl border border-blood-500/30 bg-blood-500/10 px-4 py-3 text-sm text-red-200">
            {error}
            <button
              type="button"
              onClick={() => void generate(input)}
              className="ml-3 underline decoration-dotted underline-offset-2 hover:text-white"
            >
              Retry
            </button>
          </div>
        ) : null}

        <div className="grid gap-4 lg:h-[calc(100vh-198px)] lg:grid-rows-1 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
          <div className="scroll-thin order-2 min-w-0 space-y-4 pb-2 lg:order-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1 lg:[mask-image:linear-gradient(to_bottom,#000_0%,#000_94%,transparent_100%)]">
            <RouteSummary plan={plan} loading={loading} engineNote={engineNote} />
            <ControlPanel
              input={input}
              loading={loading}
              aiEnabled={aiEnabled}
              onChange={patch}
              onGenerate={() => void generate(input)}
            />
            {plan ? (
              <>
                <SafetyCard plan={plan} />
                <CandyCard plan={plan} />
                <CrowdCard plan={plan} />
              </>
            ) : null}
          </div>

          <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2 lg:h-full lg:min-h-0">
            <div className="card relative h-[320px] flex-none overflow-hidden sm:h-[380px] lg:h-auto lg:min-h-0 lg:flex-[0.85]">
              <RouteMap plan={plan} selectedId={selected} onSelect={setSelected} />

              <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10.5px] font-medium text-white/75 backdrop-blur">
                    {plan ? `${plan.totals.stops} doors` : "— doors"} ·{" "}
                    {plan ? `${(plan.totals.distanceM / 1000).toFixed(1)} km` : "— km"}
                  </span>
                  {plan ? (
                    <span className="rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10.5px] font-medium text-white/75 backdrop-blur">
                      {plan.input.startTime} – {plan.stops[plan.stops.length - 1]?.arrival}
                    </span>
                  ) : null}
                </div>
                <div className="hidden flex-col items-end gap-1 sm:flex">
                  <span className="rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55 backdrop-blur">
                    Crowd
                  </span>
                  <span className="flex gap-2 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10px] text-white/55 backdrop-blur">
                    <span className="flex items-center gap-1">
                      <i className="h-1.5 w-1.5 rounded-full bg-tox-400" /> quiet
                    </span>
                    <span className="flex items-center gap-1">
                      <i className="h-1.5 w-1.5 rounded-full bg-pumpkin-400" /> busy
                    </span>
                    <span className="flex items-center gap-1">
                      <i className="h-1.5 w-1.5 rounded-full bg-blood-500" /> packed
                    </span>
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="absolute inset-0 z-10 grid place-items-center bg-midnight-950/40 backdrop-blur-[2px]">
                  <div className="flex items-center gap-3 rounded-full border border-white/10 bg-black/60 px-4 py-2 text-xs text-white/70">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/20 border-t-pumpkin-400" />
                    Re-routing the candy trail…
                  </div>
                </div>
              ) : null}
            </div>

            <div className="min-h-0 lg:flex-[1.15]">
              <StopList plan={plan} selectedId={selected} onSelect={setSelected} />
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-[10.5px] leading-relaxed text-white/25 lg:hidden">
          BooRoute is a planning aid built for a hackathon demo. Safety and candy numbers are
          modelled estimates on a synthetic neighborhood dataset — always walk with an adult.
        </p>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-midnight-950/85 px-3 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg gap-2">
          <button
            type="button"
            onClick={() => void generate(input)}
            disabled={loading}
            className="btn-ghost flex-1 py-3 text-sm"
          >
            {loading ? "Working…" : "Re-route"}
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            disabled={!plan}
            className="btn-primary flex-1 py-3 text-sm"
          >
            Share route
          </button>
        </div>
      </div>

      <ShareModal open={shareOpen} plan={plan} onClose={() => setShareOpen(false)} />
    </div>
  );
}