import type { LatLng } from "./types";

const EARTH_RADIUS_M = 6_371_000;

/** Great-circle distance in meters. */
export function distanceM(a: LatLng, b: LatLng): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function pathLengthM(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) total += distanceM(points[i - 1], points[i]);
  return total;
}

export function centroid(points: LatLng[]): LatLng {
  if (points.length === 0) return { lat: 0, lng: 0 };
  const sum = points.reduce(
    (acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }),
    { lat: 0, lng: 0 },
  );
  return { lat: sum.lat / points.length, lng: sum.lng / points.length };
}

export interface Projector {
  (point: LatLng): { x: number; y: number };
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number };
}

/**
 * Equirectangular projection into a viewBox with padding, preserving aspect
 * ratio so the fallback map never looks squashed.
 */
export function makeProjector(
  points: LatLng[],
  width: number,
  height: number,
  padding = 48,
): Projector {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const spanLat = Math.max(maxLat - minLat, 0.0012);
  const spanLng = Math.max(maxLng - minLng, 0.0012);
  const scale = Math.min(
    (width - padding * 2) / spanLng,
    (height - padding * 2) / spanLat,
  );
  const offsetX = (width - spanLng * scale) / 2;
  const offsetY = (height - spanLat * scale) / 2;

  const projector = ((point: LatLng) => ({
    x: offsetX + (point.lng - minLng) * scale,
    y: offsetY + (maxLat - point.lat) * scale,
  })) as Projector;
  projector.bounds = { minLat, maxLat, minLng, maxLng };
  return projector;
}

/** Deterministic string hash → 0..1 float. Keeps synthetic data stable. */
export function hash01(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

export function parseClock(value: string): number {
  const [h, m] = value.split(":").map((part) => Number.parseInt(part, 10));
  const hours = Number.isFinite(h) ? h : 18;
  const minutes = Number.isFinite(m) ? m : 0;
  return hours * 60 + minutes;
}

export function formatClock(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function decimalHour(totalMinutes: number): number {
  return (totalMinutes / 60) % 24;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round(value: number, digits = 0): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}