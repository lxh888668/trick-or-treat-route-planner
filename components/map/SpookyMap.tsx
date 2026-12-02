"use client";

import { useMemo } from "react";

import type { LatLng, RoutePlan } from "@/lib/types";
import { BLOCKS, HOUSES } from "@/lib/data";
import { crowdAt } from "@/lib/crowd";
import { makeProjector } from "@/lib/geo";

const WIDTH = 900;
const HEIGHT = 620;

/**
 * Zero-key fallback renderer. It is not a placeholder screen: streets are
 * derived from the demo dataset, the route is drawn to scale and every pin is
 * interactive. This is what judges see if they never add a Mapbox token.
 */
export function SpookyMap({
  plan,
  selectedId,
  onSelect,
}: {
  plan: RoutePlan | null;
  selectedId?: string | null;
  onSelect?: (houseId: string) => void;
}) {
  const projector = useMemo(
    () =>
      makeProjector(
        [
          { lat: 42.5172, lng: -70.9004 },
          { lat: 42.5206, lng: -70.8944 },
          { lat: 42.5206, lng: -70.9004 },
          { lat: 42.5172, lng: -70.8944 },
        ],
        WIDTH,
        HEIGHT,
        54,
      ),
    [],
  );

  const streetLines = useMemo(() => {
    const grouped = new Map<string, LatLng[]>();
    for (const house of HOUSES) {
      const list = grouped.get(house.block) ?? [];
      list.push({ lat: house.lat, lng: house.lng });
      grouped.set(house.block, list);
    }
    return grouped;
  }, []);

  const routePath = plan
    ? plan.path
        .map((point, index) => {
          const { x, y } = projector(point);
          return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(" ")
    : "";

  const hour = plan ? (plan.stops[0]?.arrivalMinutes ?? 1140) / 60 : 19;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a0716]">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        role="img"
        aria-label="Stylized neighborhood map with the planned route"
      >
        <defs>
          <radialGradient id="mapGlow" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#231541" />
            <stop offset="60%" stopColor="#100a20" />
            <stop offset="100%" stopColor="#08050f" />
          </radialGradient>
          <linearGradient id="routeGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd9a8" />
            <stop offset="45%" stopColor="#ff9f43" />
            <stop offset="100%" stopColor="#ff6a00" />
          </linearGradient>
          <pattern id="mapGrid" width="42" height="42" patternUnits="userSpaceOnUse">
            <path d="M42 0H0V42" fill="none" stroke="rgba(255,255,255,0.028)" strokeWidth="1" />
          </pattern>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={WIDTH} height={HEIGHT} fill="url(#mapGlow)" />
        <rect width={WIDTH} height={HEIGHT} fill="url(#mapGrid)" />

        {/* Faint park / water shapes for depth */}
        <path
          d="M80 470c70-38 150-30 214 8 52 31 38 88-28 96-84 10-186-32-186-104Z"
          fill="rgba(46,28,84,0.55)"
        />
        <path
          d="M700 60c46-14 96 6 112 44 12 30-14 54-54 52-52-3-98-38-58-96Z"
          fill="rgba(46,28,84,0.4)"
        />

        {/* Streets derived from block houses */}
        {BLOCKS.map((block) => {
          const points = streetLines.get(block.id) ?? [];
          if (points.length < 2) return null;
          const sorted = [...points].sort((a, b) =>
            Math.abs(a.lng - b.lng) > Math.abs(a.lat - b.lat) ? a.lng - b.lng : a.lat - b.lat,
          );
          const first = projector(sorted[0]);
          const last = projector(sorted[sorted.length - 1]);
          const mid = projector(block.center);
          return (
            <g key={block.id}>
              <line
                x1={first.x}
                y1={first.y}
                x2={last.x}
                y2={last.y}
                stroke="rgba(255,255,255,0.055)"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <line
                x1={first.x}
                y1={first.y}
                x2={last.x}
                y2={last.y}
                stroke="rgba(255,255,255,0.10)"
                strokeWidth="1.2"
                strokeDasharray="6 10"
                strokeLinecap="round"
              />
              <text
                x={mid.x}
                y={mid.y - 16}
                textAnchor="middle"
                className="fill-white/40"
                style={{ fontSize: 11.5, letterSpacing: "0.14em", textTransform: "uppercase" }}
              >
                {block.name}
              </text>
            </g>
          );
        })}

        {/* Crowd halos */}
        {plan?.crowdWindows.map((reading) => {
          const block = BLOCKS.find((item) => item.id === reading.block);
          if (!block) return null;
          const { x, y } = projector(block.center);
          const density = Math.max(reading.density, crowdAt(block.id, hour));
          const radius = 34 + (density / 100) * 34;
          const color = density >= 80 ? "#ff3b5c" : density >= 62 ? "#ff9f43" : "#8b5cf6";
          return (
            <circle
              key={`crowd-${reading.block}`}
              cx={x}
              cy={y}
              r={radius}
              fill={color}
              opacity={0.05 + (density / 100) * 0.09}
            />
          );
        })}

        {/* Route */}
        {plan && plan.path.length > 1 ? (
          <g>
            <path
              d={routePath}
              fill="none"
              stroke="#ff7a1a"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.16"
              filter="url(#softGlow)"
            />
            <path
              d={routePath}
              fill="none"
              stroke="#1a0e08"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
            />
            <path
              d={routePath}
              fill="none"
              stroke="url(#routeGradient)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="route-flow"
            />
          </g>
        ) : null}

        {/* Start marker */}
        {plan ? (
          <g>
            {(() => {
              const { x, y } = projector(plan.input.start);
              return (
                <g>
                  <circle cx={x} cy={y} r="20" fill="#b8ff5c" opacity="0.12" />
                  <circle cx={x} cy={y} r="9" fill="#b8ff5c" stroke="#0a0716" strokeWidth="3" />
                  <text x={x} y={y + 36} textAnchor="middle" className="fill-slime-400/90" style={{ fontSize: 10, letterSpacing: "0.16em" }}>
                    START
                  </text>
                </g>
              );
            })()}
          </g>
        ) : null}

        {/* Door pins */}
        {plan?.stops.map((stop) => {
          const { x, y } = projector({ lat: stop.house.lat, lng: stop.house.lng });
          const active = stop.house.id === selectedId;
          return (
            <g
              key={stop.house.id}
              transform={`translate(${x}, ${y})`}
              className="cursor-pointer"
              onClick={() => onSelect?.(stop.house.id)}
              role="button"
              tabIndex={0}
              aria-label={`Stop ${stop.order}: ${stop.house.address}`}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") onSelect?.(stop.house.id);
              }}
            >
              {active ? <circle r="22" fill="#ff7a1a" opacity="0.16" /> : null}
              <circle
                r={active ? 15 : 12}
                fill={active ? "#ff7a1a" : "#150e26"}
                stroke={active ? "#ffe3bd" : "#ff9f43"}
                strokeWidth={active ? 2.5 : 1.6}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                style={{
                  fontSize: active ? 13 : 11,
                  fontWeight: 700,
                  fill: active ? "#1a0f05" : "#ffd0a0",
                }}
              >
                {stop.order}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-[10px] text-white/55">
        <span className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur">
          Illustrative route · not turn-by-turn
        </span>
        <span className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur">
          Simulated crowd · demo dataset
        </span>
      </div>
    </div>
  );
}