import { useState } from 'react';

const ALLOCATIONS = [
  {
    id: 'balanced',
    label: 'Protect Core + Buffer',
    tasks: { coreFeature: 60, bugFixes: 25, mentoring: 15 },
    tradeoff: 'Balanced delivery with moderate defect risk and steady team growth.',
  },
  {
    id: 'rush',
    label: 'All-In on Deadline',
    tasks: { coreFeature: 85, bugFixes: 10, mentoring: 5 },
    tradeoff: 'Fastest short-term shipment, but raises burnout and post-launch defect risk.',
  },
  {
    id: 'quality',
    label: 'Stability First',
    tasks: { coreFeature: 40, bugFixes: 45, mentoring: 15 },
    tradeoff: 'Strong reliability and lower support load, though core scope may slip to next sprint.',
  },
];

export function LeadershipTeamworkInteractiveDiagram() {
  const [choice, setChoice] = useState(ALLOCATIONS[0].id);
  const active = ALLOCATIONS.find((a) => a.id === choice) ?? ALLOCATIONS[0];

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap gap-2">
        {ALLOCATIONS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setChoice(a.id)}
            className={`rounded-xl border px-3 py-1.5 font-semibold ${
              choice === a.id
                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                : 'border-slate-700 bg-space-950 text-slate-300'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="flex h-9 overflow-hidden rounded-xl border border-slate-700 text-[11px] font-bold">
        <div className="flex items-center justify-center bg-cyan-500/80 text-space-950" style={{ width: `${active.tasks.coreFeature}%` }}>
          Core {active.tasks.coreFeature}%
        </div>
        <div className="flex items-center justify-center bg-amber-500/80 text-space-950" style={{ width: `${active.tasks.bugFixes}%` }}>
          Bugs {active.tasks.bugFixes}%
        </div>
        <div className="flex items-center justify-center bg-violet-500/80 text-white" style={{ width: `${active.tasks.mentoring}%` }}>
          {active.tasks.mentoring >= 12 ? `Grow ${active.tasks.mentoring}%` : `${active.tasks.mentoring}%`}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-space-950/80 p-3 text-[11px] text-slate-200">
        <strong className="text-cyan-300">Trade-off Analysis:</strong> {active.tradeoff}
      </div>
    </div>
  );
}
