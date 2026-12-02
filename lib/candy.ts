import type { CandyForecast, House, RouteStop } from "./types";
import { clamp, hash01, round } from "./geo";

export const CANDY_META: Record<string, { emoji: string; label: string }> = {
  chocolate: { emoji: "🍫", label: "Chocolate" },
  gummy: { emoji: "🐻", label: "Gummies" },
  lollipop: { emoji: "🍭", label: "Lollipops" },
  sour: { emoji: "🍬", label: "Sour candy" },
  "hard candy": { emoji: "🧡", label: "Hard candy" },
  cookies: { emoji: "🍪", label: "Cookies" },
  "bubble gum": { emoji: "🫧", label: "Bubble gum" },
};

export function timeMultiplier(hour: number): number {
  if (hour < 17.5) return 0.82;
  if (hour < 18.5) return 0.95;
  if (hour < 19.5) return 1.08;
  if (hour < 20.5) return 0.92;
  if (hour < 21.5) return 0.62;
  return 0.38;
}

export function predictStopCandy(
  house: House,
  ctx: { hour: number; crowd: number; kids: number },
): { perKid: number; total: number; low: number; high: number } {
  const decorMult = 0.78 + house.decor * 0.11;
  const generosityMult = 0.72 + house.candy * 0.14;
  const crowdMult = 1 - (ctx.crowd / 100) * 0.22;
  const jitter = 0.88 + hash01(`${house.id}-candy-roll`) * 0.24;

  const perKid = clamp(
    2.0 * decorMult * generosityMult * timeMultiplier(ctx.hour) * crowdMult * jitter,
    0.4,
    6.2,
  );
  const total = perKid * Math.max(1, ctx.kids);

  return {
    perKid: round(perKid, 1),
    total: round(total, 1),
    low: round(total * 0.76, 0),
    high: round(total * 1.28, 0),
  };
}

export function buildCandyForecast(stops: RouteStop[], kids: number): CandyForecast {
  const typeWeights = new Map<string, number>();
  let chocolateHouses = 0;
  let premiumHouses = 0;
  let best: RouteStop | null = null;

  for (const stop of stops) {
    for (const treat of stop.house.treats) {
      const weight = 1 + stop.house.candy * 0.18;
      typeWeights.set(treat, (typeWeights.get(treat) ?? 0) + weight);
    }
    if (stop.house.treats.includes("chocolate")) chocolateHouses += 1;
    if (stop.house.candy >= 4 && stop.house.decor >= 4) premiumHouses += 1;
    if (!best || stop.expectedCandy > best.expectedCandy) best = stop;
  }

  const totalWeight = [...typeWeights.values()].reduce((acc, value) => acc + value, 0) || 1;
  const byType = [...typeWeights.entries()]
    .map(([type, weight]) => ({
      type: CANDY_META[type]?.label ?? type,
      pct: Math.round((weight / totalWeight) * 100),
      emoji: CANDY_META[type]?.emoji ?? "🍬",
    }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 6);

  // Normalize rounding drift so the bars add up to ~100%.
  const drift = 100 - byType.reduce((acc, item) => acc + item.pct, 0);
  if (byType.length > 0) byType[0].pct += drift;

  const chocolatePct = stops.length ? Math.round((chocolateHouses / stops.length) * 100) : 0;
  const premiumChance = stops.length
    ? Math.round(clamp(18 + (premiumHouses / stops.length) * 62, 18, 92))
    : 0;

  return {
    byType,
    premiumChance,
    chocolatePct,
    bestStopId: best ? best.house.id : null,
    reeseChance: stops.length ? Math.round(clamp(8 + chocolatePct * 0.42, 8, 64)) : 0,
  };
}