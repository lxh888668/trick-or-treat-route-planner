import type { PlannerInput, RoutePlan } from "./types";
import { round } from "./geo";

/**
 * Share links carry the *intent*, not the rendered plan: start, budget,
 * constraints and the door order. The route is regenerated deterministically
 * on the other side, which keeps URLs short (~300 chars) and guarantees the
 * recipient sees the same doors and the same numbers.
 */

type SharePayload = {
  v: 1;
  s: [number, number];
  l: string;
  d: number;
  k: number;
  a: number;
  g: number;
  p: PlannerInput["priority"];
  as: 0 | 1;
  ab: 0 | 1;
  t: string;
  o: string[];
};

export interface SharedIntent {
  input: Partial<PlannerInput>;
  order: string[];
}

function base64UrlEncode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(token: string): string {
  const padded = token.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodePlan(plan: RoutePlan): string {
  const payload: SharePayload = {
    v: 1,
    s: [round(plan.input.start.lat, 5), round(plan.input.start.lng, 5)],
    l: plan.input.startLabel,
    d: plan.input.durationMinutes,
    k: plan.input.kids,
    a: plan.input.adults,
    g: plan.input.childAge,
    p: plan.input.priority,
    as: plan.input.avoidStairs ? 1 : 0,
    ab: plan.input.avoidBusyStreets ? 1 : 0,
    t: plan.input.startTime,
    o: plan.stops.map((stop) => stop.house.id),
  };
  return base64UrlEncode(JSON.stringify(payload));
}

export function decodePlan(token: string): SharedIntent | null {
  try {
    const parsed = JSON.parse(base64UrlDecode(token)) as SharePayload;
    if (parsed.v !== 1 || !Array.isArray(parsed.s) || !Array.isArray(parsed.o)) return null;
    return {
      input: {
        start: { lat: parsed.s[0], lng: parsed.s[1] },
        startLabel: parsed.l,
        durationMinutes: parsed.d,
        kids: parsed.k,
        adults: parsed.a,
        childAge: parsed.g,
        priority: parsed.p,
        avoidStairs: parsed.as === 1,
        avoidBusyStreets: parsed.ab === 1,
        startTime: parsed.t,
      },
      order: parsed.o,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(plan: RoutePlan, origin: string): string {
  return `${origin}/r?d=${encodePlan(plan)}`;
}

export function buildShareText(plan: RoutePlan): string {
  const first = plan.stops[0];
  const last = plan.stops[plan.stops.length - 1];
  if (!first || !last) return "BooRoute plan";
  return [
    `BooRoute: ${plan.totals.stops} doors, ${plan.input.startTime}–${last.arrival}`,
    `~${plan.totals.candy} candies · safety ${plan.totals.safety}/100 · ${(plan.totals.distanceM / 1000).toFixed(1)} km`,
    `Start: ${plan.input.startLabel}`,
  ].join("\n");
}