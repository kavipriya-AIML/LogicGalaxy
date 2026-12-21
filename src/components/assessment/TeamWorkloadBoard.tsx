import { AlertTriangle, Clock } from 'lucide-react';
import type { TeamBoardVisualData } from '../../types/visualization';

interface TeamWorkloadBoardProps {
  data: TeamBoardVisualData;
}

const STATUS_STYLE: Record<string, string> = {
  'on-track': 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200',
  blocked: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  overloaded: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  available: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-200',
  pending: 'border-slate-700 bg-space-900 text-slate-300',
};

export function TeamWorkloadBoard({ data }: TeamWorkloadBoardProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {data.title ?? 'Team & Workload Board'}
        </span>
        {data.deadlineLabel && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
            <Clock className="h-3 w-3" /> {data.deadlineLabel}
          </span>
        )}
      </div>

      {data.members && data.members.length > 0 && (
        <div className="space-y-2.5">
          {data.members.map((m, idx) => (
            <div key={idx} className="rounded-xl border border-slate-800 bg-space-950/90 p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">
                    {m.name} <span className="font-normal text-slate-400">· {m.role}</span>
                  </div>
                  <div className="text-[11px] text-slate-300">{m.task}</div>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize ${
                    STATUS_STYLE[m.status] ?? STATUS_STYLE.pending
                  }`}
                >
                  {m.status.replace('-', ' ')}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-space-900">
                <div
                  className={`h-full rounded-full ${
                    m.workloadPct >= 90
                      ? 'bg-rose-400'
                      : m.workloadPct >= 75
                      ? 'bg-amber-400'
                      : 'bg-cyan-400'
                  }`}
                  style={{ width: `${Math.min(100, m.workloadPct)}%` }}
                />
              </div>
              {m.dependsOn && (
                <div className="mt-1.5 flex items-center gap-1 text-[10px] text-rose-300">
                  <AlertTriangle className="h-3 w-3" /> Waiting on: {m.dependsOn}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {data.tradeOffs && data.tradeOffs.length > 0 && (
        <div className="space-y-2 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-violet-200">
            Decision Trade-Offs
          </div>
          {data.tradeOffs.map((t, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2 rounded-lg bg-space-950/70 px-2.5 py-2 text-[11px]">
              <div>
                <div className="font-semibold text-white">{t.label}</div>
                <div className="text-slate-400">{t.impact}</div>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  t.risk === 'high'
                    ? 'bg-rose-500/20 text-rose-200'
                    : t.risk === 'medium'
                    ? 'bg-amber-500/20 text-amber-200'
                    : 'bg-emerald-500/20 text-emerald-200'
                }`}
              >
                {t.risk} risk
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
