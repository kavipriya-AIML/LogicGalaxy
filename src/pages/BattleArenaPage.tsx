import { Suspense, lazy, useEffect, useState } from 'react';
import { Flame, Play, Send, Timer, Trophy } from 'lucide-react';
import { executeRobotProgram, type RobotExecutionResult } from '@shared/robotEngine';
import { ROBOT_MISSIONS } from '../data/robotMissionsData';
import { BUG_CHALLENGES } from '../data/bugDetectiveData';
import { useAuth } from '../hooks/useAuth';
import {
  getBattleRecords,
  getDailyChallengeMission,
  saveBattleRecord,
  submitBugFix,
  submitRobotMission,
} from '../services/platformService';
import type { BattleRecord } from '../types';
import { CodeEditor } from '../components/CodeEditor';
import { CompilerConsole, type CompilerTestResult } from '../components/CompilerConsole';

const RobotLabScene = lazy(() =>
  import('../scenes/RobotLabScene').then((m) => ({ default: m.RobotLabScene }))
);

type ArenaMode = BattleRecord['mode'];

const ARENA_MODES: Array<{ id: ArenaMode; label: string; timedSeconds: number | null; desc: string }> = [
  { id: 'practice', label: 'Practice Challenge', timedSeconds: null, desc: 'Untimed run focused purely on correctness.' },
  { id: 'daily', label: 'Daily Challenge', timedSeconds: null, desc: "Today's deterministic LogicGalaxy challenge." },
  { id: 'logic', label: 'Logic Challenge', timedSeconds: 240, desc: 'Sensor-driven navigation with hidden obstacle tests.' },
  { id: 'aptitude', label: 'Aptitude Challenge', timedSeconds: 180, desc: 'Single-player numerical budgeting & ratio challenge.' },
  { id: 'debugging', label: 'Debugging Challenge', timedSeconds: 150, desc: 'Fix a broken program before time expires.' },
  { id: 'communication', label: 'Communication Challenge', timedSeconds: 180, desc: 'Choose the strongest response to a real misunderstanding.' },
];

