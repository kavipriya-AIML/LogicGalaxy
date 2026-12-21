import type { RatioVisualData } from '../../types/visualization';

interface RatioDiagramProps {
  data: RatioVisualData;
  submitted?: boolean;
  correctSummary?: string;
}

export function RatioDiagram({ data, submitted = false, correctSummary }: RatioDiagramProps) {
  const maxVal = Math.max(1, ...data.groups.map((g) => g.count || 0));

  return (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
        {data.title ?? 'Ratio & Rate Diagram'}
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-800 bg-space-950/90 p-4">
        {data.groups.map((g, idx) => {
          const widthPct = g.unknown ? 36 : Math.max(10, (g.count / maxVal) * 100);
          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">{g.label}</span>
                <span className="font-mono font-bold text-white">
                  {g.rateLabel
                    ? g.rateLabel
                    : g.unknown
                    ? submitted && correctSummary
                      ? correctSummary
                      : '?'
                    : g.count}
                </span>
              </div>
              <div className="h-5 overflow-hidden rounded-lg bg-space-900">
                <div
                  className={`flex h-full items-center justify-end pr-2 text-[10px] font-bold text-white transition-all duration-300 ${
                    g.unknown && !submitted ? 'border border-dashed border-amber-400/70' : ''
                  }`}
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: g.unknown && !submitted ? '#334155' : g.color,
                  }}
                >
                  {g.unknown && !submitted ? '?' : ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {data.note && <p className="text-[11px] leading-relaxed text-slate-400">{data.note}</p>}
    </div>
  );
}
