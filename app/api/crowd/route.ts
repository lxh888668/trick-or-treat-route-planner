import { NextResponse } from "next/server";

import { crowdReadings } from "@/lib/crowd";
import { clamp, parseClock } from "@/lib/geo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const hourParam = Number.parseFloat(url.searchParams.get("hour") ?? "");
  const clock = url.searchParams.get("time");
  const hour = Number.isFinite(hourParam)
    ? hourParam
    : clock
      ? parseClock(clock) / 60
      : 19;

  const readings = crowdReadings(clamp(hour, 16, 24));
  return NextResponse.json({
    hour: Math.round(hour * 100) / 100,
    simulated: true,
    readings,
  });
}