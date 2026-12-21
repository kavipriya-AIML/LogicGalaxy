export function Logo({ size = 34 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
        <defs>
          <radialGradient id="lg-planet" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="60%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#312e81" />
          </radialGradient>
          <linearGradient id="lg-ring" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="16" fill="url(#lg-planet)" />
        <ellipse
          cx="32"
          cy="32"
          rx="27"
          ry="8.5"
          transform="rotate(-22 32 32)"
          fill="none"
          stroke="url(#lg-ring)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="51" cy="20" r="3" fill="#22d3ee" />
      </svg>
      <div className="leading-tight">
        <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-violet-300 bg-clip-text text-lg font-bold tracking-tight text-transparent">
          LogicGalaxy
        </span>
        <span className="hidden text-[10px] font-medium uppercase tracking-widest text-slate-400 sm:block">
          Explore · Code · Evolve
        </span>
      </div>
    </div>
  );
}
