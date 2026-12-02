import type {
  House,
  PlannerInput,
  RoutePlan,
  RouteStop,
  SafetyReport,
} from "./types";
import { HOUSES, HOUSE_BY_ID } from "./data";
import { clamp, distanceM, formatClock, parseClock, pathLengthM, round } from "./geo";
import { evaluateHouse, summarizeSafety } from "./safety";
import { buildCandyForecast, predictStopCandy } from "./candy";
import { crowdAt, crowdReadings, crowdTrend } from "./crowd";

const WALK_SPEED_M_PER_MIN = 58; // kids walk slower than the 4.2 km/h adult average
const DOOR_DWELL_MIN = 3.1;
const MIN_LEG_MIN = 0.7;
const BUFFER_MIN = 5;

const WEIGHTS: Record<
  PlannerInput["priority"],
  { candy: number; decor: number; safety: number; crowd: number }
> = {
  candy: { candy: 0.46, decor: 0.2, safety: 0.2, crowd: 0.14 },
  balanced: { candy: 0.28, decor: 0.16, safety: 0.36, crowd: 0.2 },
  safety: { candy: 0.18, decor: 0.1, safety: 0.56, crowd: 0.16 },
};

export function normalizeInput(raw: Partial<PlannerInput>): PlannerInput {
  return {
    start: raw.start ?? { lat: 42.51935, lng: -70.8972 },
    startLabel: raw.startLabel?.trim() || "Essex St & Orange St, Salem MA",
    durationMinutes: clamp(Math.round(raw.durationMinutes ?? 60), 20, 180),
    kids: clamp(Math.round(raw.kids ?? 2), 1, 6),
    adults: clamp(Math.round(raw.adults ?? 1), 0, 6),
    childAge: clamp(Math.round(raw.childAge ?? 8), 2, 16),
    priority: raw.priority ?? "balanced",
    avoidStairs: Boolean(raw.avoidStairs),
    avoidBusyStreets: Boolean(raw.avoidBusyStreets),
    startTime: /^\d{1,2}:\d{2}$/.test(raw.startTime ?? "") ? (raw.startTime as string) : "18:30",
  };
}

function houseValue(
  house: House,
  input: PlannerInput,
  hour: number,
  crowd: number,
): number {
  const safety = evaluateHouse(house, {
    hour,
    kids: input.kids,
    adults: input.adults,
    avoidBusyStreets: input.avoidBusyStreets,
  }).score;
  const weights = WEIGHTS[input.priority];
  const value =
    (house.candy / 5) * weights.candy +
    (house.decor / 5) * weights.decor +
    (safety / 100) * weights.safety +
    ((100 - crowd) / 100) * weights.crowd;
  return value * 100;
}

function buildCandidatePool(input: PlannerInput): House[] {
  const radius = 400 + input.durationMinutes * 5.2;
  return HOUSES.filter((house) => {
    if (distanceM(input.start, house) > radius) return false;
    if (input.avoidStairs && house.stairs) return false;
    if (input.avoidBusyStreets && house.traffic > 68) return false;
    return true;
  });
}

function routeDistance(start: { lat: number; lng: number }, houses: House[]): number {
  let total = 0;
  let previous = start;
  for (const house of houses) {
    total += distanceM(previous, house);
    previous = house;
  }
  return total;
}

function swapped(houses: House[], i: number, j: number): House[] {
  const next = houses.slice();
  let left = i;
  let right = j;
  while (left < right) {
    const tmp = next[left];
    next[left] = next[right];
    next[right] = tmp;
    left += 1;
    right -= 1;
  }
  return next;
}

function twoOpt(start: { lat: number; lng: number }, houses: House[]): House[] {
  if (houses.length < 4) return houses;
  let best = houses.slice();
  let bestCost = routeDistance(start, best);
  let improved = true;
  let guard = 0;

  while (improved && guard < 24) {
    improved = false;
    guard += 1;
    for (let i = 0; i < best.length - 1; i += 1) {
      for (let j = i + 1; j < best.length; j += 1) {
        const candidate = swapped(best, i, j);
        const cost = routeDistance(start, candidate);
        if (cost < bestCost - 0.5) {
          best = candidate;
          bestCost = cost;
          improved = true;
        }
      }
    }
  }

  return best;
}

