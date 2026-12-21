import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Play,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react';
import { MISSIONS_DATA } from '../data/missionsData';
import { useAuth } from '../hooks/useAuth';
import { useAutosave } from '../hooks/useAutosave';
import { useSound } from '../hooks/useSound';
import {
  runMissionCode,
  saveCodeDraft,
  submitMissionAttempt,
  type RunMissionResult,
  type SubmitMissionResult,
} from '../services/dataService';
import { CodeEditor } from '../components/CodeEditor';
import { CompilerConsole } from '../components/CompilerConsole';
import { HintLadder } from '../components/HintLadder';
import { MistakeDetectiveCard } from '../components/MistakeDetectiveCard';
import { AIMentorPanel } from '../components/AIMentorPanel';
import { WhatIfLab } from '../components/WhatIfLab';
import { GrowthReplay } from '../components/GrowthReplay';

const CodeTimeMachineScene = lazy(() =>
  import('../scenes/CodeTimeMachineScene').then((m) => ({ default: m.CodeTimeMachineScene }))
);

export function MissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const mission = MISSIONS_DATA.find((m) => m.id === id);

  const { user, isSandboxMode, dashboard, refreshDashboard } = useAuth();
  const { playClick, playSuccess, playError } = useSound();

  const savedDraft = mission ? dashboard?.codeDrafts[mission.id] : undefined;
  const hydratedKeyRef = useRef<string | null>(null);
  const editedSinceLoadRef = useRef<boolean>(false);

  const [code, setCode] = useState<string>(() => savedDraft?.code ?? mission?.starterCode ?? '');
  const [hintsUsed, setHintsUsed] = useState<number>(() => savedDraft?.hintsUsed ?? 0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<RunMissionResult | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitMissionResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showTimeMachine, setShowTimeMachine] = useState(false);
  const [traceIdx, setTraceIdx] = useState(0);
  const [celebration, setCelebration] = useState<string | null>(null);

  useEffect(() => {
    if (!mission) return;
    const isNewMission = hydratedKeyRef.current !== mission.id;
    const draft = dashboard?.codeDrafts[mission.id];

    if (isNewMission) {
      hydratedKeyRef.current = mission.id;
      editedSinceLoadRef.current = false;
      setCode(draft?.code ?? mission.starterCode);
      setHintsUsed(draft?.hintsUsed ?? 0);
      setRunResult(null);
      setSubmitResult(null);
      setSubmitError(null);
      setCelebration(null);
      return;
    }

    // Async draft recovery after direct reload / next-day sign-in
    if (draft && !editedSinceLoadRef.current) {
      setCode(draft.code);
      setHintsUsed(draft.hintsUsed ?? 0);
    }
  }, [mission?.id, dashboard]);

  const handlePersistDraft = useCallback(
    async (draftCode: string) => {
      if (!mission) return;
      await saveCodeDraft({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        missionId: mission.id,
        code: draftCode,
        hintsUsed,
      });
      await refreshDashboard();
    },
    [mission, user?.id, isSandboxMode, hintsUsed, refreshDashboard]
  );

  const { status: saveStatus, errorMsg: saveError, retry: retrySave } = useAutosave({
    key: mission?.id ?? 'none',
    value: code,
    enabled: Boolean(mission && !mission.comingSoon),
    onSave: handlePersistDraft,
  });

  const missionAttempts = useMemo(
    () => (dashboard?.missionAttempts ?? []).filter((a) => a.missionId === mission?.id),
    [dashboard?.missionAttempts, mission?.id]
  );

  const standardPassed = missionAttempts.some((a) => a.passed && !a.isWhatIf);
  const whatIfPassed = missionAttempts.some((a) => a.passed && a.isWhatIf);

  if (!mission) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="text-xl font-bold text-white">Mission not found</h1>
        <Link to="/missions" className="mt-4 inline-block text-sm text-cyan-300 hover:underline">
          ← Back to Missions
        </Link>
      </div>
    );
  }

  const handleRun = async () => {
    if (running || mission.comingSoon) return;
    playClick();
    setRunning(true);
    try {
      const res = await runMissionCode({
        isSandbox: isSandboxMode,
        mission,
        code,
        isWhatIf: false,
      });
      setRunResult(res);
      setTraceIdx(0);
    } catch (err) {
      setRunResult({
        skillSlug: mission.skillSlug as 'python' | 'sql',
        supported: true,
        success: false,
        error: err instanceof Error ? err.message : 'Run failed',
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async (isWhatIf: boolean, prediction?: string) => {
    if (submitting || mission.comingSoon) return;
    setSubmitting(true);
    setCelebration(null);
    setSubmitError(null);
    try {
      await saveCodeDraft({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        missionId: mission.id,
        code,
        hintsUsed,
      });
      const res = await submitMissionAttempt({
        isSandbox: isSandboxMode,
        mission,
        code,
        isWhatIf,
        whatIfPrediction: prediction,
        hintsUsed,
      });
      setSubmitResult(res);
      if (res.passed) {
        playSuccess();
        setCelebration(
          isWhatIf
            ? `Edge case mastered! Your ${mission.skillSlug.toUpperCase()} district gained new status.`
            : `Mission complete! ${res.awardedBadges.length > 0 ? `Unlocked badge(s): ${res.awardedBadges.join(', ')}` : ''}`
        );
      } else {
        playError();
      }
      await refreshDashboard();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeStep =
    showTimeMachine && runResult?.steps && runResult.steps.length > 0
      ? runResult.steps[Math.min(traceIdx, runResult.steps.length - 1)]
      : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/missions"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-cyan-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Mission Library
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-white">{mission.title}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 font-semibold uppercase text-cyan-200">
              {mission.skillSlug}
            </span>
            <span>{mission.planetArea}</span>
            <span>· Concept: {mission.conceptSlug}</span>
            <span>· Difficulty: {mission.difficulty}</span>
          </div>
        </div>

        {/* Autosave indicator */}
        <div className="flex items-center gap-2 text-xs">
          {saveStatus === 'saving' && <span className="text-cyan-300">Saving draft...</span>}
          {saveStatus === 'saved' && (
            <span className="text-emerald-300">Draft saved</span>
          )}
          {saveStatus === 'error' && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/50 bg-rose-500/15 px-3 py-1 text-rose-200">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Save failed: {saveError}</span>
              <button
                type="button"
                onClick={retrySave}
                className="inline-flex items-center gap-1 underline"
              >
                <RefreshCw className="h-3 w-3" /> Retry
              </button>
            </div>
          )}
        </div>
      </div>

      {celebration && (
        <div className="glow-cyan flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/50 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-300" />
            <span>{celebration}</span>
          </div>
          <Link to="/dashboard" className="text-xs underline">
            View Galaxy Evolution →
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Story, Objective, Hints, AI Mentor */}
        <div className="space-y-4 lg:col-span-5">
          <div className="glass-panel space-y-3 rounded-2xl p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-300">Mission Brief</h2>
            <p className="text-sm leading-relaxed text-slate-300">{mission.story}</p>
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-xs leading-relaxed text-cyan-100">
              <strong>Objective:</strong> {mission.objective}
            </div>

            <div>
              <h3 className="mb-1.5 text-xs font-bold uppercase text-slate-400">Examples</h3>
              <div className="space-y-1.5">
                {mission.examples.map((ex, idx) => (
                  <div key={idx} className="rounded-lg bg-space-950/80 px-3 py-2 font-mono text-[11px] text-slate-200">
                    <div>Input: {ex.input}</div>
                    <div className="text-emerald-300">Expected: {ex.output}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <HintLadder
            hints={mission.hints}
            hintsUsed={hintsUsed}
            onUnlockHint={(next) => setHintsUsed(next)}
          />

          <AIMentorPanel
            skillSlug={mission.skillSlug as 'python' | 'sql'}
            conceptSlug={mission.conceptSlug}
            missionTitle={mission.title}
            objective={mission.objective}
            code={code}
            errorMessage={submitResult?.errorMessage ?? runResult?.error}
            latestFeedback={submitResult?.feedback ?? null}
          />
        </div>

        {/* Right column: Code Editor, Output, Time Machine, What If Lab */}
        <div className="space-y-4 lg:col-span-7">
          <CodeEditor
            value={code}
            onChange={(next) => {
              editedSinceLoadRef.current = true;
              setCode(next);
              setRunResult(null);
              setSubmitResult(null);
              setSubmitError(null);
              setShowTimeMachine(false);
            }}
            language={mission.skillSlug as 'python' | 'sql' | 'javascript'}
            activeLine={activeStep?.line ?? null}
            onRunShortcut={handleRun}
            minHeight="260px"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={running}
                onClick={handleRun}
                className="flex items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{running ? 'Running...' : 'Run Code'}</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit(false)}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2 text-xs font-bold text-white shadow hover:brightness-110 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? 'Submitting...' : 'Submit Solution'}</span>
              </button>
            </div>

            {mission.skillSlug === 'python' && (
              <button
                type="button"
                onClick={() => {
                  if (!runResult) void handleRun();
                  setShowTimeMachine((v) => !v);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{showTimeMachine ? 'Hide 3D Time Machine' : 'Visualize in 3D Time Machine'}</span>
              </button>
            )}
          </div>

          {/* 3D Time Machine inline preview */}
          {showTimeMachine && mission.skillSlug === 'python' && runResult && (
            <div className="space-y-2 rounded-2xl border border-violet-500/30 bg-space-900/60 p-3">
              <Suspense fallback={<div className="p-6 text-center text-xs text-cyan-200">Loading 3D Stage...</div>}>
                <CodeTimeMachineScene
                  step={activeStep}
                  supported={runResult.supported}
                  unsupportedReason={runResult.unsupportedReason}
                />
              </Suspense>
              {runResult.supported && (runResult.steps?.length ?? 0) > 0 && (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setTraceIdx((i) => Math.max(0, i - 1))}
                    className="rounded-lg border border-slate-700 px-3 py-1 text-slate-200"
                  >
                    Prev Step
                  </button>
                  <span className="text-slate-300">
                    Step {traceIdx + 1} / {runResult.steps!.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTraceIdx((i) => Math.min(runResult.steps!.length - 1, i + 1))}
                    className="rounded-lg border border-slate-700 px-3 py-1 text-slate-200"
                  >
                    Next Step
                  </button>
                </div>
              )}
            </div>
          )}

          <CompilerConsole
            result={runResult}
            running={running}
            language={mission.skillSlug as 'python' | 'sql' | 'javascript'}
            errorLine={submitResult?.errorLine ?? runResult?.errorLine}
          />
          {submitError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-950/35 px-4 py-3 text-xs text-rose-200"
            >
              <span>{submitError}</span>
              <button
                type="button"
                onClick={() => void handleSubmit(false)}
                className="rounded-lg border border-rose-400/50 bg-rose-500/20 px-3 py-1 font-semibold text-white hover:bg-rose-500/30"
              >
                Retry Submit
              </button>
            </div>
          )}
          {submitResult && <div className="glass-panel space-y-3 rounded-2xl p-4">
            <p className={submitResult.passed ? 'font-semibold text-emerald-300' : 'font-semibold text-rose-300'}>
              {submitResult.passed ? 'All test checks passed!' : 'Some checks did not pass yet.'}
            </p>
            {submitResult.errorMessage && <pre className="whitespace-pre-wrap break-words text-xs text-rose-300">{submitResult.errorMessage}</pre>}
            {submitResult.mistakeAnalysis && <MistakeDetectiveCard analysis={submitResult.mistakeAnalysis} />}
          </div>}

          {/* What If Lab */}
          <WhatIfLab
            mission={mission}
            standardPassed={standardPassed}
            whatIfPassed={whatIfPassed}
            submitting={submitting}
            onSubmitWhatIf={(pred) => void handleSubmit(true, pred)}
          />
        </div>
      </div>

      {/* Growth Replay */}
      <GrowthReplay attempts={missionAttempts} />
    </div>
  );
}
