import { CheckCircle2, Clock, Flame, Sparkles } from 'lucide-react';

export function AnimatedFlame({
  active,
  size = 'lg',
  reducedMotion = false,
}: {
  active: boolean;
  size?: 'sm' | 'md' | 'lg';
  reducedMotion?: boolean;
}) {
  const dims = size === 'lg' ? 'h-14 w-14' : size === 'md' ? 'h-9 w-9' : 'h-5 w-5';
  const iconDims = size === 'lg' ? 'h-8 w-8' : size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';

  return (
    <div
      className={`relative mx-auto flex items-center justify-center rounded-2xl border transition ${dims} ${
        active
          ? 'border-amber-400/60 bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-rose-500/20 text-amber-300 shadow-[0_0_24px_-6px_rgba(251,146,60,0.65)]'
          : 'border-slate-700 bg-space-950 text-slate-500'
      } ${active && !reducedMotion ? 'lg-flame-pulse' : ''}`}
      aria-hidden="true"
    >
      <Flame className={`${iconDims} ${active ? 'fill-amber-400/40' : ''}`} />
    </div>
  );
}

export function AnimatedProgressRing({
  value,
  size = 56,
  strokeWidth = 5,
  color = '#22d3ee',
  label,
  sublabel,
  reducedMotion = false,
}: {
  value: number | null;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  sublabel?: string;
  reducedMotion?: boolean;
}) {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const clamped = value === null ? 0 : Math.max(0, Math.min(100, value));
  const dashOffset = c - (clamped / 100) * c;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="transparent"
          stroke="rgba(148,163,184,0.18)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="transparent"
          stroke={value === null ? '#475569' : color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={dashOffset}
          style={{
            transition: reducedMotion ? 'none' : 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] font-extrabold leading-none text-white">
          {label ?? (value === null ? '—' : `${Math.round(clamped)}%`)}
        </span>
        {sublabel && <span className="mt-0.5 text-[8px] leading-none text-slate-400">{sublabel}</span>}
      </div>
    </div>
  );
}

export function StudyTimerPill({
  formattedTime,
  isPaused,
}: {
  formattedTime: string;
  isPaused: boolean;
}) {
  return (
    <span
      title="Estimated active study time (pauses when tab is hidden or idle)"
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition ${
        isPaused
          ? 'border-slate-700 bg-space-900 text-slate-400'
          : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200'
      }`}
    >
      <Clock className="h-3.5 w-3.5" />
      <span>{isPaused ? `Paused · ${formattedTime}` : `Active · ${formattedTime}`}</span>
    </span>
  );
}

export function CheckmarkPop({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return (
    <span className={`inline-flex ${reducedMotion ? '' : 'lg-pop-in'}`} aria-hidden="true">
      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
    </span>
  );
}

export function LevelUpBanner({
  level,
  skillName,
  reducedMotion = false,
}: {
  level: string;
  skillName: string;
  reducedMotion?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-emerald-400/45 bg-gradient-to-r from-emerald-500/15 via-cyan-500/10 to-violet-500/15 px-4 py-3 text-xs text-emerald-100 ${
        reducedMotion ? '' : 'lg-pop-in'
      }`}
    >
      <Sparkles className="h-5 w-5 shrink-0 text-amber-300" />
      <div>
        <div className="font-bold text-white">Estimated Level Updated: {level}</div>
        <div className="text-emerald-100/90">
          Your saved evidence in {skillName} supports this preliminary estimate.
        </div>
      </div>
    </div>
  );
}