function pickOrder(input: PlannerInput, candidates: House[]): House[] {
  const startMinutes = parseClock(input.startTime);
  const deadline = startMinutes + input.durationMinutes - BUFFER_MIN;
  const maxStops = clamp(
    Math.floor((input.durationMinutes - BUFFER_MIN) / (DOOR_DWELL_MIN + 2.1)),
    3,
    18,
  );

  const remaining = candidates.slice();
  const chosen: House[] = [];
  let cursor = startMinutes;
  let current = input.start;
  let lastBlock = "";

  while (chosen.length < maxStops && remaining.length > 0) {
    let bestIndex = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i += 1) {
      const house = remaining[i];
      const dist = distanceM(current, house);
      const legMinutes = Math.max(MIN_LEG_MIN, dist / WALK_SPEED_M_PER_MIN);
      if (cursor + legMinutes + DOOR_DWELL_MIN > deadline) continue;

      const hour = (cursor + legMinutes) / 60;
      const crowd = crowdAt(house.block, hour);
      const value = houseValue(house, input, hour, crowd);
      const proximity = 1 + dist / 340;
      const sameBlockBonus = house.block === lastBlock ? 1.12 : 1;
      const score = (value * sameBlockBonus) / proximity;

      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }

    if (bestIndex === -1) break;

    const next = remaining.splice(bestIndex, 1)[0];
    const legMinutes = Math.max(MIN_LEG_MIN, distanceM(current, next) / WALK_SPEED_M_PER_MIN);
    cursor += legMinutes + DOOR_DWELL_MIN;
    chosen.push(next);
    current = next;
    lastBlock = next.block;
  }

  return chosen;
}

function enforceBudget(input: PlannerInput, houses: House[]): House[] {
  const startMinutes = parseClock(input.startTime);
  const deadline = startMinutes + input.durationMinutes;
  const kept: House[] = [];
  let cursor = startMinutes;
  let current = input.start;

  for (const house of houses) {
    const legMinutes = Math.max(MIN_LEG_MIN, distanceM(current, house) / WALK_SPEED_M_PER_MIN);
    if (cursor + legMinutes + DOOR_DWELL_MIN > deadline) break;
    cursor += legMinutes + DOOR_DWELL_MIN;
    kept.push(house);
    current = house;
  }

  return kept;
}

function noteFor(house: House, crowd: number): string {
  const notes: string[] = [];
  if (house.candy >= 4 && house.decor >= 4) notes.push("Full-size bars reported here");
  if (crowd >= 80) notes.push("Long porch queue right now");
  if (house.traffic >= 70) notes.push("Busy street — cross at the corner");
  if (!house.sidewalk) notes.push("No sidewalk, walk single file");
  if (house.stairs) notes.push("Porch stairs");
  if (house.pet) notes.push(house.pet);
  if (notes.length === 0) notes.push(`${house.theme} · quick in and out`);
  return notes.slice(0, 2).join(" · ");
}

function buildStops(input: PlannerInput, houses: House[]): RouteStop[] {
  let cursor = parseClock(input.startTime);
  let current = input.start;
  const stops: RouteStop[] = [];

  houses.forEach((house, index) => {
    const dist = distanceM(current, house);
    const legMinutes = Math.max(MIN_LEG_MIN, dist / WALK_SPEED_M_PER_MIN);
    const arrivalMinutes = cursor + legMinutes;
    const hour = arrivalMinutes / 60;
    const crowd = crowdAt(house.block, hour);
    const candy = predictStopCandy(house, { hour, crowd, kids: input.kids });
    const safety = evaluateHouse(house, {
      hour,
      kids: input.kids,
      adults: input.adults,
      avoidBusyStreets: input.avoidBusyStreets,
    }).score;

    stops.push({
      house,
      order: index + 1,
      arrival: formatClock(arrivalMinutes),
      arrivalMinutes: Math.round(arrivalMinutes),
      legDistanceM: Math.round(dist),
      legMinutes: round(legMinutes, 1),
      expectedCandy: candy.total,
      candyLow: candy.low,
      candyHigh: candy.high,
      safety,
      crowd,
      crowdTrend: crowdTrend(house.block, hour),
      note: noteFor(house, crowd),
    });

    cursor = arrivalMinutes + DOOR_DWELL_MIN;
    current = house;
  });

  return stops;
}

function buildNarrative(
  input: PlannerInput,
  stops: RouteStop[],
  totals: { candy: number; safety: number; distanceM: number },
): string {
  if (stops.length === 0) {
    return "No houses matched those filters. Widen the walking budget or turn off the stair filter.";
  }

  const streets = [...new Set(stops.map((stop) => stop.house.block))];
  const lead = stops[0];
  const last = stops[stops.length - 1];
  const priorityLine =
    input.priority === "candy"
      ? "maximized candy yield"
      : input.priority === "safety"
        ? "prioritized lit, low-traffic porches"
        : "balanced candy against safety and wait times";

  return [
    `A ${stops.length}-door loop from ${input.startLabel}, ${input.startTime} to about ${last.arrival}.`,
    `We ${priorityLine}, kept walking under ${(totals.distanceM / 1000).toFixed(1)} km and routed through ${streets.length} streets.`,
    `Expect roughly ${Math.round(totals.candy)} pieces for ${input.kids} kid${input.kids > 1 ? "s" : ""}, with a safety score of ${totals.safety}/100.`,
    `Best stop: ${lead.house.address} at ${lead.arrival} — ${lead.note.toLowerCase()}.`,
  ].join(" ");
}

