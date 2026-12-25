import { useMemo, useState } from 'react';
import { executePython } from '@shared/pythonEngine';

interface ProgrammingInteractiveDiagramProps {
  mode?: 'python-loop' | 'js-array-object' | 'js-async';
  stepIndex?: number;
}

export function ProgrammingInteractiveDiagram({
  mode = 'python-loop',
  stepIndex = 0,
}: ProgrammingInteractiveDiagramProps) {
  const [limit, setLimit] = useState(4);
  const [multiplier, setMultiplier] = useState(10);
  const [arrayVals, setArrayVals] = useState<number[]>([12, 25, 8, 40]);
  const [filterMin, setFilterMin] = useState(15);
  const [selectedProp, setSelectedProp] = useState<'name' | 'role' | 'score'>('name');

  const pyCode = useMemo(
    () =>
      `total = 0\nfor i in range(1, ${limit + 1}):\n    bonus = i * ${multiplier}\n    total = total + bonus\nprint(total)`,
    [limit, multiplier]
  );

  const trace = useMemo(() => executePython(pyCode), [pyCode]);
  const clampedStep = trace.steps.length > 0 ? stepIndex % trace.steps.length : 0;
  const activeTrace = trace.steps[clampedStep];

  if (mode === 'js-array-object') {
    const filtered = arrayVals.filter((v) => v >= filterMin);
    const total = filtered.reduce((a, b) => a + b, 0);
    const learnerObj = { name: 'Anu', role: 'Analyst', score: 88 };
    return (
      <div className="space-y-4 text-xs">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-cyan-500/30 bg-space-950/80 p-3">
            <div className="font-bold text-cyan-300">Array (Ordered Index 0..{arrayVals.length - 1})</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {arrayVals.map((v, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setArrayVals((prev) => prev.map((x, i) => (i === idx ? x + 5 : x)))
                  }
                  className={`rounded-lg border px-2.5 py-1.5 font-mono transition ${
                    v >= filterMin
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                      : 'border-slate-700 bg-space-900 text-slate-400'
                  }`}
                >
                  [{idx}] = {v}
                </button>
              ))}
            </div>
            <label className="mt-3 block space-y-1 text-[11px] text-slate-300">
              <span>filter threshold (&gt;= {filterMin})</span>
              <input
                type="range"
                min={0}
                max={50}
                value={filterMin}
                onChange={(e) => setFilterMin(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
            <div className="mt-2 font-mono text-[11px] text-slate-200">
              filtered: [{filtered.join(', ')}] · sum = {total}
            </div>
            <p className="mt-1 text-[10px] text-slate-400">Click any box to add +5 and watch the filter update.</p>
          </div>

          <div className="rounded-xl border border-violet-500/30 bg-space-950/80 p-3">
            <div className="font-bold text-violet-300">Object (Key → Value Lookup)</div>
            <div className="mt-2 space-y-1.5">
              {(['name', 'role', 'score'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedProp(k)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-1.5 font-mono ${
                    selectedProp === k
                      ? 'border-violet-400 bg-violet-500/20 text-white'
                      : 'border-slate-800 bg-space-900 text-slate-300'
                  }`}
                >
                  <span>&quot;{k}&quot;</span>
                  <span className="text-cyan-200">{JSON.stringify(learnerObj[k])}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 rounded-lg bg-[#040714] p-2 font-mono text-[11px] text-emerald-200">
              learner.{selectedProp} === {JSON.stringify(learnerObj[selectedProp])}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'js-async') {
    const timeline = [
      { stage: 'Call Stack', label: 'startFetch() invokes fetch()', note: 'Runs synchronously on main thread' },
      { stage: 'Web API', label: 'Network request in flight', note: 'Main thread stays free for UI clicks' },
      { stage: 'Microtask Queue', label: 'Promise .then() queued', note: 'Runs right after call stack empties' },
      { stage: 'DOM Updated', label: 'await resumes & renders data', note: 'No UI freeze occurred' },
    ];
    const activeIdx = stepIndex % timeline.length;
    return (
      <div className="space-y-2.5 text-xs">
        <div className="text-[11px] font-semibold text-cyan-300">Async / Await Event Loop Timeline</div>
        <div className="grid gap-2 sm:grid-cols-4">
          {timeline.map((t, i) => (
            <div
              key={t.stage}
              className={`rounded-xl border p-3 transition ${
                i === activeIdx
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : i < activeIdx
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                  : 'border-slate-800 bg-space-950/70 text-slate-400'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider">{t.stage}</div>
              <div className="mt-1 font-semibold">{t.label}</div>
              <div className="mt-1 text-[10px] opacity-80">{t.note}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2.5">
          <div className="flex justify-between text-[11px] text-slate-300">
            <span>Loop count (limit)</span>
            <strong className="font-mono text-cyan-300">{limit}</strong>
          </div>
          <input
            type="range"
            min={2}
            max={6}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="mt-1 w-full accent-cyan-400"
          />
        </label>
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2.5">
          <div className="flex justify-between text-[11px] text-slate-300">
            <span>Step bonus multiplier</span>
            <strong className="font-mono text-violet-300">{multiplier}</strong>
          </div>
          <input
            type="range"
            min={5}
            max={25}
            step={5}
            value={multiplier}
            onChange={(e) => setMultiplier(Number(e.target.value))}
            className="mt-1 w-full accent-violet-400"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#040714] p-3 font-mono text-[11px]">
          {pyCode.split('\n').map((line, i) => {
            const lineNum = i + 1;
            const isActive = activeTrace?.line === lineNum;
            return (
              <div
                key={lineNum}
                className={`rounded px-2 py-0.5 transition ${
                  isActive ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50' : 'text-slate-300'
                }`}
              >
                <span className="mr-2 text-slate-500">{lineNum}</span>
                {line}
              </div>
            );
          })}
        </div>

        <div className="space-y-2 rounded-xl border border-slate-800 bg-space-950/80 p-3">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Memory Variables</span>
            <span>
              Step {clampedStep + 1}/{Math.max(1, trace.steps.length)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeTrace &&
              Object.entries(activeTrace.variables).map(([k, v]) => (
                <div
                  key={k}
                  className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 font-mono"
                >
                  <span className="text-slate-400">{k} = </span>
                  <strong className="text-cyan-200">{String(v)}</strong>
                </div>
              ))}
          </div>
          <div className="rounded-lg bg-[#040714] p-2 font-mono text-[11px] text-emerald-300">
            Output: {trace.output.length > 0 ? trace.output.join(', ') : '(pending)'}
          </div>
        </div>
      </div>
    </div>
  );
}
