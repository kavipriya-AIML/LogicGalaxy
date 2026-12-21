import type { BudgetVisualData } from '../../types/visualization';

interface BudgetChartProps {
  data: BudgetVisualData;
  submitted?: boolean;
  correctSummary?: string;
}

export function BudgetChart({ data, submitted = false, correctSummary }: BudgetChartProps) {
  const total = data.totalValue || 1;
  const knownTotal = data.segments.reduce((sum, seg) => {
    if (seg.isUnknown) return sum;
    if (typeof seg.value === 'number') return sum + seg.value;
    if (typeof seg.percent === 'number') return sum + (seg.percent / 100) * total;
    return sum;
  }, 0);
  const unknownCount = Math.max(1, data.segments.filter((s) => s.isUnknown).length);
  const unknownShareEach = Math.max(0, total - knownTotal) / unknownCount;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {data.totalLabel}
        </span>
        <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-100">
          {data.totalValue.toLocaleString()} {data.unit ?? ''}
        </span>
      </div>

      {/* Stacked visual allocation bar (uses generic neutral share for unknown before submission) */}
      <div className="flex h-10 overflow-hidden rounded-xl border border-slate-700 bg-space-950">
        {data.segments.map((seg, idx) => {
          const segValue = seg.isUnknown
            ? unknownShareEach
            : typeof seg.value === 'number'
            ? seg.value
            : typeof seg.percent === 'number'
            ? (seg.percent / 100) * total
            : total / data.segments.length;
          const pct = Math.max(8, (segValue / total) * 100);
          return (
            <div
              key={idx}
              className={`flex items-center justify-center border-r border-space-950/60 px-1 text-[10px] font-bold text-white last:border-r-0 ${
                seg.isUnknown ? 'bg-stripes opacity-85' : ''
              }`}
              style={{
                width: `${pct}%`,
                backgroundColor: seg.isUnknown && !submitted ? '#1e293b' : seg.color,
              }}
              title={seg.label}
            >
              <span className="truncate">{seg.isUnknown && !submitted ? '?' : seg.label.split(' ')[0]}</span>
            </div>
          );
        })}
      </div>

      <div className="space-y-2">
        {data.segments.map((seg, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-space-950/80 px-3 py-2 text-xs"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: seg.isUnknown && !submitted ? '#475569' : seg.color }}
              />
              <span className="font-medium text-slate-200">{seg.label}</span>
            </div>
            <span className="font-mono font-bold text-white">
              {seg.isUnknown
                ? submitted && correctSummary
                  ? `${correctSummary} ${data.unit ?? ''}`.trim()
                  : '?'
                : seg.amountLabel}
            </span>
          </div>
        ))}
      </div>

      {data.note && (
        <p className="text-[11px] leading-relaxed text-slate-400">{data.note}</p>
      )}
    </div>
  );
}
