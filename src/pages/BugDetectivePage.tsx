import { Suspense, lazy, useEffect, useState } from 'react';
import { Bug, CheckCircle2, Play, RotateCcw, Send } from 'lucide-react';
import { executeRobotProgram, type RobotExecutionResult } from '@shared/robotEngine';
import { executePython } from '@shared/pythonEngine';
import { executeReadOnlySql } from '../services/sqlClient';
import { BUG_CHALLENGES } from '../data/bugDetectiveData';
import { useAuth } from '../hooks/useAuth';
import { useSound } from '../hooks/useSound';
import { submitBugFix, type BugSubmitResponse } from '../services/platformService';
import type { RunMissionResult } from '../services/dataService';
import { CodeEditor } from '../components/CodeEditor';
import { CompilerConsole } from '../components/CompilerConsole';
import { HintLadder } from '../components/HintLadder';
import { MistakeDetectiveCard } from '../components/MistakeDetectiveCard';

const RobotLabScene = lazy(() =>
  import('../scenes/RobotLabScene').then((m) => ({ default: m.RobotLabScene }))
);

export function BugDetectivePage() {
  const { isSandboxMode, refreshDashboard } = useAuth();
  const { playSuccess, playError } = useSound();

  const [selectedId, setSelectedId] = useState(BUG_CHALLENGES[0].id);
  const bug = BUG_CHALLENGES.find((b) => b.id === selectedId) ?? BUG_CHALLENGES[0];

  const [code, setCode] = useState(bug.brokenCode);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [robotRun, setRobotRun] = useState<RobotExecutionResult | null>(null);
  const [consoleResult, setConsoleResult] = useState<RunMissionResult | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [verifyRes, setVerifyRes] = useState<BugSubmitResponse | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    setCode(bug.brokenCode);
    setHintsUsed(0);
    setRobotRun(null);
    setConsoleResult(null);
    setVerifyRes(null);
    setErrorBanner(null);
    setStepIdx(0);
    setPlaying(false);
  }, [bug]);

  useEffect(() => {
    if (!playing || !robotRun || robotRun.steps.length === 0) return;
    const t = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= robotRun.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 520);
    return () => window.clearInterval(t);
  }, [playing, robotRun]);

  const runPreview = async (source: string) => {
    setErrorBanner(null);
    if (bug.mode === 'robot' && bug.scenario) {
      const res = executeRobotProgram(source, bug.scenario);
      setRobotRun(res);
      setStepIdx(0);
      setPlaying(res.supported && res.steps.length > 1);
      setConsoleResult({
        skillSlug: 'python',
        supported: res.supported,
        unsupportedReason: res.unsupportedReason,
        success: res.success,
        error: res.error,
        errorLine: res.errorLine,
        output: res.output.join('\n'),
        steps: res.steps,
      });
    } else if (bug.mode === 'python') {
      const res = executePython(source);
      setConsoleResult({
        skillSlug: 'python',
        supported: res.supported,
        unsupportedReason: res.unsupportedReason,
        success: res.success,
        error: res.error,
        errorLine: res.errorLine,
        output: res.output.join('\n'),
        steps: res.steps,
      });
    } else {
      const sql = await executeReadOnlySql(bug.sqlSchema ?? '', source);
      setConsoleResult({
        skillSlug: 'sql',
        supported: true,
        success: sql.success,
        error: sql.error,
        columns: sql.columns,
        rows: sql.rows,
      });
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    setErrorBanner(null);
    try {
      await runPreview(code);
      const res = await submitBugFix({
        isSandbox: isSandboxMode,
        bugId: bug.id,
        skillSlug: bug.skillSlug,
        conceptSlug: bug.conceptSlug,
        code,
        hintsUsed,
      });
      setVerifyRes(res);
      if (res.passed) playSuccess();
      else playError();
      await refreshDashboard();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const activeRobotState =
    robotRun?.steps[Math.min(stepIdx, Math.max(0, (robotRun?.steps.length ?? 1) - 1))]?.robotState as
      | RobotExecutionResult['finalState']
      | undefined;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-300">
          <Bug className="h-4 w-4" /> Bug Detective Lab
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">Investigate &amp; Fix Broken Code</h1>
        <p className="text-sm text-slate-400">
          Replay the real faulty execution, study the evidence, use progressive non-spoiler hints, and verify your fix on the server.
        </p>
      </div>

      {/* Challenge Selector */}
      <div className="flex flex-wrap gap-2">
        {BUG_CHALLENGES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setSelectedId(b.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              b.id === bug.id
                ? 'border-rose-400 bg-rose-500/20 text-white'
                : 'border-slate-700 bg-space-900 text-slate-300 hover:border-slate-500'
            }`}
          >
            {b.category}: {b.title}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl px-5 py-3 text-xs text-slate-200">
        <strong className="text-rose-300">Target Goal:</strong> {bug.goal}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <CodeEditor
            value={code}
            onChange={setCode}
            language={bug.skillSlug}
            activeLine={robotRun?.steps[stepIdx]?.line ?? null}
            onRunShortcut={() => void runPreview(code)}
            minHeight="240px"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void runPreview(bug.brokenCode)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Replay Broken Behavior
            </button>
            <button
              type="button"
              onClick={() => void runPreview(code)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200"
            >
              <Play className="h-3.5 w-3.5" /> Test My Fix
            </button>
            <button
              type="button"
              disabled={verifying}
              onClick={() => void handleVerify()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> {verifying ? 'Verifying...' : 'Verify Fix'}
            </button>
          </div>

          <HintLadder hints={bug.hints} hintsUsed={hintsUsed} onUnlockHint={setHintsUsed} />
        </div>

        <div className="space-y-4 lg:col-span-6">
          {bug.mode === 'robot' && bug.scenario && (
            <Suspense
              fallback={
                <div className="flex h-[320px] items-center justify-center rounded-2xl border border-slate-800 bg-[#050a18] text-xs text-cyan-200">
                  Loading 3D Replay Stage...
                </div>
              }
            >
              <RobotLabScene
                scenario={bug.scenario}
                state={
                  activeRobotState ??
                  robotRun?.initialState ?? {
                    x: bug.scenario.start.x,
                    y: bug.scenario.start.y,
                    facing: bug.scenario.startDir,
                    carriedBatteries: 0,
                    pickedCount: 0,
                    deliveredCount: 0,
                    remainingBatteries: bug.scenario.batteries,
                    droppedTiles: [],
                    visitedPath: [bug.scenario.start],
                    movesCount: 0,
                    commandsExecuted: 0,
                    lastAction: 'Ready',
                    lastScan: null,
                    collided: false,
                    collisionLine: null,
                    collisionTile: null,
                    collisionReason: null,
                  }
                }
                heightClass="h-[300px]"
              />
            </Suspense>
          )}

          {errorBanner && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
              {errorBanner}
            </div>
          )}

          {verifyRes?.passed && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-200">
              <CheckCircle2 className="h-5 w-5 text-emerald-300" />
              <span>Bug squashed and recorded in your Skill Evidence!</span>
            </div>
          )}

          <CompilerConsole
            result={consoleResult}
            language={bug.skillSlug}
            errorLine={verifyRes?.errorLine ?? consoleResult?.errorLine}
            testResults={verifyRes?.testResults}
            steps={robotRun?.steps}
            activeStepIndex={stepIdx}
            onSelectStep={(idx) => {
              setPlaying(false);
              setStepIdx(idx);
            }}
          />

          {verifyRes?.mistakeAnalysis && (
            <MistakeDetectiveCard analysis={verifyRes.mistakeAnalysis} />
          )}
        </div>
      </div>
    </div>
  );
}
