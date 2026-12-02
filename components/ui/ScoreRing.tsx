"use client";

import { useId } from "react";

const COLORS: Record<string, [string, string]> = {
  A: ["#d8ff9a", "#6fdc4a"],
  B: ["#ffd9a0", "#ff9f43"],
  C: ["#ffb08a", "#ff6a3d"],
  D: ["#ff9aa8", "#ff3b5c"],
};

export function ScoreRing({
  score,
  grade,
  size = 132,
  caption = "Safety",
}: {
  score: number;
  grade: string;
  size?: number;
  caption?: string;
}) {
  const gradientId = useId().replace(/:/g, "");
  const stroke = size >= 110 ? 9 : 6;
  const radius = size / 2 - stroke - 2;
  const circumference = 2 * Math.PI * radius;
  const dash = Math.max(2, (Math.min(100, Math.max(0, score)) / 100) * circumference);
  const [from, to] = COLORS[grade] ?? COLORS.B;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{ transition: "stroke-dasharray 700ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-white" style={{ fontSize: size * 0.3, lineHeight: 1 }}>
          {Math.round(score)}
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
          {caption}
        </span>
        <span
          className="mt-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
          style={{ background: `${to}22`, color: from }}
        >
          GRADE {grade}
        </span>
      </div>
    </div>
  );
}

export function scoreTone(score: number): { text: string; bg: string; border: string; label: string } {
  if (score >= 85) return { text: "text-slime-400", bg: "bg-slime-400/10", border: "border-slime-400/30", label: "Safe" };
  if (score >= 72) return { text: "text-pumpkin-300", bg: "bg-pumpkin-400/10", border: "border-pumpkin-400/30", label: "OK" };
  if (score >= 60) return { text: "text-orange-300", bg: "bg-orange-400/10", border: "border-orange-400/30", label: "Caution" };
  return { text: "text-blood-500", bg: "bg-blood-500/10", border: "border-blood-500/30", label: "Risky" };
}