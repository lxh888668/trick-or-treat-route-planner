"use client";

import type { RoutePlan } from "@/lib/types";
import { scoreTone } from "@/components/ui/ScoreRing";
import { crowdLabel } from "@/lib/crowd";

export function StopList({
  plan,
  selectedId,
  onSelect,
}: {
  plan: RoutePlan | null;
  selectedId: string | null;
  onSelect: (houseId: string) => void;
}) {
  if (!plan) {
    return (
      <section className="card grid h-full place-items-center p-6 text-center">
        <div>
          <p className="font-display text-lg text-white/80">Doors will appear here</p>
          <p className="mt-1 text-xs text-white/35">Generate a route to see the door-by-door order.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="card flex min-h-0 flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <div>
          <h3 className="font-display text-[15px] text-white">Door by door</h3>
          <p className="text-[11px] text-white/35">
            {plan.totals.stops} doors · tap a pin or a card to sync the map
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-white/35">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-slime-400" /> safe
          </span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-pumpkin-400" /> ok
          </span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-blood-500" /> risk
          </span>
        </div>
      </div>

      <div className="hairline" />

      <div className="scroll-thin max-h-[62vh] min-h-0 flex-1 overflow-y-auto px-2.5 py-2.5 lg:max-h-none">
        <div className="space-y-1.5">
          {plan.stops.map((stop) => {
            const tone = scoreTone(stop.safety);
            const active = stop.house.id === selectedId;
            const isBest = stop.house.id === plan.candyForecast.bestStopId;
            return (
              <button
                key={stop.house.id}
                type="button"
                onClick={() => onSelect(stop.house.id)}
                className={`group flex w-full gap-3 rounded-2xl border p-2.5 text-left transition ${
                  active
                    ? "border-pumpkin-500/50 bg-pumpkin-500/[0.09]"
                    : "border-transparent bg-white/[0.025] hover:border-white/12 hover:bg-white/[0.05]"
                }`}
              >
                <span
                  className={`mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-xl border text-[12px] font-bold ${
                    active
                      ? "border-pumpkin-300/60 bg-pumpkin-500 text-midnight-950"
                      : "border-white/12 bg-midnight-800 text-pumpkin-200"
                  }`}
                >
                  {stop.order}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-white/90">
                      {stop.house.address}
                    </span>
                    <span className="flex-none font-mono text-[11px] text-white/45">{stop.arrival}</span>
                  </span>

                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-white/40">
                    <span className="truncate">{stop.house.theme}</span>
                    {isBest ? (
                      <span className="rounded-full bg-pumpkin-500/15 px-1.5 py-px font-semibold text-pumpkin-300">
                        TOP HAUL
                      </span>
                    ) : null}
                  </span>

                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${tone.bg} ${tone.text}`}>
                      {stop.safety} safety
                    </span>
                    <span className="rounded-full bg-white/6 px-1.5 py-0.5 text-[10px] text-white/55">
                      🍬 ~{Math.round(stop.expectedCandy)}
                    </span>
                    <span className="rounded-full bg-white/6 px-1.5 py-0.5 text-[10px] text-white/45">
                      👥 {crowdLabel(stop.crowd)}
                    </span>
                  </span>

                  <span className="mt-1 block truncate text-[10.5px] text-white/30">{stop.note}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}