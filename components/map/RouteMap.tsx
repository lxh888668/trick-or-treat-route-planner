"use client";

import dynamic from "next/dynamic";

import type { RoutePlan } from "@/lib/types";
import { SpookyMap } from "./SpookyMap";

const MapboxCanvas = dynamic(() => import("./MapboxCanvas"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-[#0a0716] text-xs text-white/40">
      Warming up the map…
    </div>
  ),
});

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

export function RouteMap({
  plan,
  selectedId,
  onSelect,
}: {
  plan: RoutePlan | null;
  selectedId?: string | null;
  onSelect?: (houseId: string) => void;
}) {
  if (!TOKEN) {
    return <SpookyMap plan={plan} selectedId={selectedId} onSelect={onSelect} />;
  }
  return (
    <MapboxCanvas plan={plan} token={TOKEN} selectedId={selectedId} onSelect={onSelect} />
  );
}