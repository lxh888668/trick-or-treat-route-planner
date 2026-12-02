"use client";

import { useEffect, useMemo, useState } from "react";

import type { RoutePlan } from "@/lib/types";
import { buildShareText, buildShareUrl } from "@/lib/share";

export function ShareModal({
  open,
  plan,
  onClose,
}: {
  open: boolean;
  plan: RoutePlan | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState<"link" | "text" | null>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!open || !plan) return;
    setUrl(buildShareUrl(plan, window.location.origin));
    setCopied(null);
  }, [open, plan]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const summary = useMemo(() => (plan ? buildShareText(plan) : ""), [plan]);

  if (!open || !plan) return null;

  const copy = async (value: string, kind: "link" | "text") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 2200);
    } catch {
      const input = document.getElementById("share-link") as HTMLInputElement | null;
      input?.select();
    }
  };

  const nativeShare = async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({ title: "BooRoute plan", text: summary, url });
      } catch {
        // user cancelled — no-op
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Share this route"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-xl text-white">Share the route</h3>
            <p className="mt-1 text-[11.5px] leading-snug text-white/45">
              Anyone with the link gets the same doors, times and scores. No login, no app.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/12 text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-midnight-900/80 p-3">
          <p className="label">Share link</p>
          <input
            id="share-link"
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-1.5 w-full truncate bg-transparent font-mono text-[11px] text-pumpkin-200/90 outline-none"
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className="btn-primary" onClick={() => copy(url, "link")}>
            {copied === "link" ? "Copied ✓" : "Copy link"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => copy(summary, "text")}>
            {copied === "text" ? "Copied ✓" : "Copy summary"}
          </button>
        </div>

        {"share" in navigator ? (
          <button type="button" onClick={nativeShare} className="btn-ghost mt-2 w-full">
            Share via…
          </button>
        ) : null}

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <p className="label">Message preview</p>
          <pre className="mt-1.5 whitespace-pre-wrap font-sans text-[11.5px] leading-relaxed text-white/55">
            {summary}
          </pre>
        </div>

        <p className="mt-3 text-center text-[10px] text-white/25">
          Link encodes the plan intent — opening it regenerates identical doors and numbers.
        </p>
      </div>
    </div>
  );
}