function buildTips(input: PlannerInput, stops: RouteStop[], safety: SafetyReport): string[] {
  const tips: string[] = [];

  if (safety.score < 72) {
    tips.push("Safety score is below B — add an adult or shift the start earlier to raise it.");
  }
  if (input.childAge <= 7) {
    tips.push("For under-8s, cap the night at 75 minutes; tired kids stop looking before they stop walking.");
  }
  if (input.startTime >= "20:30") {
    tips.push("Starting after 20:30 cuts candy yield by roughly a third — porches go dark fast.");
  }
  if (stops.some((stop) => stop.house.traffic >= 70)) {
    tips.push("Two crossings on this loop are on busy streets. Use the marked corners and reflective tape.");
  }
  tips.push("Sort the haul at the door: choke hazards for under-4s, allergens per kid, then ration to 2–3 pieces tonight.");
  tips.push("Screenshot the share link before you leave — cell service gets spotty on crowded blocks.");

  return tips.slice(0, 5);
}

export interface PlanOptions {
  lockedOrder?: string[];
  narrative?: string;
  engine?: "ai" | "heuristic";
  costInsight?: string;
}

export function planRoute(rawInput: Partial<PlannerInput>, options: PlanOptions = {}): RoutePlan {
  const input = normalizeInput(rawInput);
  const candidates = buildCandidatePool(input);

  let houses: House[];

  if (options.lockedOrder && options.lockedOrder.length > 0) {
    houses = options.lockedOrder
      .map((id) => HOUSE_BY_ID[id])
      .filter((house): house is House => Boolean(house))
      .slice(0, 20);
    houses = enforceBudget(input, houses);
  } else {
    const picked = pickOrder(input, candidates);
    houses = enforceBudget(input, twoOpt(input.start, picked));
  }

  const stops = buildStops(input, houses);
  const startMinutes = parseClock(input.startTime);
  const midHour = stops.length
    ? (startMinutes + stops[stops.length - 1].arrivalMinutes) / 2 / 60
    : startMinutes / 60;

  const safety = summarizeSafety(stops, {
    hour: midHour,
    kids: input.kids,
    adults: input.adults,
    avoidBusyStreets: input.avoidBusyStreets,
  });

  const path = [input.start, ...stops.map((stop) => ({ lat: stop.house.lat, lng: stop.house.lng }))];
  const distanceMTotal = Math.round(pathLengthM(path));
  const candyTotal = stops.reduce((acc, stop) => acc + stop.expectedCandy, 0);
  const candyLow = stops.reduce((acc, stop) => acc + stop.candyLow, 0);
  const candyHigh = stops.reduce((acc, stop) => acc + stop.candyHigh, 0);
  const crowdAvg = stops.length
    ? Math.round(stops.reduce((acc, stop) => acc + stop.crowd, 0) / stops.length)
    : 0;

  const totals = {
    distanceM: distanceMTotal,
    walkMinutes: Math.round(distanceMTotal / WALK_SPEED_M_PER_MIN),
    stops: stops.length,
    candy: round(candyTotal, 0),
    candyLow: Math.round(candyLow),
    candyHigh: Math.round(candyHigh),
    calories: Math.round(candyTotal * 24),
    sugarGrams: Math.round(candyTotal * 3.6),
    safety: safety.score,
    crowd: crowdAvg,
  };

  const narrative =
    options.narrative?.trim() || buildNarrative(input, stops, totals);

  return {
    version: 1,
    createdAt: new Date().toISOString(),
    input,
    stops,
    path,
    totals,
    safety,
    candyForecast: buildCandyForecast(stops, input.kids),
    crowdWindows: crowdReadings(
      midHour,
      [...new Set(stops.map((stop) => stop.house.block))].slice(0, 8),
    ),
    narrative,
    tips: buildTips(input, stops, safety),
    engine: options.engine ?? "heuristic",
  };
}

export function topCandidates(input: Partial<PlannerInput>, limit = 24): House[] {
  const normalized = normalizeInput(input);
  const hour = parseClock(normalized.startTime) / 60;
  return buildCandidatePool(normalized)
    .map((house) => ({
      house,
      value: houseValue(house, normalized, hour, crowdAt(house.block, hour + 0.5)),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
    .map((entry) => entry.house);
}