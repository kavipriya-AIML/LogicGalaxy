import { useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, XCircle } from 'lucide-react';

export function LogicalReasoningInteractiveDiagram() {
  const [items, setItems] = useState<string[]>(['Anu', 'Dev', 'Ravi', 'Meera']);
  const [seqStart, setSeqStart] = useState(3);
  const [seqStep, setSeqStep] = useState(4);

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  };

  const pos = (name: string) => items.indexOf(name);
  const rules = [
    { label: 'Dev presents before Anu', ok: pos('Dev') < pos('Anu') },
    { label: 'Anu presents before Ravi', ok: pos('Anu') < pos('Ravi') },
    { label: 'Meera presents after Ravi', ok: pos('Meera') > pos('Ravi') },
  ];
  const allOk = rules.every((r) => r.ok);

  const sequence = [0, 1, 2, 3, 4].map((i) => seqStart + i * seqStep);

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-xl border border-slate-800 bg-space-950/80 p-3">
        <div className="font-bold text-cyan-300">Interactive Constraint Ordering</div>
        <div className="mt-2 space-y-1.5">
          {items.map((name, idx) => (
            <div key={name} className="flex items-center justify-between rounded-lg border border-slate-700 bg-space-900 px-3 py-2">
              <span className="font-semibold text-white">
                {idx + 1}. {name}
              </span>
              <div className="flex gap-1">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label={`Move ${name} up`} className="rounded border border-slate-600 p-1 text-slate-200 disabled:opacity-30">
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} aria-label={`Move ${name} down`} className="rounded border border-slate-600 p-1 text-slate-200 disabled:opacity-30">
                  <ArrowDown className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1">
          {rules.map((r) => (
            <div key={r.label} className={`flex items-center gap-1.5 text-[11px] ${r.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
              {r.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              {r.label}
            </div>
          ))}
          {allOk && (
            <div className="mt-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 font-semibold text-emerald-200">
              All 3 constraints satisfied! Valid order: {items.join(' → ')}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-space-950/80 p-3">
        <div className="font-bold text-violet-300">Sequence Step Explorer</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className="text-[11px] text-slate-300">
            Start: <strong>{seqStart}</strong>
            <input type="range" min={1} max={15} value={seqStart} onChange={(e) => setSeqStart(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>
          <label className="text-[11px] text-slate-300">
            Constant step: <strong>+{seqStep}</strong>
            <input type="range" min={1} max={10} value={seqStep} onChange={(e) => setSeqStep(Number(e.target.value))} className="w-full accent-violet-400" />
          </label>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 font-mono">
          {sequence.map((n, i) => (
            <div key={i} className="flex items-center gap-1">
              <span className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-white">{n}</span>
              {i < sequence.length - 1 && <span className="text-[10px] text-violet-300">+{seqStep}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
