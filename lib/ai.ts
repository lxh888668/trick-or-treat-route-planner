import "server-only";

import type { House, PlannerInput } from "./types";
import { normalizeInput } from "./planner";

export interface AiSuggestion {
  order: string[];
  narrative?: string;
  tips?: string[];
  costNote?: string;
}

const SYSTEM_PROMPT = `You are BooRoute, a neighborhood safety planner for families on Halloween night.
You receive a start point, a time budget, kid/adult counts and a shortlist of houses.
Your job: choose a walking order that respects the time budget, avoids long backtracks,
and matches the requested priority (candy = yield, safety = lit/low-traffic, balanced).
Rules:
- Only use house IDs from the shortlist. Never invent houses.
- Keep the list to at most the provided maxStops; fewer is fine if the budget is tight.
- Assume 3 minutes per door and about 58 m/min walking speed with kids.
- Be honest about risk. Never claim a street is safe when traffic data says otherwise.
Return JSON only, matching:
{"order":["id",...],"narrative":"<=70 words, warm but factual","tips":["<=5 short actionable tips"],"costNote":"<=20 words on the tradeoff you made"}`;

export function aiEnabled(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function suggestRoute(
  rawInput: Partial<PlannerInput>,
  candidates: House[],
): Promise<AiSuggestion | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || candidates.length === 0) return null;

  const input = normalizeInput(rawInput);
  const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const maxStops = Math.max(3, Math.min(16, Math.floor(input.durationMinutes / 6)));

  const shortlist = candidates.slice(0, 26).map((house) => ({
    id: house.id,
    address: house.address,
    block: house.block,
    decor: house.decor,
    candy: house.candy,
    lighting: house.lighting,
    traffic: house.traffic,
    sidewalk: house.sidewalk,
    stairs: house.stairs,
  }));

  const userPrompt = [
    `Start: ${input.startLabel} (${input.start.lat.toFixed(5)}, ${input.start.lng.toFixed(5)})`,
    `Start time: ${input.startTime}. Budget: ${input.durationMinutes} minutes door-to-door.`,
    `Group: ${input.kids} kid(s) age ${input.childAge}, ${input.adults} adult(s).`,
    `Priority: ${input.priority}. Avoid stairs: ${input.avoidStairs}. Avoid busy streets: ${input.avoidBusyStreets}.`,
    `Max stops: ${maxStops}.`,
    `Shortlist JSON: ${JSON.stringify(shortlist)}`,
  ].join("\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        max_tokens: 700,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content) as Partial<AiSuggestion>;
    const allowed = new Set(candidates.map((house) => house.id));
    const order = Array.isArray(parsed.order)
      ? parsed.order.filter((id): id is string => typeof id === "string" && allowed.has(id))
      : [];

    if (order.length < 3) return null;

    return {
      order: order.slice(0, maxStops),
      narrative: typeof parsed.narrative === "string" ? parsed.narrative.slice(0, 400) : undefined,
      tips: Array.isArray(parsed.tips)
        ? parsed.tips.filter((tip): tip is string => typeof tip === "string").slice(0, 5)
        : undefined,
      costNote: typeof parsed.costNote === "string" ? parsed.costNote.slice(0, 120) : undefined,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}