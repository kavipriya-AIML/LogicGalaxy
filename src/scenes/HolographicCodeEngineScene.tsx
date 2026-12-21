import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Cpu, Pause, Play, RotateCcw, SkipBack, SkipForward, Crosshair } from 'lucide-react';
import { usePreferences } from '../hooks/usePreferences';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import {
  CodeEngineRig,
  ENGINE_CODE,
  ENGINE_STEPS,
  type PipelineStage,
} from './components/CodeEngineRig';

const STAGES: PipelineStage[] = ['FETCH', 'COMPUTE', 'BRANCH', 'WRITEBACK', 'OUTPUT'];

export function HolographicCodeEngineScene() {
  const { reducedMotion, lowGraphics } = usePreferences();
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(!reducedMotion);
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const userInteractingRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % ENGINE_STEPS.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [playing, reducedMotion]);

  const step = ENGINE_STEPS[stepIdx];

  const fallback2D = (
    <div className="flex h-full flex-col justify-between bg-[#050b1c] p-5">
      <div className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
        Holographic Code Engine · 2D Trace View
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-cyan-500/40 bg-space-950/90 p-3">
          <div className="text-[10px] uppercase text-slate-400">Memory Bank</div>
          <div className="mt-1 font-mono text-xs font-bold text-cyan-200">
            {step.scores ? `[${step.scores.join(', ')}]` : '—'}
          </div>
          <div className="mt-1 font-mono text-xs text-violet-300">s = {step.loopVarS ?? '—'}</div>
        </div>
        <div className="rounded-xl border border-cyan-400/60 bg-cyan-500/10 p-3">
          <div className="text-[10px] uppercase text-cyan-300">CPU · {step.stage}</div>
          <div className="mt-2 font-mono text-xs font-bold text-white">{step.aluText}</div>
          <div className="mt-1 text-[10px] text-amber-300">
            {step.branchTaken === null
              ? 'No branch'
              : step.branchTaken
              ? 'Branch: TRUE'
              : 'Branch: FALSE (skip)'}
          </div>
        </div>
        <div className="rounded-xl border border-violet-400/50 bg-violet-500/10 p-3">
          <div className="text-[10px] uppercase text-violet-300">Holo Screen</div>
          <div className="mt-2 font-mono text-sm font-bold text-emerald-300">
            {step.output ? `> ${step.output}` : `total = ${step.total ?? '—'}`}
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-300">{step.explanation}</p>
    </div>
  );

  return (
    <section
      aria-label="Holographic Code Engine real Python execution trace"
      className="overflow-hidden rounded-3xl border border-cyan-500/25 bg-[#050b1c]/95 shadow-2xl shadow-cyan-950/40"
    >
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-[#070f24]/90 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-500/10 text-cyan-300">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
              Real Python Trace · Guided 3D Hardware Simulation
            </p>
            <h2 className="text-sm font-bold text-white">
              Inspect variables, loops, decision branches &amp; output live
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1" aria-label="Execution pipeline stage">
          {STAGES.map((stage) => {
            const active = step.stage === stage;
            return (
              <span
                key={stage}
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider transition ${
                  active
                    ? stage === 'BRANCH'
                      ? step.branchTaken === false
                        ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/60'
                        : 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/60'
                      : stage === 'OUTPUT'
                      ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/60'
                      : 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/60'
                    : 'bg-slate-900 text-slate-500'
                }`}
              >
                {stage}
              </span>
            );
          })}
        </div>
      </div>

      {/* Main Split: 3D Engine + Synchronized Trace Panel */}
      <div className="grid lg:grid-cols-12">
        <div className="relative h-[340px] border-b border-slate-800/80 sm:h-[420px] lg:col-span-8 lg:h-[480px] lg:border-b-0 lg:border-r">
          <WebGLErrorBoundary fallback={fallback2D}>
            <Canvas
              dpr={lowGraphics ? 1 : [1, 1.75]}
              camera={{ position: [0.85, 4.25, 7.6], fov: 40 }}
            >
              <CodeEngineRig
                step={step}
                playing={playing}
                resetKey={cameraResetKey}
                userInteracting={userInteractingRef}
                reducedMotion={reducedMotion}
                lowGraphics={lowGraphics}
              />
              <OrbitControls
                enablePan={false}
                minDistance={5.0}
                maxDistance={12.5}
                maxPolarAngle={Math.PI / 2.15}
                minPolarAngle={0.4}
                enableDamping={!reducedMotion}
                onStart={() => {
                  userInteractingRef.current = true;
                }}
              />
            </Canvas>
          </WebGLErrorBoundary>

          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-lg border border-slate-700/70 bg-[#050c1f]/88 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            <span>
              Trace Step {step.index + 1} / {ENGINE_STEPS.length} · {step.label}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCameraResetKey((k) => k + 1)}
            className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-[#050c1f]/85 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur hover:border-cyan-400/60"
          >
            <Crosshair className="h-3.5 w-3.5 text-cyan-300" />
            <span>Reset View</span>
          </button>
        </div>

        {/* Synchronized Code + Trace Telemetry + Controls */}
        <div className="flex flex-col justify-between gap-3.5 bg-[#070d20] p-4 sm:p-5 lg:col-span-4">
          <div className="space-y-3.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  Python Source (Real AST Trace)
                </span>
                <span className="font-mono text-cyan-300">Line {step.activeLine + 1}</span>
              </div>
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#030714] py-2 font-mono text-xs leading-6">
                {ENGINE_CODE.map((line, i) => {
                  const isPrimary = step.activeLine === i;
                  return (
                    <span
                      key={`${i}-${line}`}
                      className={`flex items-center px-3 transition ${
                        isPrimary
                          ? 'border-l-2 border-cyan-400 bg-cyan-500/15 font-semibold text-cyan-200'
                          : 'text-slate-400'
                      }`}
                    >
                      <span className="mr-3 w-3 select-none text-[10px] text-slate-600">
                        {i + 1}
                      </span>
                      <span>{line}</span>
                    </span>
                  );
                })}
              </pre>
            </div>

            {/* Loop & Decision indicators */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-[#040917] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Loop Iteration
                </div>
                <div className="mt-0.5 font-mono text-xs font-bold text-cyan-200">
                  {step.loopIteration !== null
                    ? `${step.loopIteration} / ${step.loopTotal ?? 4}`
                    : 'Not in loop'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#040917] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">
                  Decision (s &gt; 0)
                </div>
                <div
                  className={`mt-0.5 font-mono text-xs font-bold ${
                    step.branchTaken === true
                      ? 'text-emerald-300'
                      : step.branchTaken === false
                      ? 'text-amber-300'
                      : 'text-slate-400'
                  }`}
                >
                  {step.branchTaken === null
                    ? '—'
                    : step.branchTaken
                    ? 'TRUE (add s)'
                    : 'FALSE (skip)'}
                </div>
              </div>
            </div>

            {/* Memory values */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-slate-800 bg-[#040917] p-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">scores</div>
                <div className="mt-0.5 font-mono text-[11px] font-bold text-cyan-200">
                  {step.scores ? `[${step.scores.join(',')}]` : '—'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#040917] p-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">s</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-violet-300">
                  {step.loopVarS ?? '—'}
                </div>
              </div>
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2">
                <div className="text-[10px] uppercase tracking-wider text-cyan-300">total</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-white">
                  {step.total ?? '—'}
                </div>
              </div>
            </div>

            {/* Output console */}
            <div className="rounded-xl border border-slate-800 bg-[#030714] p-2.5 font-mono text-xs">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-500">
                <span>Output</span>
                <span className={step.output ? 'text-emerald-400' : 'text-cyan-400'}>
                  {step.output ? 'Printed' : step.aluText}
                </span>
              </div>
              <div className="mt-1 text-sm font-bold text-emerald-300">
                {step.output ? `> ${step.output}` : '> Executing...'}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">{step.explanation}</p>
          </div>

          {/* Controls */}
          <div className="space-y-2.5 border-t border-slate-800/80 pt-3">
            <input
              type="range"
              min={0}
              max={ENGINE_STEPS.length - 1}
              value={stepIdx}
              aria-label="Scrub Python execution step"
              onChange={(e) => {
                setPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              className="w-full accent-cyan-400"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause code demonstration' : 'Play code demonstration'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((i) => (i - 1 + ENGINE_STEPS.length) % ENGINE_STEPS.length);
                  }}
                  aria-label="Previous step"
                  className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 hover:border-cyan-400/50"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((i) => (i + 1) % ENGINE_STEPS.length);
                  }}
                  aria-label="Next step"
                  className="rounded-lg border border-slate-700 bg-space-900 p-1.5 text-slate-200 hover:border-cyan-400/50"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStepIdx(0);
                    setPlaying(!reducedMotion);
                  }}
                  aria-label="Restart demonstration"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-2.5 py-1.5 text-xs text-slate-200 hover:border-violet-400/50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restart</span>
                </button>
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                {reducedMotion ? 'Manual' : playing ? 'Auto-loop' : 'Paused'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
