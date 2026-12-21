import { Gauge, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import type { TraceStep } from '@shared/pythonEngine';
import type { RobotStateSnapshot } from '@shared/robotEngine';

interface LiveMemoryVisualizerProps {
  supported: boolean;
  unsupportedReason?: string;
  steps: TraceStep[];
  stepIdx: number;
  playing: boolean;
  speedMs: number;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRestart: () => void;
  onScrub: (idx: number) => void;
  onSpeedChange: (ms: number) => void;
}

export function LiveMemoryVisualizer({
  supported,
  unsupportedReason,
  steps,
  stepIdx,
  playing,
  speedMs,
  onTogglePlay,
  onPrev,
  onNext,
  onRestart,
  onScrub,
  onSpeedChange,
}: LiveMemoryVisualizerProps) {
  const step = steps.length > 0 ? steps[Math.min(stepIdx, steps.length - 1)] : null;
  const robot = step?.robotState as RobotStateSnapshot | undefined;

  if (!supported) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-950/20 p-4 text-xs text-amber-200">
        <strong className="block text-amber-300">Unsupported Python Syntax</strong>
        <p className="mt-1">
          {unsupportedReason || 'This syntax is outside the restricted Python interpreter.'} No execution trace was invented.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Live Memory and Trace Visualizer"
      className="rounded-2xl border border-slate-700/70 bg-[#070f22] p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            Live Memory Visualizer
          </h3>
        </div>
        <span className="font-mono text-[11px] text-slate-300">
          {step ? `Step ${stepIdx + 1}/${steps.length} · Line ${step.line}` : 'Run Code to trace'}
        </span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={steps.length === 0}
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 disabled:opacity-40"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            disabled={steps.length === 0 || stepIdx <= 0}
            onClick={onPrev}
            aria-label="Previous Step"
            className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 disabled:opacity-40"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={steps.length === 0 || stepIdx >= steps.length - 1}
            onClick={onNext}
            aria-label="Next Step"
            className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 disabled:opacity-40"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={steps.length === 0}
            onClick={onRestart}
            aria-label="Restart trace"
            className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px]">
          <Gauge className="h-3.5 w-3.5 text-slate-400" />
          {[
            { label: '0.5x', ms: 1000 },
            { label: '1x', ms: 550 },
            { label: '2x', ms: 260 },
          ].map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => onSpeedChange(s.ms)}
              className={`rounded px-2 py-0.5 font-semibold ${
                speedMs === s.ms ? 'bg-cyan-500/25 text-cyan-200' : 'bg-space-950 text-slate-400'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {steps.length > 0 && (
        <input
          type="range"
          min={0}
          max={steps.length - 1}
          value={Math.min(stepIdx, steps.length - 1)}
          onChange={(e) => onScrub(Number(e.target.value))}
          aria-label="Execution step scrubber"
          className="w-full accent-cyan-400"
        />
      )}

      {/* Telemetry grid */}
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#040917] p-2.5 text-xs">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Loop Counter</div>
          <div className="mt-0.5 font-mono font-bold text-cyan-200">
            {step?.activeLoop
              ? `${step.activeLoop.variable} = ${JSON.stringify(step.activeLoop.value)}${
                  step.activeLoop.total ? ` (${step.activeLoop.index + 1}/${step.activeLoop.total})` : ''
                }`
              : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#040917] p-2.5 text-xs">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Condition / Branch</div>
          <div
            className={`mt-0.5 font-mono font-bold ${
              step?.branchTaken === true
                ? 'text-emerald-300'
                : step?.branchTaken === false
                ? 'text-amber-300'
                : 'text-slate-400'
            }`}
          >
            {step?.branchTaken === null || !step
              ? '—'
              : step.branchTaken
              ? 'TRUE branch'
              : 'FALSE branch'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#040917] p-2.5 text-xs">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Robot Position</div>
          <div className="mt-0.5 font-mono font-bold text-violet-300">
            {robot
              ? `(${robot.x}, ${robot.y}) ${robot.facing}${robot.lastScan ? ` · scan:${robot.lastScan}` : ''}`
              : '—'}
          </div>
        </div>
      </div>

      {/* Variables */}
      <div className="rounded-xl border border-slate-800 bg-[#040917] p-2.5">
        <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">
          Variables at Current Step
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
          {step && Object.keys(step.variables).length > 0 ? (
            Object.entries(step.variables).map(([k, v]) => (
              <span
                key={k}
                className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-cyan-100"
              >
                {k} = <strong>{JSON.stringify(v)}</strong>
              </span>
            ))
          ) : (
            <span className="text-slate-500">No user variables yet.</span>
          )}
        </div>
      </div>

      {step && (
        <div className="rounded-lg border border-slate-800/80 bg-[#030714] px-3 py-2 text-xs text-slate-200">
          <span className="font-mono text-cyan-300">[L{step.line}]</span> {step.description}
        </div>
      )}
    </section>
  );
}
