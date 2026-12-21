import { useMemo } from 'react';
import { Bot, BatteryCharging, Cpu } from 'lucide-react';
import { executePython } from '@shared/pythonEngine';
import type { RobotGridVisualData } from '../../types/visualization';

interface RobotExecutionViewProps {
  data: RobotGridVisualData;
  submitted?: boolean;
}

export function RobotExecutionView({ data, submitted = false }: RobotExecutionViewProps) {
  const cols = Math.max(3, Math.min(6, data.cols ?? 4));
  const rows = Math.max(1, Math.min(4, data.rows ?? 3));

  // Only reveal actual trace output AFTER submission so answers are never leaked before answering!
  const realTrace = useMemo(() => {
    if (!submitted || !data.codeSnippet) return null;
    try {
      const res = executePython(data.codeSnippet);
      return res.supported ? res : null;
    } catch {
      return null;
    }
  }, [submitted, data.codeSnippet]);

  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      cells.push({ x, y });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
          <Cpu className="h-4 w-4" /> {data.label ?? 'Python Robotics Lab'}
        </span>
      </div>

      {/* Compact lab tile grid */}
      <div
        className="grid gap-1.5 rounded-2xl border border-slate-800 bg-space-950/90 p-3"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        role="img"
        aria-label="Robotics lab grid showing robot start position and energy cells"
      >
        {cells.map((cell) => {
          const isRobot = data.start?.x === cell.x && data.start?.y === cell.y;
          const isBattery = data.batteries?.some((b) => b.x === cell.x && b.y === cell.y);
          const isObs = data.obstacles?.some((o) => o.x === cell.x && o.y === cell.y);
          return (
            <div
              key={`${cell.x}-${cell.y}`}
              className={`flex h-11 items-center justify-center rounded-lg border text-xs ${
                isRobot
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                  : isBattery
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                  : isObs
                  ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                  : 'border-slate-800 bg-space-900/60 text-slate-600'
              }`}
            >
              {isRobot ? (
                <Bot className="h-5 w-5" />
              ) : isBattery ? (
                <BatteryCharging className="h-4 w-4" />
              ) : isObs ? (
                '■'
              ) : (
                '·'
              )}
            </div>
          );
        })}
      </div>

      {data.codeSnippet && (
        <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-space-950 p-3 font-mono text-[11px] text-cyan-200">
          <code>{data.codeSnippet}</code>
        </pre>
      )}

      {!submitted ? (
        <p className="text-[11px] text-slate-400">
          Trace the code mentally first. After submitting, the real Python execution trace appears here.
        </p>
      ) : realTrace ? (
        <div className="space-y-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs">
          <div className="font-bold text-emerald-300">Verified Python Execution Trace</div>
          <div className="font-mono text-[11px] text-white">
            Output: {realTrace.output.join('\n').trim() || '(no output)'}
          </div>
          {realTrace.steps.length > 0 && (
            <div className="max-h-32 space-y-1 overflow-y-auto pt-1 text-[10px] font-mono text-slate-200">
              {realTrace.steps.slice(0, 12).map((s) => (
                <div key={s.step} className="rounded bg-space-950/70 px-2 py-1">
                  #{s.step} L{s.line}: {s.description}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
