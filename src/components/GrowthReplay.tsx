import { GitCompare, CheckCircle2, XCircle } from 'lucide-react';
import type { MissionAttempt } from '../types';

export function GrowthReplay({ attempts }: { attempts: MissionAttempt[] }) {
  if (attempts.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-space-950/60 p-4 text-xs text-slate-400">
        Submit at least one attempt to unlock Growth Replay comparisons.
      </div>
    );
  }

  const ordered = [...attempts].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const firstAttempt = ordered[0];
  const latestStandard = [...ordered].reverse().find((a) => !a.isWhatIf) ?? firstAttempt;
  const latestWhatIf = [...ordered].reverse().find((a) => a.isWhatIf) ?? null;

  const cards = [
    { label: 'First Submission', item: firstAttempt },
    ...(latestStandard.id !== firstAttempt.id ? [{ label: 'Revised Submission', item: latestStandard }] : []),
    ...(latestWhatIf ? [{ label: 'What-If Edge Case Result', item: latestWhatIf }] : []),
  ];

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-3 flex items-center gap-2">
        <GitCompare className="h-5 w-5 text-cyan-400" />
        <h3 className="text-base font-bold text-white">Growth Replay</h3>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {cards.map(({ label, item }) => (
          <div key={item.id} className="rounded-xl border border-slate-700/70 bg-space-950/80 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-cyan-300">{label}</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  item.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {item.passed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                {item.passed ? 'Passed' : 'Needs Work'}
              </span>
            </div>
            <pre className="mt-2 max-h-36 overflow-auto rounded-lg bg-[#040714] p-2.5 font-mono text-[11px] text-slate-200">
              {item.code}
            </pre>
            {item.feedbackText && (
              <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
                <strong className="text-slate-200">Feedback:</strong> {item.feedbackText}
              </p>
            )}
            <div className="mt-2 text-[10px] text-slate-500">
              {new Date(item.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
