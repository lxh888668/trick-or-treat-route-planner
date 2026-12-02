import type { Metadata } from "next";
import Link from "next/link";

import { SharedView } from "@/components/planner/SharedView";
import { planRoute } from "@/lib/planner";
import { decodePlan } from "@/lib/share";

export const metadata: Metadata = {
  title: "Shared route — BooRoute",
};

export default async function SharedRoutePage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string }>;
}) {
  const params = await searchParams;
  const intent = params.d ? decodePlan(params.d) : null;
  const plan = intent ? { ...planRoute(intent.input, { lockedOrder: intent.order }), shared: true } : null;

  if (!plan || plan.stops.length === 0) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-pumpkin-500/15 text-2xl">
            🎃
          </div>
          <h1 className="font-display text-2xl text-white">This route link is broken</h1>
          <p className="mt-2 text-sm leading-relaxed text-white/50">
            The share code is incomplete or from an older version. Ask your friend to resend it, or
            build a fresh route in about 20 seconds.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href="/" className="btn-ghost px-4 py-2 text-sm">
              Home
            </Link>
            <Link href="/planner" className="btn-primary px-4 py-2 text-sm">
              Plan a route
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <SharedView plan={plan} />;
}