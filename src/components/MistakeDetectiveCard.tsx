import { SearchCheck } from 'lucide-react';
import type { MistakeAnalysis } from '../types';

export function MistakeDetectiveCard({ analysis }: { analysis: MistakeAnalysis }) {
  return (
    <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SearchCheck className="h-4 w-4 text-rose-300" />
          <h4 className="text-sm font-bold text-rose-200">Mistake Detective</h4>
        </div>
        <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200">
          Predicted cause: {analysis.category}
        </span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-200">
        <strong className="text-rose-100">Why you may have chosen this:</strong>{' '}
        {analysis.explanation}
      </p>

      <div className="mt-2 rounded-lg bg-space-950/70 px-3 py-2 text-[11px] leading-relaxed text-slate-300">
        <strong className="text-slate-200">Observed evidence:</strong> {analysis.evidence}
      </div>

      {analysis.followUpQuestion && (
        <p className="mt-2 text-xs font-medium text-cyan-200">
          Check question: {analysis.followUpQuestion}
        </p>
      )}

      <p className="mt-2 text-[10px] italic text-slate-400">
        Prediction based on your submitted answer pattern and scenario constraints — not a certainty about your thought process.
      </p>
    </div>
  );
}
