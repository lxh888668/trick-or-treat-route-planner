/**
 * Shared domain model for BooRoute.
 * Everything here is plain data so it can cross the server/client boundary
 * and be serialized into a share link.
 */

export type LatLng = {
  lat: number;
  lng: number;
};

export type RoutePriority = "candy" | "balanced" | "safety";

export type BlockId = string;

export interface House extends LatLng {
  id: string;
  address: string;
  block: BlockId;
  /** Decoration effort 1–5 */
  decor: number;
  /** Treat generosity 1–5 */
  candy: number;
  /** Street lighting 0–100 */
  lighting: number;
  /** Traffic exposure 0–100 */
  traffic: number;
  sidewalk: boolean;
  stairs: boolean;
  theme: string;
  pet: string | null;
  treats: string[];
}

export interface Block {
  id: BlockId;
  name: string;
  /** Relative popularity 0–100 */
  popularity: number;
  /** Reported "porch busiest at" hour, 24h float */
  peakHour: number;
  center: LatLng;
}

export interface PlannerInput {
  start: LatLng;
  startLabel: string;
  /** Total door-to-door budget in minutes */
  durationMinutes: number;
  kids: number;
  adults: number;
  childAge: number;
  priority: RoutePriority;
  avoidStairs: boolean;
  avoidBusyStreets: boolean;
  /** "18:30" */
  startTime: string;
}

export interface CandyForecast {
  byType: { type: string; pct: number; emoji: string }[];
  premiumChance: number;
  chocolatePct: number;
  bestStopId: string | null;
  reeseChance: number;
}

export interface SafetyItem {
  key: string;
  label: string;
  /** 0–100 */
  score: number;
  weight: number;
  detail: string;
}

export interface SafetyReport {
  score: number;
  grade: "A" | "B" | "C" | "D";
  items: SafetyItem[];
  flags: string[];
}

export interface RouteStop {
  house: House;
  order: number;
  arrival: string;
  arrivalMinutes: number;
  legDistanceM: number;
  legMinutes: number;
  expectedCandy: number;
  candyLow: number;
  candyHigh: number;
  safety: number;
  crowd: number;
  crowdTrend: "rising" | "falling" | "steady";
  note: string;
}

export interface CrowdReading {
  block: string;
  name: string;
  density: number;
  trend: "rising" | "falling" | "steady";
  tip: string;
}

export interface RouteTotals {
  distanceM: number;
  walkMinutes: number;
  stops: number;
  candy: number;
  candyLow: number;
  candyHigh: number;
  calories: number;
  sugarGrams: number;
  safety: number;
  crowd: number;
}

export interface RoutePlan {
  version: 1;
  createdAt: string;
  input: PlannerInput;
  stops: RouteStop[];
  path: LatLng[];
  totals: RouteTotals;
  safety: SafetyReport;
  candyForecast: CandyForecast;
  crowdWindows: CrowdReading[];
  narrative: string;
  tips: string[];
  engine: "ai" | "heuristic";
  /** Present when the plan came from a share link */
  shared?: boolean;
}