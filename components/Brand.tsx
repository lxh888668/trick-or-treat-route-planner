import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-3">
      <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-pumpkin-400 to-pumpkin-600 shadow-glow">
        <svg viewBox="0 0 32 32" className="h-6 w-6 text-midnight-950" fill="currentColor" aria-hidden>
          <path d="M16 4.6c.9 1.5.8 2.8-.2 3.9 4.9.6 8.8 4.4 8.8 9.3 0 5.4-3.7 9.6-8.6 9.6-1.9 0-2.7-1.3-2.7-2.6v-3.9c0-1.3-.8-1.9-1.6-1.9s-1.6.6-1.6 1.9v3.9c0 1.3-.8 2.6-2.7 2.6C8.5 27.4 4.8 23.2 4.8 17.8c0-4.9 3.9-8.7 8.8-9.3-1-1.1-1.1-2.4-.2-3.9 1 1.2 1.4 2.4 1.1 3.6h3c-.3-1.2.1-2.4 1.1-3.6Z" />
          <path d="M12.6 15.1c-1.5 0-2.4 1.2-2.4 2.5s1 2.4 2.4 2.4 2.3-1.1 2.3-2.4-1-2.5-2.3-2.5Zm6.8 0c-1.5 0-2.4 1.2-2.4 2.5s1 2.4 2.4 2.4 2.4-1.1 2.4-2.4-1-2.5-2.4-2.5Z" fill="#0c0818" />
          <path d="M14.6 21.6c.4.9 1 1.3 1.7 1.3.7 0 1.3-.4 1.7-1.3" stroke="#0c0818" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </svg>
        <span className="absolute inset-0 rounded-2xl bg-pumpkin-400/40 blur-xl -z-10" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg tracking-tight text-white">
          Boo<span className="text-pumpkin-400">Route</span>
        </span>
        {!compact ? (
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
            Halloween route planner
          </span>
        ) : null}
      </span>
    </Link>
  );
}