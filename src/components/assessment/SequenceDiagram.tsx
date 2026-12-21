import { ArrowRight } from 'lucide-react';
import type { SequenceVisualData } from '../../types/visualization';

interface SequenceDiagramProps {
  data: SequenceVisualData;
  submitted?: boolean;
  correctSummary?: string;
}

export function SequenceDiagram({ data, submitted = false, correctSummary }: SequenceDiagramProps) {
  return (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
        {data.caption ?? 'Pattern Sequence'}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-space-950/90 p-4">
        {data.items.map((item, idx) => {
          const isMissing = Boolean(item.isMissing);
          const display = isMissing && submitted && correctSummary ? correctSummary : item.label;
          const borderColor = isMissing
            ? submitted
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
              : 'border-amber-400 bg-amber-500/15 text-amber-200 border-dashed'
            : 'border-slate-700 bg-space-900 text-white';

          return (
            <div key={idx} className="flex items-center gap-2">
              <div
                className={`flex h-14 w-14 flex-col items-center justify-center rounded-xl border-2 font-mono text-base font-extrabold transition ${borderColor}`}
                style={!isMissing && item.color ? { boxShadow: `inset 0 -3px 0 ${item.color}` } : undefined}
              >
                <span>{display}</span>
                <span className="text-[9px] font-normal text-slate-400">#{idx + 1}</span>
              </div>
              {idx < data.items.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        {submitted
          ? 'The missing slot is filled with the verified sequence value above.'
          : 'Compare consecutive steps to uncover the gap or rule before entering your answer.'}
      </p>
    </div>
  );
}
