export function StatCard({
  label,
  value,
  unit,
  hint,
  accent = "text-white",
}: {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  accent?: string;
}) {
  return (
    <div className="card-tight px-3.5 py-3">
      <p className="label">{label}</p>
      <p className={`mt-1.5 font-display text-2xl leading-none ${accent}`}>
        {value}
        {unit ? <span className="ml-0.5 text-xs font-sans font-medium text-white/45">{unit}</span> : null}
      </p>
      {hint ? <p className="mt-1.5 text-[11px] leading-snug text-white/40">{hint}</p> : null}
    </div>
  );
}

export function Meter({
  label,
  value,
  max = 100,
  tone = "pumpkin",
}: {
  label?: string;
  value: number;
  max?: number;
  tone?: "pumpkin" | "tox" | "slime" | "blood";
}) {
  const pct = Math.max(3, Math.min(100, (value / max) * 100));
  const tones: Record<string, string> = {
    pumpkin: "from-pumpkin-500 to-pumpkin-300",
    tox: "from-tox-600 to-tox-300",
    slime: "from-lime-600 to-slime-400",
    blood: "from-red-700 to-blood-500",
  };
  return (
    <div>
      {label ? (
        <div className="mb-1 flex items-center justify-between text-[11px] text-white/50">
          <span>{label}</span>
          <span className="tabular-nums text-white/70">{Math.round(value)}</span>
        </div>
      ) : null}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
        <div
          className={`bar-grow h-full rounded-full bg-gradient-to-r ${tones[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}