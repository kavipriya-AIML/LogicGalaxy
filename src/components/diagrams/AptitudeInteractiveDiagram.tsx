import { useState } from 'react';

interface AptitudeInteractiveDiagramProps {
  mode?: 'percentage' | 'ratio' | 'speed-distance' | 'probability';
}

export function AptitudeInteractiveDiagram({
  mode = 'percentage',
}: AptitudeInteractiveDiagramProps) {
  const [total, setTotal] = useState(800);
  const [pct, setPct] = useState(25);
  const [partA, setPartA] = useState(3);
  const [partB, setPartB] = useState(2);
  const [speed, setSpeed] = useState(60);
  const [hours, setHours] = useState(2.5);
  const [fav, setFav] = useState(3);
  const [outcomes, setOutcomes] = useState(8);

  if (mode === 'ratio') {
    const sum = Math.max(1, partA + partB);
    const shareA = Math.round((partA / sum) * total);
    const shareB = total - shareA;
    return (
      <div className="space-y-3 text-xs">
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
            Total: <strong>{total}</strong>
            <input type="range" min={100} max={2000} step={50} value={total} onChange={(e) => setTotal(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>
          <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
            Part A: <strong>{partA}</strong>
            <input type="range" min={1} max={10} value={partA} onChange={(e) => setPartA(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>
          <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
            Part B: <strong>{partB}</strong>
            <input type="range" min={1} max={10} value={partB} onChange={(e) => setPartB(Number(e.target.value))} className="w-full accent-violet-400" />
          </label>
        </div>
        <div className="flex h-8 overflow-hidden rounded-xl border border-slate-700">
          <div className="flex items-center justify-center bg-cyan-500/80 text-[11px] font-bold text-space-950" style={{ width: `${(partA / sum) * 100}%` }}>
            A: {shareA}
          </div>
          <div className="flex items-center justify-center bg-violet-500/80 text-[11px] font-bold text-white" style={{ width: `${(partB / sum) * 100}%` }}>
            B: {shareB}
          </div>
        </div>
        <p className="font-mono text-[11px] text-slate-300">
          Ratio {partA}:{partB} → {sum} total parts ({(total / sum).toFixed(1)} per part).
        </p>
      </div>
    );
  }

  if (mode === 'speed-distance') {
    const distance = Math.round(speed * hours * 10) / 10;
    return (
      <div className="space-y-3 text-xs">
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
            Speed: <strong>{speed} km/h</strong>
            <input type="range" min={20} max={120} step={5} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>
          <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
            Time: <strong>{hours} hrs</strong>
            <input type="range" min={0.5} max={6} step={0.5} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-violet-400" />
          </label>
        </div>
        <div className="rounded-xl border border-slate-800 bg-space-950/80 p-3">
          <div className="mb-2 flex justify-between font-mono text-[11px] text-slate-300">
            <span>0 km</span>
            <strong className="text-emerald-300">Distance = {distance} km</strong>
            <span>720 km</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-space-900">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${Math.min(100, (distance / 720) * 100)}%` }} />
          </div>
          <div className="mt-2 font-mono text-[11px] text-slate-400">Formula: Distance = Speed × Time = {speed} × {hours} = {distance} km</div>
        </div>
      </div>
    );
  }

  if (mode === 'probability') {
    const safeFav = Math.min(fav, outcomes);
    const p = ((safeFav / outcomes) * 100).toFixed(1);
    return (
      <div className="space-y-3 text-xs">
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
            Total Outcomes: <strong>{outcomes}</strong>
            <input type="range" min={2} max={12} value={outcomes} onChange={(e) => setOutcomes(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>
          <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
            Favorable: <strong>{safeFav}</strong>
            <input type="range" min={0} max={outcomes} value={safeFav} onChange={(e) => setFav(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: outcomes }).map((_, idx) => (
            <div
              key={idx}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-[11px] ${
                idx < safeFav
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                  : 'border-slate-700 bg-space-950 text-slate-400'
              }`}
            >
              {idx + 1}
            </div>
          ))}
        </div>
        <div className="font-mono text-[11px] text-cyan-200">
          P(event) = {safeFav} / {outcomes} = {p}%
        </div>
      </div>
    );
  }

  const partVal = Math.round(((total * pct) / 100) * 100) / 100;
  const remaining = Math.round((total - partVal) * 100) / 100;
  return (
    <div className="space-y-3 text-xs">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2.5">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-300">Base Value</span>
            <strong className="font-mono text-cyan-300">{total}</strong>
          </div>
          <input type="range" min={100} max={2000} step={50} value={total} onChange={(e) => setTotal(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
        </label>
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2.5">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-300">Percentage</span>
            <strong className="font-mono text-violet-300">{pct}%</strong>
          </div>
          <input type="range" min={0} max={100} step={5} value={pct} onChange={(e) => setPct(Number(e.target.value))} className="mt-1 w-full accent-violet-400" />
        </label>
      </div>
      <div className="flex h-8 overflow-hidden rounded-xl border border-slate-700">
        <div className="flex items-center justify-center bg-gradient-to-r from-cyan-500 to-violet-500 text-[11px] font-bold text-white transition-all" style={{ width: `${pct}%` }}>
          {pct >= 15 ? `${pct}% (${partVal})` : ''}
        </div>
        <div className="flex flex-1 items-center justify-center bg-space-900 text-[11px] text-slate-300">
          {pct <= 85 ? `${100 - pct}% (${remaining})` : ''}
        </div>
      </div>
      <div className="font-mono text-[11px] text-slate-200">
        {pct}% of {total} = ({pct} / 100) × {total} = <strong className="text-emerald-300">{partVal}</strong> · Remaining: {remaining}
      </div>
    </div>
  );
}