export function BattleArenaPage() {
  const { isSandboxMode, refreshDashboard } = useAuth();
  const [mode, setMode] = useState<ArenaMode>('practice');
  const [records, setRecords] = useState<BattleRecord[]>(() => getBattleRecords());

  const daily = getDailyChallengeMission();
  const activeRobotMission =
    mode === 'logic'
      ? ROBOT_MISSIONS[4]
      : mode === 'speed'
      ? ROBOT_MISSIONS[3]
      : mode === 'daily'
      ? daily
      : ROBOT_MISSIONS[0];
  const activeBug = BUG_CHALLENGES[0];
  const isDebug = mode === 'debugging';

  const [code, setCode] = useState(isDebug ? activeBug.brokenCode : activeRobotMission.starterCode);
  const [elapsed, setElapsed] = useState(0);
  const [activeTimer, setActiveTimer] = useState(true);
  const [robotRun, setRobotRun] = useState<RobotExecutionResult | null>(null);
  const [tests, setTests] = useState<CompilerTestResult[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const modeCfg = ARENA_MODES.find((m) => m.id === mode)!;

  useEffect(() => {
    setCode(isDebug ? activeBug.brokenCode : activeRobotMission.starterCode);
    setElapsed(0);
    setActiveTimer(true);
    setRobotRun(null);
    setTests([]);
    setBanner(null);
  }, [mode, isDebug, activeBug.brokenCode, activeRobotMission.starterCode]);

  useEffect(() => {
    if (!activeTimer) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [activeTimer]);

  const [untimed, setUntimed] = useState(false);
  const [nonCodingAnswer, setNonCodingAnswer] = useState('');
  const [nonCodingFeedback, setNonCodingFeedback] = useState<string | null>(null);
  const timeLeft =
    !untimed && modeCfg.timedSeconds !== null ? Math.max(0, modeCfg.timedSeconds - elapsed) : null;

  const personalBest = records
    .filter((r) => r.mode === mode && r.passed)
    .sort((a, b) => b.accuracyPct - a.accuracyPct || a.elapsedSeconds - b.elapsedSeconds)[0];

  const handleRun = () => {
    const scenario = isDebug ? activeBug.scenario! : activeRobotMission.scenario;
    setRobotRun(executeRobotProgram(code, scenario));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setBanner(null);
    try {
      const scenario = isDebug ? activeBug.scenario! : activeRobotMission.scenario;
      setRobotRun(executeRobotProgram(code, scenario));

      const res = isDebug
        ? await submitBugFix({
            isSandbox: isSandboxMode,
            bugId: activeBug.id,
            skillSlug: activeBug.skillSlug,
            conceptSlug: activeBug.conceptSlug,
            code,
            hintsUsed: 0,
          })
        : await submitRobotMission({
            isSandbox: isSandboxMode,
            missionId: activeRobotMission.id,
            conceptSlug: activeRobotMission.conceptSlug,
            code,
            hintsUsed: 0,
          });

      setTests(res.testResults);
      const passedCount = res.testResults.filter((t) => t.passed).length;
      const totalCount = Math.max(1, res.testResults.length);
      const accuracyPct = Math.round((passedCount / totalCount) * 100);

      const rec: BattleRecord = {
        id: crypto.randomUUID(),
        mode,
        challengeId: isDebug ? activeBug.id : activeRobotMission.id,
        passed: res.passed,
        accuracyPct,
        testsPassed: passedCount,
        testsTotal: totalCount,
        elapsedSeconds: elapsed,
        completedAt: new Date().toISOString(),
      };
      setRecords(saveBattleRecord(rec));
      setActiveTimer(!res.passed);
      setBanner(
        res.passed
          ? `Challenge complete! Accuracy: ${accuracyPct}% (${passedCount}/${totalCount} tests) in ${elapsed}s.`
          : `Passed ${passedCount}/${totalCount} tests (${accuracyPct}%). Correctness is scored first — refine and resubmit.`
      );
      await refreshDashboard();
    } catch (err) {
      setBanner(err instanceof Error ? err.message : 'Grading server unavailable.');
    } finally {
      setSubmitting(false);
    }
  };

  const targetScenario = isDebug ? activeBug.scenario! : activeRobotMission.scenario;
  const shownState = robotRun?.finalState ?? {
    x: targetScenario.start.x,
    y: targetScenario.start.y,
    facing: targetScenario.startDir,
    carriedBatteries: 0,
    pickedCount: 0,
    deliveredCount: 0,
    remainingBatteries: targetScenario.batteries,
    droppedTiles: [],
    visitedPath: [targetScenario.start],
    movesCount: 0,
    commandsExecuted: 0,
    lastAction: 'Ready',
    lastScan: null,
    collided: false,
    collisionLine: null,
    collisionTile: null,
    collisionReason: null,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-violet-200">
            <Flame className="h-3.5 w-3.5" /> Single-Player Benchmark Mode
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-white">Skill Battle Arena</h1>
          <p className="text-xs text-slate-400">
            Scored primarily on correctness. No fake live opponents or fake leaderboards — real personal bests only.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <div className="glass-panel flex items-center gap-2 rounded-xl px-4 py-2">
            <Timer className="h-4 w-4 text-cyan-300" />
            <span>
              {timeLeft !== null ? `Time left: ${timeLeft}s` : `Elapsed: ${elapsed}s (Untimed)`}
            </span>
          </div>
          <div className="glass-panel flex items-center gap-2 rounded-xl px-4 py-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            <span>
              Personal Best:{' '}
              {personalBest
                ? `${personalBest.accuracyPct}% in ${personalBest.elapsedSeconds}s`
                : 'None yet'}
            </span>
          </div>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid gap-2 sm:grid-cols-5">
        {ARENA_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-xl border p-3 text-left transition ${
              mode === m.id
                ? 'border-cyan-400 bg-cyan-500/15 text-white'
                : 'border-slate-800 bg-space-950/70 text-slate-300 hover:border-slate-600'
            }`}
          >
            <div className="text-xs font-bold">{m.label}</div>
            <div className="mt-0.5 text-[10px] text-slate-400">
              {m.timedSeconds ? `${m.timedSeconds}s target` : 'Untimed'}
            </div>
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl px-5 py-3 text-xs text-slate-200">
        <strong className="text-cyan-300">{isDebug ? activeBug.title : activeRobotMission.title}:</strong>{' '}
        {isDebug ? activeBug.goal : activeRobotMission.goalSummary}
      </div>

      {banner && (
        <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-xs font-semibold text-cyan-100">
          {banner}
        </div>
      )}

      {mode === 'aptitude' || mode === 'communication' ? (
        <div className="glass-panel space-y-4 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              {mode === 'aptitude'
                ? 'Single-Player Aptitude Challenge (No Fake Opponents)'
                : 'Single-Player Communication Challenge (No Fake Opponents)'}
            </h2>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={untimed}
                onChange={(e) => setUntimed(e.target.checked)}
                className="accent-cyan-400"
              />
              Untimed Mode
            </label>
          </div>

          {mode === 'aptitude' ? (
            <>
              <p className="text-sm text-slate-200">
                A club has a <strong>12,000</strong> unit budget. Transport costs <strong>35%</strong> and materials cost <strong>4,200</strong> units. How many units remain?
              </p>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={nonCodingAnswer}
                  onChange={(e) => setNonCodingAnswer(e.target.value)}
                  placeholder="Enter remaining units..."
                  className="w-full max-w-xs rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const ok = Number(nonCodingAnswer) === 3600;
                    setNonCodingFeedback(
                      ok
                        ? 'Correct! 35% of 12,000 = 4,200. 12,000 − 4,200 − 4,200 = 3,600 units.'
                        : 'Not quite — compute 0.35 × 12,000 (4,200), add materials (4,200), and subtract from 12,000.'
                    );
                    const rec: BattleRecord = {
                      id: crypto.randomUUID(),
                      mode,
                      challengeId: 'arena-apt-1',
                      passed: ok,
                      accuracyPct: ok ? 100 : 0,
                      testsPassed: ok ? 1 : 0,
                      testsTotal: 1,
                      elapsedSeconds: elapsed,
                      completedAt: new Date().toISOString(),
                    };
                    setRecords(saveBattleRecord(rec));
                  }}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2 text-xs font-bold text-white"
                >
                  Check Answer
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-200">
                During your class presentation, a classmate misunderstands your explanation. What is the best next response?
              </p>
              <div className="grid gap-2">
                {[
                  'Repeat the exact same sentence more slowly',
                  'Ask what was unclear and explain using a simple example',
                  'Ignore the question and keep moving',
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setNonCodingAnswer(opt)}
                    className={`rounded-xl border px-4 py-3 text-left text-xs ${
                      nonCodingAnswer === opt
                        ? 'border-violet-400 bg-violet-500/15 text-white'
                        : 'border-slate-800 bg-space-950 text-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!nonCodingAnswer}
                onClick={() => {
                  const ok = nonCodingAnswer.startsWith('Ask what was unclear');
                  setNonCodingFeedback(
                    ok
                      ? 'Correct! Checking what was unclear and illustrating with an example resolves confusion constructively.'
                      : 'Tip: repeating identical wording or ignoring questions leaves the misunderstanding unresolved.'
                  );
                  const rec: BattleRecord = {
                    id: crypto.randomUUID(),
                    mode,
                    challengeId: 'arena-comm-1',
                    passed: ok,
                    accuracyPct: ok ? 100 : 0,
                    testsPassed: ok ? 1 : 0,
                    testsTotal: 1,
                    elapsedSeconds: elapsed,
                    completedAt: new Date().toISOString(),
                  };
                  setRecords(saveBattleRecord(rec));
                }}
                className="rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Submit Response
              </button>
            </>
          )}

          {nonCodingFeedback && (
            <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3 text-xs text-cyan-100">
              {nonCodingFeedback}
            </div>
          )}
        </div>
      ) : (
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <CodeEditor value={code} onChange={setCode} language="python" minHeight="250px" />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleRun}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200"
            >
              <Play className="h-3.5 w-3.5" /> Run Code
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> {submitting ? 'Scoring...' : 'Submit Challenge'}
            </button>
          </div>
          <CompilerConsole
            result={
              robotRun
                ? {
                    skillSlug: 'python',
                    supported: robotRun.supported,
                    unsupportedReason: robotRun.unsupportedReason,
                    success: robotRun.success,
                    error: robotRun.error,
                    errorLine: robotRun.errorLine,
                    output: robotRun.output.join('\n'),
                    steps: robotRun.steps,
                  }
                : null
            }
            language="python"
            testResults={tests}
          />
        </div>

        <div className="lg:col-span-6">
          <Suspense fallback={<div className="h-[340px] rounded-2xl bg-[#050a18]" />}>
            <RobotLabScene scenario={targetScenario} state={shownState} heightClass="h-[360px]" />
          </Suspense>
        </div>
      </div>
      )}
    </div>
  );
}
