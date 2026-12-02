export function SpookySky() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      {/* Moon with soft halo */}
      <div className="absolute -right-16 -top-24 h-[380px] w-[380px] animate-drift">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,241,214,0.32),rgba(255,190,122,0.10)_42%,transparent_68%)] blur-2xl" />
        <div className="absolute left-[38%] top-[34%] h-24 w-24 rounded-full bg-[#fff4dd]/90 shadow-[0_0_80px_35px_rgba(255,228,180,0.22)]" />
        <div className="absolute left-[46%] top-[38%] h-3 w-3 rounded-full bg-[#e9d4ad]/60" />
        <div className="absolute left-[52%] top-[50%] h-5 w-5 rounded-full bg-[#e9d4ad]/40" />
        <div className="absolute left-[41%] top-[54%] h-2 w-2 rounded-full bg-[#e9d4ad]/50" />
      </div>

      {/* Stars */}
      {[
        [8, 14, 2],
        [18, 32, 1.4],
        [27, 9, 1.8],
        [42, 22, 1.2],
        [55, 8, 2],
        [66, 30, 1.3],
        [74, 16, 1.6],
        [88, 40, 1.2],
        [12, 62, 1.4],
        [92, 70, 1.6],
        [34, 78, 1.2],
      ].map(([left, top, size], index) => (
        <span
          key={`${left}-${top}`}
          className="absolute rounded-full bg-white/70 animate-flicker"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: `${size}px`,
            height: `${size}px`,
            animationDelay: `${index * 0.7}s`,
          }}
        />
      ))}

      {/* Bats */}
      <svg
        className="absolute left-[6%] top-[18%] h-8 w-12 text-white/25 animate-floaty"
        viewBox="0 0 64 32"
        fill="currentColor"
      >
        <path d="M32 12c2.6-4.5 6.2-7.6 11-9.4-1.3 3.5-.6 6.1 1.9 8.3 2.8-3.9 6.5-6 10.9-6.6-2.4 3.1-3 6.5-1.9 9.6 3-2.3 6.3-3.2 10-2.9-4.6 2.9-8.4 6.2-11.4 9.9-3 3.7-6.8 6.2-11.5 7.4l-1.9.5c-1.2-1.4-2.2-2.9-3-4.5-.8-1.6-2.4-1.6-3.2 0-.8 1.6-1.8 3.1-3 4.5l-1.9-.5c-4.7-1.2-8.5-3.7-11.5-7.4C13.5 17.2 9.7 13.9 5.1 11c3.7-.3 7 .6 10 2.9 1.1-3.1.5-6.5-1.9-9.6 4.4.6 8.1 2.7 10.9 6.6 2.5-2.2 3.2-4.8 1.9-8.3C31.8 4.4 29.4 7.5 32 12z" />
      </svg>
      <svg
        className="absolute right-[14%] top-[26%] h-5 w-8 text-white/20 animate-floaty"
        style={{ animationDelay: "1.6s" }}
        viewBox="0 0 64 32"
        fill="currentColor"
      >
        <path d="M32 12c2.6-4.5 6.2-7.6 11-9.4-1.3 3.5-.6 6.1 1.9 8.3 2.8-3.9 6.5-6 10.9-6.6-2.4 3.1-3 6.5-1.9 9.6 3-2.3 6.3-3.2 10-2.9-4.6 2.9-8.4 6.2-11.4 9.9-3 3.7-6.8 6.2-11.5 7.4l-1.9.5c-1.2-1.4-2.2-2.9-3-4.5-.8-1.6-2.4-1.6-3.2 0-.8 1.6-1.8 3.1-3 4.5l-1.9-.5c-4.7-1.2-8.5-3.7-11.5-7.4C13.5 17.2 9.7 13.9 5.1 11c3.7-.3 7 .6 10 2.9 1.1-3.1.5-6.5-1.9-9.6 4.4.6 8.1 2.7 10.9 6.6 2.5-2.2 3.2-4.8 1.9-8.3C31.8 4.4 29.4 7.5 32 12z" />
      </svg>

      {/* Bottom fog */}
      <div className="absolute inset-x-0 bottom-0 h-56 bg-[radial-gradient(60%_100%_at_50%_100%,rgba(139,92,246,0.18),transparent_70%)] blur-xl" />
    </div>
  );
}