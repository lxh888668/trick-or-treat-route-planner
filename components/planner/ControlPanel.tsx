"use client";

import type { PlannerInput, RoutePriority } from "@/lib/types";

const STARTS: { label: string; start: { lat: number; lng: number } }[] = [
  { label: "Essex St & Orange St", start: { lat: 42.51935, lng: -70.8972 } },
  { label: "Witchcraft Ln & Pickering St", start: { lat: 42.52055, lng: -70.8996 } },
  { label: "Harbor Walk & Derby St", start: { lat: 42.51945, lng: -70.8954 } },
  { label: "Turner St & Bates Ln", start: { lat: 42.51725, lng: -70.8933 } },
];

const DURATIONS = [45, 60, 90, 120];
const START_TIMES = ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];

const PRIORITIES: { id: RoutePriority; title: string; sub: string; emoji: string }[] = [
  { id: "candy", title: "Max candy", sub: "Chase the full-size bars", emoji: "🍫" },
  { id: "balanced", title: "Balanced", sub: "Candy vs. safety", emoji: "⚖️" },
  { id: "safety", title: "Safest", sub: "Lit, quiet streets", emoji: "🛡️" },
];

export function ControlPanel({
  input,
  loading,
  aiEnabled,
  onChange,
  onGenerate,
}: {
  input: PlannerInput;
  loading: boolean;
  aiEnabled: boolean;
  onChange: (patch: Partial<PlannerInput>) => void;
  onGenerate: () => void;
}) {
  const startIndex = Math.max(
    0,
    STARTS.findIndex(
      (preset) =>
        Math.abs(preset.start.lat - input.start.lat) < 0.0005 &&
        Math.abs(preset.start.lng - input.start.lng) < 0.0005,
    ),
  );

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg text-white">Plan the run</h2>
          <p className="mt-0.5 text-[11px] text-white/40">
            Demo neighborhood · Salem, MA · 64 doors
          </p>
        </div>
        <span className="chip">
          <span className={`h-1.5 w-1.5 rounded-full ${aiEnabled ? "bg-slime-400" : "bg-white/30"}`} />
          {aiEnabled ? "AI ordering" : "Local engine"}
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {/* Start */}
        <div>
          <label className="label" htmlFor="start">
            Start point
          </label>
          <div className="relative mt-1.5">
            <select
              id="start"
              className="field appearance-none pr-9"
              value={startIndex}
              onChange={(event) => {
                const preset = STARTS[Number(event.target.value)];
                onChange({ start: preset.start, startLabel: `${preset.label}, Salem MA` });
              }}
            >
              {STARTS.map((preset, index) => (
                <option key={preset.label} value={index}>
                  {preset.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/40">
              ▾
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-white/35">
            Fixed demo start points — no geocoding key required.
          </p>
        </div>

        {/* Time budget */}
        <div>
          <span className="label">Time budget</span>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5 rounded-xl border border-white/10 bg-midnight-900/60 p-1">
            {DURATIONS.map((minutes) => {
              const active = input.durationMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => onChange({ durationMinutes: minutes })}
                  className={`rounded-lg py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-pumpkin-500 text-midnight-950 shadow-[0_6px_18px_-8px_rgba(255,122,26,0.9)]"
                      : "text-white/55 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {minutes}m
                </button>
              );
            })}
          </div>
        </div>

        {/* Start time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="start-time">
              Start time
            </label>
            <select
              id="start-time"
              className="field mt-1.5 appearance-none"
              value={input.startTime}
              onChange={(event) => onChange({ startTime: event.target.value })}
            >
              {START_TIMES.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="age">
              Youngest kid
            </label>
            <select
              id="age"
              className="field mt-1.5 appearance-none"
              value={input.childAge}
              onChange={(event) => onChange({ childAge: Number(event.target.value) })}
            >
              {[4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((age) => (
                <option key={age} value={age}>
                  {age} years old
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Crew */}
        <div className="grid grid-cols-2 gap-3">
          <Stepper
            label="Kids"
            value={input.kids}
            min={1}
            max={6}
            onChange={(value) => onChange({ kids: value })}
          />
          <Stepper
            label="Adults"
            value={input.adults}
            min={0}
            max={6}
            onChange={(value) => onChange({ adults: value })}
          />
        </div>

        {/* Priority */}
        <div>
          <span className="label">Route priority</span>
          <div className="mt-1.5 space-y-1.5">
            {PRIORITIES.map((priority) => {
              const active = input.priority === priority.id;
              return (
                <button
                  key={priority.id}
                  type="button"
                  onClick={() => onChange({ priority: priority.id })}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                    active
                      ? "border-pumpkin-500/50 bg-pumpkin-500/10"
                      : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]"
                  }`}
                >
                  <span className="text-base leading-none">{priority.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-white">{priority.title}</span>
                    <span className="block truncate text-[11px] text-white/40">{priority.sub}</span>
                  </span>
                  <span
                    className={`h-3.5 w-3.5 rounded-full border ${
                      active ? "border-pumpkin-400 bg-pumpkin-400" : "border-white/25"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2">
          <Toggle
            label="Avoid porch stairs"
            hint="Stroller & wheelchair friendly"
            checked={input.avoidStairs}
            onChange={(checked) => onChange({ avoidStairs: checked })}
          />
          <Toggle
            label="Avoid busy streets"
            hint="Skip roads above 68 traffic exposure"
            checked={input.avoidBusyStreets}
            onChange={(checked) => onChange({ avoidBusyStreets: checked })}
          />
        </div>

        <button type="button" onClick={onGenerate} disabled={loading} className="btn-primary w-full py-3">
          {loading ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-midnight-950/30 border-t-midnight-950" />
              Brewing your route…
            </>
          ) : (
            <>
              <span aria-hidden>✨</span> Generate route
            </>
          )}
        </button>
      </div>
    </section>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="mt-1.5 flex items-center justify-between rounded-xl border border-white/12 bg-midnight-900/80 p-1">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid h-8 w-8 place-items-center rounded-lg text-lg text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          −
        </button>
        <span className="font-display text-lg tabular-nums text-white">{value}</span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-8 w-8 place-items-center rounded-lg text-lg text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          +
        </button>
      </div>
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-left transition hover:border-white/20"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-medium text-white/90">{label}</span>
        <span className="block truncate text-[11px] text-white/35">{hint}</span>
      </span>
      <span
        className={`relative h-5 w-9 flex-none rounded-full transition ${
          checked ? "bg-pumpkin-500" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}