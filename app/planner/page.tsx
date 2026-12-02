import type { Metadata } from "next";

import { PlannerShell } from "@/components/planner/PlannerShell";
import { aiEnabled } from "@/lib/ai";

export const metadata: Metadata = {
  title: "BooRoute planner — safer trick-or-treat routes",
  description:
    "Set your crew, time budget and priorities. BooRoute orders the doors, scores safety, forecasts candy and flags crowded blocks.",
};

export default function PlannerPage() {
  return <PlannerShell aiEnabled={aiEnabled()} />;
}