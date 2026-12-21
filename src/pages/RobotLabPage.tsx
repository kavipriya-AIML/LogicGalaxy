import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Play,
  RotateCcw,
  Save,
  Send,
  Square,
  Sparkles,
  FlaskConical,
  Bug,
} from 'lucide-react';
import { executeRobotProgram, type RobotExecutionResult } from '@shared/robotEngine';
import { ROBOT_MISSIONS } from '../data/robotMissionsData';
import { useAuth } from '../hooks/useAuth';
import { useAutosave } from '../hooks/useAutosave';
import { useSound } from '../hooks/useSound';
import { saveCodeDraft, type RunMissionResult } from '../services/dataService';
import { submitRobotMission, type RobotSubmitResponse } from '../services/platformService';
import { CodeEditor } from '../components/CodeEditor';
import { CompilerConsole } from '../components/CompilerConsole';
import { LiveMemoryVisualizer } from '../components/LiveMemoryVisualizer';
import { HintLadder } from '../components/HintLadder';
import { MistakeDetectiveCard } from '../components/MistakeDetectiveCard';
import { AIMentorPanel } from '../components/AIMentorPanel';
import { GrowthReplay } from '../components/GrowthReplay';

const RobotLabScene = lazy(() =>
  import('../scenes/RobotLabScene').then((m) => ({ default: m.RobotLabScene }))
);

