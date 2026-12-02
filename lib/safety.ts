import type { House, SafetyItem, SafetyReport, RouteStop } from "./types";
import { clamp } from "./geo";

export interface SafetyContext {
  /** Decimal hour, e.g. 19.5 */
  hour: number;
  kids: number;
  adults: number;
  avoidBusyStreets: boolean;
}

export interface HouseSafety {
  score: number;
  items: SafetyItem[];
}

function timeFactor(hour: number): { score: number; detail: string } {
  if (hour < 17.5) return { score: 88, detail: "Before the rush, still plenty of daylight" };
  if (hour < 18.5) return { score: 96, detail: "Golden hour — best visibility of the night" };
  if (hour < 19.5) return { score: 93, detail: "Peak trick-or-treat window, lots of neighbors out" };
  if (hour < 20.5) return { score: 84, detail: "After 19:30 visibility drops, keep reflectors on" };
  if (hour < 21.5) return { score: 70, detail: "Late window — porches start switching off" };
  return { score: 54, detail: "Past 21:30, most houses are dark and streets are empty" };
}

function supervisionFactor(ctx: SafetyContext): { score: number; detail: string } {
  const ratio = ctx.adults / Math.max(ctx.kids, 1);
  let score = 46 + Math.min(ratio, 2) * 26;
  let detail =
    ratio >= 1
      ? "One adult per child or better"
      : ratio >= 0.5
        ? "One adult covering two kids — keep them within arm's reach"
        : "Adult coverage is thin for this group size";

  if (ctx.kids > 3 && ratio < 0.5) {
    score -= 10;
    detail = "Large group with limited adult coverage";
  }
  return { score: Math.round(clamp(score, 20, 99)), detail };
}

export function evaluateHouse(house: House, ctx: SafetyContext): HouseSafety {
  const time = timeFactor(ctx.hour);
  const supervision = supervisionFactor(ctx);

  const lighting: SafetyItem = {
    key: "lighting",
    label: "Street lighting",
    score: Math.round(clamp(32 + house.lighting * 0.68, 25, 99)),
    weight: 0.22,
    detail: `${house.lighting}/100 lighting on ${house.block} block`,
  };

  const trafficPenalty = house.traffic * 0.78 + (ctx.avoidBusyStreets ? 8 : 0);
  const traffic: SafetyItem = {
    key: "traffic",
    label: "Traffic exposure",
    score: Math.round(clamp(100 - trafficPenalty, 12, 98)),
    weight: 0.22,
    detail:
      house.traffic > 65
        ? "Busy cut-through street — cross at the marked corner"
        : house.traffic > 40
          ? "Moderate traffic, hold hands at the curb"
          : "Quiet residential street",
  };

  const walkway: SafetyItem = {
    key: "walkway",
    label: "Sidewalk & path",
    score: house.sidewalk
      ? Math.round(clamp(92 - (house.stairs ? 12 : 0), 55, 98))
      : Math.round(clamp(60 - (house.stairs ? 10 : 0), 35, 80)),
    weight: 0.14,
    detail: house.stairs
      ? "Porch stairs at the door — not stroller or wheelchair friendly"
      : house.sidewalk
        ? "Continuous sidewalk right up to the porch"
        : "No sidewalk — walk single file on the shoulder",
  };

  const visibility: SafetyItem = {
    key: "visibility",
    label: "Porch visibility",
    score: Math.round(clamp(46 + house.decor * 9.4, 40, 98)),
    weight: 0.12,
    detail:
      house.decor >= 4
        ? "Bright, heavily decorated porch — easy to spot from the street"
        : house.decor >= 2
          ? "A few lights, visible from the sidewalk"
          : "Dim porch, bring a flashlight",
  };

  const supervisionItem: SafetyItem = {
    key: "supervision",
    label: "Adult supervision",
    score: supervision.score,
    weight: 0.18,
    detail: supervision.detail,
  };

  const timeItem: SafetyItem = {
    key: "time",
    label: "Time of night",
    score: time.score,
    weight: 0.12,
    detail: time.detail,
  };

  const items = [lighting, traffic, walkway, visibility, supervisionItem, timeItem];
  const score = Math.round(items.reduce((acc, item) => acc + item.score * item.weight, 0));

  return { score, items };
}

function grade(score: number): SafetyReport["grade"] {
  if (score >= 85) return "A";
  if (score >= 72) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function summarizeSafety(stops: RouteStop[], ctx: SafetyContext): SafetyReport {
  if (stops.length === 0) {
    return { score: 0, grade: "D", items: [], flags: ["No stops selected"] };
  }

  const perHouse = stops.map((stop) => evaluateHouse(stop.house, ctx));
  const keys: { key: string; label: string; weight: number }[] = [
    { key: "lighting", label: "Street lighting", weight: 0.22 },
    { key: "traffic", label: "Traffic exposure", weight: 0.22 },
    { key: "walkway", label: "Sidewalk & path", weight: 0.14 },
    { key: "visibility", label: "Porch visibility", weight: 0.12 },
    { key: "supervision", label: "Adult supervision", weight: 0.18 },
    { key: "time", label: "Time of night", weight: 0.12 },
  ];

  const items: SafetyItem[] = keys.map(({ key, label, weight }) => {
    const values = perHouse.map((house) => house.items.find((item) => item.key === key)!);
    const score = Math.round(values.reduce((acc, item) => acc + item.score, 0) / values.length);
    const strongest = values.reduce((best, item) => (item.score > best.score ? item : best), values[0]);
    return {
      key,
      label,
      score,
      weight,
      detail: strongest.detail,
    };
  });

  const average = items.reduce((acc, item) => acc + item.score * item.weight, 0);
  const weakest = Math.min(...perHouse.map((house) => house.score));
  const penalty = weakest < 55 ? (55 - weakest) * 0.55 : 0;
  const score = Math.round(clamp(average - penalty, 0, 100));

  const flags: string[] = [];
  if (ctx.adults < Math.ceil(ctx.kids / 2)) flags.push("Add one more adult for this group size");
  if (ctx.hour >= 20.5) flags.push("Late start — most porches go dark after 21:00");
  if (stops.some((stop) => !stop.house.sidewalk)) flags.push("Route includes a street with no sidewalk");
  if (stops.some((stop) => stop.house.stairs)) flags.push("Some porches have stairs");
  if (weakest < 55) flags.push("One stop scores below 55 — we kept it because it was unavoidable");

  return { score, grade: grade(score), items, flags };
}