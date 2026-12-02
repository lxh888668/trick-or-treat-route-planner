"use client";

import { useEffect, useRef, useState } from "react";
import "mapbox-gl/dist/mapbox-gl.css";

import { BLOCKS } from "@/lib/data";
import type { RoutePlan } from "@/lib/types";
import { SpookyMap } from "./SpookyMap";

/**
 * Real Mapbox renderer. Loaded only in the browser and only when a public
 * token exists; any failure falls back to the stylized SVG map instead of
 * showing a broken canvas.
 */
export default function MapboxCanvas({
  plan,
  token,
  selectedId,
  onSelect,
}: {
  plan: RoutePlan | null;
  token: string;
  selectedId?: string | null;
  onSelect?: (houseId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const onSelectRef = useRef(onSelect);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  onSelectRef.current = onSelect;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const mapboxgl = (await import("mapbox-gl")).default;
        if (cancelled || !containerRef.current) return;
        mapboxgl.accessToken = token;
        (window as any).__booroute_mapbox = mapboxgl;

        const map = new mapboxgl.Map({
          container: containerRef.current,
          style: "mapbox://styles/mapbox/dark-v11",
          center: plan ? [plan.input.start.lng, plan.input.start.lat] : [-70.8967, 42.5195],
          zoom: 15.2,
          attributionControl: false,
        });
        mapRef.current = map;
        map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

        map.on("error", (event: any) => {
          if (!map.isStyleLoaded() && event?.error) setFailed(true);
        });

        map.on("load", () => {
          if (cancelled) return;
          setReady(true);

          map.addSource("route", {
            type: "geojson",
            data: { type: "Feature", geometry: { type: "LineString", coordinates: [] }, properties: {} },
          });

          map.addLayer({
            id: "route-glow",
            type: "line",
            source: "route",
            paint: {
              "line-color": "#ff7a1a",
              "line-width": 18,
              "line-opacity": 0.18,
              "line-blur": 8,
            },
            layout: { "line-cap": "round", "line-join": "round" },
          });

          map.addLayer({
            id: "route-casing",
            type: "line",
            source: "route",
            paint: { "line-color": "#1a0e08", "line-width": 9, "line-opacity": 0.9 },
            layout: { "line-cap": "round", "line-join": "round" },
          });

          map.addLayer({
            id: "route-line",
            type: "line",
            source: "route",
            paint: {
              "line-color": "#ffb066",
              "line-width": 3.4,
              "line-dasharray": [2.2, 1.4],
            },
            layout: { "line-cap": "round", "line-join": "round" },
          });
        });
      } catch {
        setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function render(nextPlan: RoutePlan | null) {
    const map = mapRef.current;
    if (!map || !nextPlan) return;

    const coordinates = nextPlan.path.map((point) => [point.lng, point.lat]);
    const source = map.getSource("route");
    if (source) source.setData({ type: "Feature", geometry: { type: "LineString", coordinates }, properties: {} });

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Crowd halos (simulated) behind the pins.
    for (const block of BLOCKS) {
      const reading = nextPlan.crowdWindows.find((item) => item.block === block.id);
      if (!reading) continue;
      const color = reading.density >= 80 ? "#ff3b5c" : reading.density >= 62 ? "#ff9f43" : "#8b5cf6";
      const size = 70 + reading.density * 0.9;
      const halo = document.createElement("div");
      halo.style.cssText = `width:${size}px;height:${size}px;border-radius:9999px;pointer-events:none;background:radial-gradient(circle, ${color}30 0%, ${color}12 45%, transparent 72%);`;
      const marker = new (window as any).__booroute_mapbox.Marker({ element: halo, anchor: "center" })
        .setLngLat([block.center.lng, block.center.lat])
        .addTo(map);
      markersRef.current.push(marker);
    }

    nextPlan.stops.forEach((stop) => {
      const active = stop.house.id === selectedId;
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `Stop ${stop.order}: ${stop.house.address}`);
      el.textContent = String(stop.order);
      el.style.cssText = [
        "width:32px",
        "height:32px",
        "border-radius:9999px",
        `border:2px solid ${active ? "#ffe3bd" : "#ff9f43"}`,
        `background:${active ? "#ff7a1a" : "#150e26"}`,
        `color:${active ? "#1a0f05" : "#ffd0a0"}`,
        "font:700 12px/1 ui-sans-serif, system-ui",
        "cursor:pointer",
        "box-shadow:0 6px 18px rgba(0,0,0,0.55)",
        "transition:transform 160ms ease",
      ].join(";");
      el.onmouseenter = () => {
        el.style.transform = "scale(1.12)";
      };
      el.onmouseleave = () => {
        el.style.transform = "scale(1)";
      };
      el.onclick = () => onSelectRef.current?.(stop.house.id);

      const marker = new (window as any).__booroute_mapbox.Marker({ element: el, anchor: "center" })
        .setLngLat([stop.house.lng, stop.house.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });

    const startEl = document.createElement("div");
    startEl.style.cssText =
      "width:18px;height:18px;border-radius:9999px;background:#b8ff5c;border:4px solid #0a0716;box-shadow:0 0 0 6px rgba(184,255,92,0.18);";
    const startMarker = new (window as any).__booroute_mapbox.Marker({ element: startEl, anchor: "center" })
      .setLngLat([nextPlan.input.start.lng, nextPlan.input.start.lat])
      .addTo(map);
    markersRef.current.push(startMarker);

    const bounds = coordinates.reduce(
      (acc: any, coord: any) => acc.extend(coord),
      new (window as any).__booroute_mapbox.LngLatBounds(coordinates[0], coordinates[0]),
    );
    map.fitBounds(bounds, { padding: { top: 70, bottom: 70, left: 60, right: 60 }, duration: 700, maxZoom: 16.2 });
  }

  useEffect(() => {
    if (ready) render(plan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, selectedId, ready]);

  if (failed) {
    return <SpookyMap plan={plan} selectedId={selectedId} onSelect={onSelect} />;
  }

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      {!ready ? (
        <div className="absolute inset-0 grid place-items-center bg-[#0a0716]">
          <div className="flex items-center gap-3 text-xs text-white/50">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/20 border-t-pumpkin-400" />
            Loading Mapbox…
          </div>
        </div>
      ) : null}
    </div>
  );
}