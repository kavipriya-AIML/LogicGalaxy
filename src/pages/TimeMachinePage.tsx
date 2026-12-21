import { Suspense, lazy, useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Gauge,
} from 'lucide-react';
import { executePython, type PythonExecutionResult } from '@shared/pythonEngine';
import { CodeEditor } from '../components/CodeEditor';
import { CompilerConsole } from '../components/CompilerConsole';
import { useSound } from '../hooks/useSound';

const CodeTimeMachineScene = lazy(() =>
  import('../scenes/CodeTimeMachineScene').then((m) => ({ default: m.CodeTimeMachineScene }))
);

const PRESETS: Array<{ label: string; code: string }> = [
  {
    label: 'Energy Loop (range)',
    code: `for i in range(4):\n    print(i)`,
  },
  {
    label: 'List & Conditionals',
    code: `cells = [12, 0, 8, 15]\nworking = 0\nfor c in cells:\n    if c > 0:\n        working += 1\nprint("Working:", working)`,
  },
  {
    label: 'Variables & Math',
    code: `fuel = 100\nburn = 25\nfor step in range(3):\n    fuel -= burn\n    print("Fuel:", fuel)`,
  },
  {
    label: 'Unsupported Example (import)',
    code: `import math\nprint(math.sqrt(16))`,
  },
];

export function TimeMachinePage() {
  const { playStep } = useSound();
  const [code, setCode] = useState(PRESETS[1].code);
  const [traceResult, setTraceResult] = useState<PythonExecutionResult>(() => executePython(PRESETS[1].code));
  const [hasRun, setHasRun] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(850);

  const runTrace = (source = code) => {
    const res = executePython(source);
    setTraceResult(res);
    setHasRun(true);
    setStepIdx(0);
    setPlaying(false);
  };

  useEffect(() => {
    if (!playing || !traceResult.supported || traceResult.steps.length === 0) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= traceResult.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        playStep();
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [playing, speedMs, traceResult, playStep]);

  const currentStep =
    traceResult.supported && traceResult.steps.length > 0
      ? traceResult.steps[Math.min(stepIdx, traceResult.steps.length - 1)]
      : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            Signature Feature
          </span>
          <h1 className="text-3xl font-extrabold text-white">3D Code Time Machine</h1>
          <p className="mt-1 text-sm text-slate-400">
            Every step and robot jump is generated strictly from real Python execution traces — never fake animations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setCode(p.code);
                runTrace(p.code);
              }}
              className="rounded-xl border border-slate-700 bg-space-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Code Editor & Controls */}
        <div className="space-y-4 lg:col-span-5">
          <CodeEditor
            value={code}
            onChange={(next) => {
              setCode(next);
              setPlaying(false);
              setHasRun(false);
              setStepIdx(0);
              setTraceResult({ supported: true, success: false, output: [], steps: [], finalVariables: {} });
            }}
            language="python"
            activeLine={currentStep?.line ?? null}
            onRunShortcut={() => runTrace(code)}
            minHeight="250px"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runTrace(code)}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white shadow hover:brightness-110"
            >
              Run Code
            </button>

            <button
              type="button"
              disabled={!traceResult.supported || traceResult.steps.length === 0}
              onClick={() => setPlaying((p) => !p)}
              className="flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 disabled:opacity-40"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              disabled={!traceResult.supported || stepIdx <= 0}
              onClick={() => {
                setPlaying(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              aria-label="Previous Step"
              className="rounded-xl border border-slate-700 bg-space-900 p-2 text-slate-200 disabled:opacity-40"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={!traceResult.supported || stepIdx >= traceResult.steps.length - 1}
              onClick={() => {
                setPlaying(false);
                playStep();
                setStepIdx((i) => Math.min(traceResult.steps.length - 1, i + 1));
              }}
              aria-label="Next Step"
              className="rounded-xl border border-slate-700 bg-space-900 p-2 text-slate-200 disabled:opacity-40"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              aria-label="Restart"
              className="rounded-xl border border-slate-700 bg-space-900 p-2 text-slate-200"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <CompilerConsole language="python" result={hasRun ? {
            skillSlug: 'python', supported: traceResult.supported, unsupportedReason: traceResult.unsupportedReason,
            success: traceResult.success, error: traceResult.error, output: traceResult.output.join('\n')
          } : null} errorLine={traceResult.errorLine} />

          {/* Speed control */}
          <div className="glass-panel flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Gauge className="h-4 w-4 text-cyan-300" /> Speed
            </span>
            <div className="flex gap-1.5">
              {[
                { label: '0.5x', ms: 1300 },
                { label: '1x', ms: 850 },
                { label: '2x', ms: 400 },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSpeedMs(s.ms)}
                  className={`rounded-lg px-2.5 py-1 font-semibold ${
                    speedMs === s.ms ? 'bg-cyan-500/25 text-cyan-200' : 'bg-space-950 text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>


        </div>

        {/* Right: 3D Stage + Variables + Output */}
        <div className="space-y-4 lg:col-span-7">
          <Suspense
            fallback={
              <div className="flex h-[320px] items-center justify-center rounded-2xl border border-slate-800 bg-space-900 text-sm text-cyan-200">
                Loading 3D Code Time Machine...
              </div>
            }
          >
            <CodeTimeMachineScene
              step={currentStep}
              supported={traceResult.supported}
              unsupportedReason={traceResult.unsupportedReason}
            />
          </Suspense>

          {traceResult.supported && traceResult.steps.length > 0 && (
            <div className="glass-panel rounded-xl px-4 py-3">
              <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                <span>
                  Execution Step: <strong className="text-cyan-300">{stepIdx + 1}</strong> /{' '}
                  {traceResult.steps.length}
                </span>
                <span>Line {currentStep?.line}</span>
              </div>
              <input
                type="range"
                min={0}
                max={traceResult.steps.length - 1}
                value={stepIdx}
                onChange={(e) => {
                  setPlaying(false);
                  setStepIdx(Number(e.target.value));
                }}
                className="w-full accent-cyan-400"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Variables panel */}
            <div className="glass-panel rounded-2xl p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-violet-300">
                Variables at Step {currentStep?.step ?? 0}
              </h2>
              <div className="mt-2.5 space-y-1.5 font-mono text-xs">
                {currentStep && Object.keys(currentStep.variables).length > 0 ? (
                  Object.entries(currentStep.variables).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between rounded-lg bg-space-950/80 px-3 py-1.5"
                    >
                      <span className="text-cyan-300">{k}</span>
                      <span className="text-white">{JSON.stringify(v)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500">No active variables at this step.</p>
                )}
              </div>
            </div>

            {/* Output panel */}
            <div className="glass-panel rounded-2xl p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Program Output
              </h2>
              <pre className="mt-2.5 min-h-[96px] overflow-auto rounded-lg bg-[#040714] p-3 font-mono text-xs text-emerald-200">
                {currentStep?.output.length
                  ? currentStep.output.join('\n')
                  : '(No output emitted up to this step)'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
