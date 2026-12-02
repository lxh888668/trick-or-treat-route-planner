import type { CrowdReading } from "./types";
import { BLOCKS, BLOCK_BY_ID } from "./data";
import { clamp, formatClock, hash01 } from "./geo";

/**
 * Crowd model. There is no live foot-traffic feed in a 4-day hackathon build,
 * so this is an explicitly-labeled simulation calibrated to typical
 * neighborhood rhythms (peak 18:45–19:30, tapering after 20:30).
 * The UI always shows a "simulated" badge — never fake live data.
 */
export function crowdAt(blockId: string, hour: number): number {
  const block = BLOCK_BY_ID[blockId];
  if (!block) return 50;
  const wave = Math.exp(-((hour - block.peakHour) ** 2) / 1.05);
  const ripple = Math.sin((hour + hash01(blockId + "-phase") * 3) * 4.1) * 4.5;
  return Math.round(clamp(block.popularity * (0.36 + 0.68 * wave) + ripple, 6, 98));
}

export function crowdTrend(blockId: string, hour: number): CrowdReading["trend"] {
  const now = crowdAt(blockId, hour);
  const later = crowdAt(blockId, hour + 0.18);
  if (later - now > 3) return "rising";
  if (now - later > 3) return "falling";
  return "steady";
}

export function crowdTip(blockId: string, density: number): string {
  const block = BLOCK_BY_ID[blockId];
  const peak = block ? formatClock(block.peakHour * 60) : "19:00";
  if (density >= 82) return `Porch queue is slammed. Peak is ${peak} — circle back after 20:15.`;
  if (density >= 66) return "Busy but moving. Skip the photo op and keep the line flowing.";
  if (density >= 48) return "Easy pace, good candy-to-wait ratio.";
  return "Quiet block — great for shy kids and quick exits.";
}

export function crowdReading(blockId: string, hour: number): CrowdReading {
  const block = BLOCK_BY_ID[blockId];
  const density = crowdAt(blockId, hour);
  return {
    block: blockId,
    name: block ? block.name : blockId,
    density,
    trend: crowdTrend(blockId, hour),
    tip: crowdTip(blockId, density),
  };
}

export function crowdReadings(hour: number, blockIds?: string[]): CrowdReading[] {
  const ids = blockIds ?? BLOCKS.map((block) => block.id);
  return ids
    .map((id) => crowdReading(id, hour))
    .sort((a, b) => b.density - a.density);
}

export function perfectWindow(blockId: string): string {
  const block = BLOCK_BY_ID[blockId];
  if (!block) return "18:45 – 19:30";
  const start = block.peakHour - 0.35;
  const end = block.peakHour + 0.5;
  return `${formatClock(start * 60)} – ${formatClock(end * 60)}`;
}

export function crowdLabel(density: number): string {
  if (density >= 82) return "Packed";
  if (density >= 66) return "Busy";
  if (density >= 48) return "Steady";
  return "Quiet";
}