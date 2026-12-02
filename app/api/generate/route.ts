import { NextResponse } from "next/server";

import { planRoute, topCandidates } from "@/lib/planner";
import { aiEnabled, suggestRoute } from "@/lib/ai";
import type { PlannerInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { input?: Partial<PlannerInput>; useAi?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const input = body.input ?? {};
  const wantsAi = body.useAi !== false && aiEnabled();

  if (wantsAi) {
    try {
      const suggestion = await suggestRoute(input, topCandidates(input, 26));
      if (suggestion) {
        const plan = planRoute(input, {
          lockedOrder: suggestion.order,
          narrative: suggestion.narrative,
          engine: "ai",
        });
        if (suggestion.tips && suggestion.tips.length > 0) {
          plan.tips = [...suggestion.tips, ...plan.tips].slice(0, 5);
        }
        return NextResponse.json({ plan, ai: { used: true, costNote: suggestion.costNote ?? null } });
      }
    } catch {
      // fall through to the deterministic engine
    }
  }

  const plan = planRoute(input);
  return NextResponse.json({
    plan,
    ai: { used: false, reason: aiEnabled() ? "model-unavailable" : "no-api-key" },
  });
}