export function RobotLabPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const mission = ROBOT_MISSIONS.find((m) => m.id === id) ?? ROBOT_MISSIONS[0];

  const { user, isSandboxMode, dashboard, refreshDashboard } = useAuth();
  const { playClick, playStep, playSuccess, playError } = useSound();

  const hydratedRef = useRef<string | null>(null);
  const editedRef = useRef(false);

  const [code, setCode] = useState(
    () => dashboard?.codeDrafts[mission.id]?.code ?? mission.starterCode
  );
  const [hintsUsed, setHintsUsed] = useState(
    () => dashboard?.codeDrafts[mission.id]?.hintsUsed ?? 0
  );
  const [robotRun, setRobotRun] = useState<RobotExecutionResult | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(550);
  const [submitting, setSubmitting] = useState(false);
  const [submitRes, setSubmitRes] = useState<RobotSubmitResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const draft = dashboard?.codeDrafts[mission.id];
    if (hydratedRef.current !== mission.id) {
      hydratedRef.current = mission.id;
      editedRef.current = false;
      setCode(draft?.code ?? mission.starterCode);
      setHintsUsed(draft?.hintsUsed ?? 0);
      setRobotRun(null);
      setSubmitRes(null);
      setSubmitError(null);
      setStepIdx(0);
      setPlaying(false);
      return;
    }
    if (draft && !editedRef.current) {
      setCode(draft.code);
      setHintsUsed(draft.hintsUsed ?? 0);
    }
  }, [mission.id, mission.starterCode, dashboard]);

  useEffect(() => {
    if (!playing || !robotRun || robotRun.steps.length === 0) return;
    const t = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= robotRun.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        playStep();
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(t);
  }, [playing, speedMs, robotRun, playStep]);

  const persistDraft = useCallback(
    async (draftCode: string) => {
      await saveCodeDraft({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        missionId: mission.id,
        code: draftCode,
        hintsUsed,
      });
      await refreshDashboard();
    },
    [user?.id, isSandboxMode, mission.id, hintsUsed, refreshDashboard]
  );

  const { status: saveStatus, retry: retrySave } = useAutosave({
    key: mission.id,
    value: code,
    enabled: true,
    onSave: persistDraft,
  });

  const handleRun = () => {
    playClick();
    setSubmitRes(null);
    setSubmitError(null);
    const res = executeRobotProgram(code, mission.scenario);
    setRobotRun(res);
    setStepIdx(0);
    setPlaying(res.supported && res.steps.length > 1);
  };

  const handleStop = () => {
    setPlaying(false);
  };

  const handleReset = () => {
    setPlaying(false);
    setRobotRun(null);
    setSubmitRes(null);
    setSubmitError(null);
    setStepIdx(0);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await persistDraft(code);
      const run = executeRobotProgram(code, mission.scenario);
      setRobotRun(run);
      setStepIdx(Math.max(0, run.steps.length - 1));
      setPlaying(false);

      const res = await submitRobotMission({
        isSandbox: isSandboxMode,
        missionId: mission.id,
        conceptSlug: mission.conceptSlug,
        code,
        hintsUsed,
      });
      setSubmitRes(res);
      if (res.passed) playSuccess();
      else playError();
      await refreshDashboard();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Mission submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const passedIds = useMemo(() => {
    const s = new Set<string>();
    for (const a of dashboard?.missionAttempts ?? []) if (a.passed) s.add(a.missionId);
    return s;
  }, [dashboard]);

  const activeStep =
    robotRun && robotRun.steps.length > 0
      ? robotRun.steps[Math.min(stepIdx, robotRun.steps.length - 1)]
      : null;

  const displayedRobotState =
    (activeStep?.robotState as RobotExecutionResult['finalState'] | undefined) ??
    robotRun?.initialState ?? {
      x: mission.scenario.start.x,
      y: mission.scenario.start.y,
      facing: mission.scenario.startDir,
      carriedBatteries: 0,
      pickedCount: 0,
      deliveredCount: 0,
      remainingBatteries: mission.scenario.batteries,
      droppedTiles: [],
      visitedPath: [mission.scenario.start],
      movesCount: 0,
      commandsExecuted: 0,
      lastAction: 'Ready',
      lastScan: null,
      collided: false,
      collisionLine: null,
      collisionTile: null,
      collisionReason: null,
    };

  const consoleResult: RunMissionResult | null = robotRun
    ? {
        skillSlug: 'python',
        supported: robotRun.supported,
        unsupportedReason: robotRun.unsupportedReason,
        success: robotRun.success,
        error: robotRun.error,
        errorLine: robotRun.errorLine,
        output: robotRun.output.join('\n'),
        steps: robotRun.steps,
        truncated: robotRun.truncated,
      }
    : null;

  const missionAttempts = useMemo(
    () => (dashboard?.missionAttempts ?? []).filter((a) => a.missionId === mission.id),
    [dashboard?.missionAttempts, mission.id]
  );

  const nextMission = ROBOT_MISSIONS.find((m) => m.order === mission.order + 1);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      {/* Header & Mission Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            Code-Controlled 3D Robotics Laboratory
          </span>
          <h1 className="text-2xl font-extrabold text-white">{mission.title}</h1>
          <p className="text-xs text-slate-400">
            {mission.inputConditions} · Concept: <strong className="text-cyan-300">{mission.conceptSlug}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/bug-detective"
            className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
          >
            <Bug className="h-3.5 w-3.5" /> Bug Detective
          </Link>
          <Link
            to="/what-if"
            className="inline-flex items-center gap-1 rounded-xl border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
          >
            <FlaskConical className="h-3.5 w-3.5" /> What If Simulator
          </Link>
        </div>
      </div>

      {/* Missions 1–6 bar */}
      <div className="flex flex-wrap gap-2">
        {ROBOT_MISSIONS.map((m) => {
          const active = m.id === mission.id;
          const done = passedIds.has(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => navigate(`/robot-lab/${m.id}`)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : done
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-slate-700 bg-space-900 text-slate-300 hover:border-slate-500'
              }`}
            >
              {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
              <span>M{m.order}: {m.difficulty}</span>
            </button>
          );
        })}
      </div>

      {/* Goal Banner */}
      <div className="glass-panel rounded-2xl px-5 py-3 text-xs text-slate-200">
        <span className="font-bold text-cyan-300">Goal:</span> {mission.goalSummary}{' '}
        <span className="mx-2 text-slate-600">|</span>
        <span className="text-slate-300">{mission.instructions}</span>
      </div>

      {submitRes?.passed && (
        <div className="glow-cyan flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/50 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-300" />
            <span>Mission verified across all server &amp; hidden tests!</span>
          </div>
          {nextMission && (
            <Link
              to={`/robot-lab/${nextMission.id}`}
              className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-space-950 hover:bg-emerald-400"
            >
              Next: {nextMission.title} →
            </Link>
          )}
        </div>
      )}

      {/* Main Workspace: LEFT Editor | RIGHT 3D Robot + Live Memory */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <CodeEditor
            value={code}
            onChange={(next) => {
              editedRef.current = true;
              setCode(next);
            }}
            language="python"
            activeLine={activeStep?.line ?? null}
            onRunShortcut={handleRun}
            minHeight="310px"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRun}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Play className="h-3.5 w-3.5" /> Run Code
            </button>
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 px-3 py-2 text-xs font-semibold text-slate-200"
            >
              <Square className="h-3.5 w-3.5" /> Stop
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 px-3 py-2 text-xs font-semibold text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
            <button
              type="button"
              onClick={() => void persistDraft(code)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 px-3 py-2 text-xs font-semibold text-slate-200"
            >
              <Save className="h-3.5 w-3.5" /> Save Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white shadow hover:brightness-110 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? 'Verifying...' : 'Submit Mission'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>
              Commands: <code className="text-cyan-300">move()</code>,{' '}
              <code className="text-cyan-300">turn_left()</code>,{' '}
              <code className="text-cyan-300">turn_right()</code>,{' '}
              <code className="text-cyan-300">pick()</code>,{' '}
              <code className="text-cyan-300">drop()</code>,{' '}
              <code className="text-cyan-300">scan()</code>
            </span>
            <span>
              {saveStatus === 'saving'
                ? 'Saving...'
                : saveStatus === 'saved'
                ? 'Draft saved'
                : saveStatus === 'error'
                ? (
                  <button type="button" onClick={retrySave} className="text-rose-300 underline">
                    Save failed · Retry
                  </button>
                )
                : ''}
            </span>
          </div>

          <HintLadder
            hints={mission.hints}
            hintsUsed={hintsUsed}
            onUnlockHint={(lvl) => setHintsUsed(lvl)}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <Suspense
            fallback={
              <div className="flex h-[340px] items-center justify-center rounded-2xl border border-slate-800 bg-[#050a18] text-sm text-cyan-200">
                Initializing 3D Robotics Laboratory...
              </div>
            }
          >
            <RobotLabScene scenario={mission.scenario} state={displayedRobotState} />
          </Suspense>

          <LiveMemoryVisualizer
            supported={robotRun?.supported ?? true}
            unsupportedReason={robotRun?.unsupportedReason}
            steps={robotRun?.steps ?? []}
            stepIdx={stepIdx}
            playing={playing}
            speedMs={speedMs}
            onTogglePlay={() => setPlaying((p) => !p)}
            onPrev={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            onNext={() => {
              setPlaying(false);
              playStep();
              setStepIdx((i) => Math.min((robotRun?.steps.length ?? 1) - 1, i + 1));
            }}
            onRestart={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            onScrub={(idx) => {
              setPlaying(false);
              setStepIdx(idx);
            }}
            onSpeedChange={setSpeedMs}
          />
        </div>
      </div>

      {submitError && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
          {submitError}
        </div>
      )}

      {/* BOTTOM: Tabbed Compiler Console + AI Mentor */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <CompilerConsole
            result={consoleResult}
            language="python"
            errorLine={submitRes?.errorLine ?? robotRun?.errorLine}
            testResults={submitRes?.testResults}
            steps={robotRun?.steps}
            activeStepIndex={stepIdx}
            onSelectStep={(idx) => {
              setPlaying(false);
              setStepIdx(idx);
            }}
            title="Robot Lab Compiler Console"
          />
          {submitRes?.mistakeAnalysis && (
            <MistakeDetectiveCard analysis={submitRes.mistakeAnalysis} />
          )}
        </div>
        <div className="lg:col-span-5">
          <AIMentorPanel
            skillSlug="python"
            conceptSlug={mission.conceptSlug}
            missionTitle={mission.title}
            objective={mission.instructions}
            code={code}
            errorMessage={submitRes?.errorMessage ?? robotRun?.error}
            latestFeedback={submitRes?.feedback ?? null}
          />
        </div>
      </div>

      <GrowthReplay attempts={missionAttempts} />
    </div>
  );
}
