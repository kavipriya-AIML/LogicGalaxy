import { Compass } from 'lucide-react';
import type { DirectionGridVisualData } from '../../types/visualization';

interface DirectionGridProps {
  data: DirectionGridVisualData;
  submitted?: boolean;
  correctSummary?: string;
}

export function DirectionGrid({ data, submitted = false, correctSummary }: DirectionGridProps) {
  const cols = Math.max(3, Math.min(8, data.cols));
  const rows = Math.max(3, Math.min(8, data.rows));

  const cells: Array<{ x: number; y: number }> = [];
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = 0; x < cols; x++) {
      cells.push({ x, y });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {data.caption ?? 'Compass Map Grid'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
          <Compass className="h-3 w-3" /> N ↑ · E → · S ↓ · W ←
        </span>
      </div>

      <div
        className="mx-auto grid max-w-xs gap-1 rounded-2xl border border-slate-800 bg-space-950 p-3"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`Compass map grid starting at (${data.start.x}, ${data.start.y})`}
      >
        {cells.map((cell) => {
          const isStart = cell.x === data.start.x && cell.y === data.start.y;
          const landmark = data.landmarks?.find((l) => l.x === cell.x && l.y === cell.y);
          return (
            <div
              key={`${cell.x}-${cell.y}`}
              className={`flex aspect-square flex-col items-center justify-center rounded-lg border text-[10px] font-mono ${
                isStart
                  ? 'border-cyan-400 bg-cyan-500/25 font-bold text-cyan-100'
                  : 'border-slate-800/80 bg-space-900/70 text-slate-500'
              }`}
            >
              <span>{isStart ? 'S' : landmark?.kind === 'obstacle' ? '✕' : '·'}</span>
              <span className="text-[8px]">
                {cell.x},{cell.y}
              </span>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-800 bg-space-950/80 p-3">
        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
          Movement Steps
        </div>
        <ol className="space-y-1 text-xs text-slate-200">
          {data.instructions.map((step, i) => (
            <li key={i} className="flex gap-2">
              <span className="font-mono text-cyan-300">{i + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {submitted && correctSummary && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-100">
          <strong>Verified Position:</strong> {correctSummary}
        </div>
      )}
    </div>
  );
}
