import { Suspense, lazy, useState } from 'react';
import { FlaskConical, Play } from 'lucide-react';
import { executeRobotProgram, type RobotExecutionResult, type RobotScenario } from '@shared/robotEngine';
import { executeReadOnlySql, type BrowserSqlResult } from '../services/sqlClient';
import { ROBOT_MISSIONS } from '../data/robotMissionsData';
import { CodeEditor } from '../components/CodeEditor';

const RobotLabScene = lazy(() =>
  import('../scenes/RobotLabScene').then((m) => ({ default: m.RobotLabScene }))
);

const SQL_ORIGINAL_SCHEMA = `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, ticket_code TEXT);
INSERT INTO passengers VALUES (1, 'Aria', 'NV-101'), (2, 'Leo', NULL), (3, 'Mina', 'NV-104');`;
const SQL_CHANGED_SCHEMA = `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, ticket_code TEXT);
INSERT INTO passengers VALUES (1, 'Aria', 'NV-101'), (2, 'Leo', NULL), (3, 'Mina', '');`;

export function WhatIfSimulatorPage() {
  const [mode, setMode] = useState<'robot' | 'sql' | 'aptitude' | 'communication' | 'business'>('robot');
  // Multi-skill What If states
  const [aptPred, setAptPred] = useState('');
  const [aptRan, setAptRan] = useState(false);
  const [commPred, setCommPred] = useState('More structured, less slang, and focus on learning outcomes');
  const [commDraft, setCommDraft] = useState('');
  const [commRan, setCommRan] = useState(false);
  const [bizChoice, setBizChoice] = useState('Temporarily prioritize high-margin items and alert customers to revised lead times');
  const [bizRan, setBizRan] = useState(false);

  // Robot What-If state
  const [missionId, setMissionId] = useState(ROBOT_MISSIONS[0].id);
  const mission = ROBOT_MISSIONS.find((m) => m.id === missionId) ?? ROBOT_MISSIONS[0];
  const [robotCode, setRobotCode] = useState(`for i in range(3):\n    robot.move()`);
  const [startX, setStartX] = useState(mission.scenario.start.x);
  const [obsX, setObsX] = useState<number>(2);
  const [obsEnabled, setObsEnabled] = useState(true);
  const [prediction, setPrediction] = useState('The robot collides with the obstacle');
  const [origRun, setOrigRun] = useState<RobotExecutionResult | null>(null);
  const [changedRun, setChangedRun] = useState<RobotExecutionResult | null>(null);
  const [viewMode, setViewMode] = useState<'original' | 'changed'>('changed');

  // SQL What-If state
  const [sqlCode, setSqlCode] = useState(
    `SELECT id, name FROM passengers WHERE ticket_code IS NULL ORDER BY id ASC;`
  );
  const [sqlPrediction, setSqlPrediction] = useState('IS NULL misses Mina because empty string "" is not NULL');
  const [sqlOrig, setSqlOrig] = useState<BrowserSqlResult | null>(null);
  const [sqlChanged, setSqlChanged] = useState<BrowserSqlResult | null>(null);

  const changedScenario: RobotScenario = {
    ...mission.scenario,
    id: `${mission.id}-custom-whatif`,
    label: 'Changed Inputs',
    start: { x: startX, y: mission.scenario.start.y },
    obstacles: obsEnabled ? [{ x: obsX, y: mission.scenario.start.y }] : [],
  };

  const runRobotExperiment = () => {
    const o = executeRobotProgram(robotCode, mission.scenario);
    const c = executeRobotProgram(robotCode, changedScenario);
    setOrigRun(o);
    setChangedRun(c);
    setViewMode('changed');
  };

  const runSqlExperiment = async () => {
    const o = await executeReadOnlySql(SQL_ORIGINAL_SCHEMA, sqlCode);
    const c = await executeReadOnlySql(SQL_CHANGED_SCHEMA, sqlCode);
    setSqlOrig(o);
    setSqlChanged(c);
  };

  const activeScenario = viewMode === 'original' ? mission.scenario : changedScenario;
  const activeState =
    (viewMode === 'original' ? origRun?.finalState : changedRun?.finalState) ?? {
      x: activeScenario.start.x,
      y: activeScenario.start.y,
      facing: activeScenario.startDir,
      carriedBatteries: 0,
      pickedCount: 0,
      deliveredCount: 0,
      remainingBatteries: activeScenario.batteries,
      droppedTiles: [],
      visitedPath: [activeScenario.start],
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
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-300">
            <FlaskConical className="h-4 w-4" /> What If Simulator
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Predict, Mutate Inputs &amp; Replay</h1>
          <p className="text-sm text-slate-400">
            Predict what changes before executing, then compare the original and changed runs side by side.
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl border border-slate-700 bg-space-950 p-1 text-xs font-bold">
          {([
            ['robot', 'Robot Inputs'],
            ['sql', 'SQL Rows'],
            ['aptitude', 'Aptitude'],
            ['communication', 'Communication'],
            ['business', 'Business'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`rounded-lg px-3 py-1.5 ${mode === id ? 'bg-violet-500/25 text-violet-200' : 'text-slate-400 hover:text-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'robot' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="glass-panel space-y-3 rounded-2xl p-4 text-xs">
              <label className="block">
                <span className="text-slate-400">Base Scenario</span>
                <select
                  value={missionId}
                  onChange={(e) => {
                    const next = ROBOT_MISSIONS.find((m) => m.id === e.target.value) ?? ROBOT_MISSIONS[0];
                    setMissionId(next.id);
                    setStartX(next.scenario.start.x);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-space-950 px-3 py-2 text-white"
                >
                  {ROBOT_MISSIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-slate-400">Changed Start X: {startX}</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, mission.scenario.width - 2)}
                    value={startX}
                    onChange={(e) => setStartX(Number(e.target.value))}
                    className="mt-1 w-full accent-cyan-400"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-400">Obstacle X: {obsX}</span>
                  <input
                    type="range"
                    min={1}
                    max={mission.scenario.width - 1}
                    value={obsX}
                    onChange={(e) => setObsX(Number(e.target.value))}
                    className="mt-1 w-full accent-amber-400"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-slate-200">
                <input
                  type="checkbox"
                  checked={obsEnabled}
                  onChange={(e) => setObsEnabled(e.target.checked)}
                  className="accent-amber-400"
                />
                Place obstacle at ({obsX}, {mission.scenario.start.y})
              </label>

              <label className="block">
                <span className="font-semibold text-violet-300">Your Prediction (before running)</span>
                <input
                  type="text"
                  value={prediction}
                  onChange={(e) => setPrediction(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-space-950 px-3 py-2 text-white"
                />
              </label>
            </div>

            <CodeEditor value={robotCode} onChange={setRobotCode} language="python" minHeight="170px" />

            <button
              type="button"
              onClick={runRobotExperiment}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 py-2.5 text-sm font-bold text-white"
            >
              <Play className="h-4 w-4" /> Run Original &amp; Changed Comparison
            </button>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('original')}
                className={`rounded-lg border px-3 py-1.5 font-semibold ${
                  viewMode === 'original'
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-700 bg-space-900 text-slate-400'
                }`}
              >
                Replay Original
              </button>
              <button
                type="button"
                onClick={() => setViewMode('changed')}
                className={`rounded-lg border px-3 py-1.5 font-semibold ${
                  viewMode === 'changed'
                    ? 'border-violet-400 bg-violet-500/20 text-white'
                    : 'border-slate-700 bg-space-900 text-slate-400'
                }`}
              >
                Replay Changed
              </button>
            </div>

            <Suspense fallback={<div className="h-[320px] rounded-2xl bg-[#050a18]" />}>
              <RobotLabScene scenario={activeScenario} state={activeState} />
            </Suspense>

            {origRun && changedRun && (
              <div className="glass-panel grid gap-3 rounded-2xl p-4 text-xs sm:grid-cols-3">
                <div>
                  <div className="font-bold uppercase text-violet-300">Prediction</div>
                  <p className="mt-1 text-slate-200">{prediction}</p>
                </div>
                <div>
                  <div className="font-bold uppercase text-cyan-300">Original Result</div>
                  <p className="mt-1 text-slate-200">
                    {origRun.finalState.collided
                      ? `Collided (${origRun.finalState.collisionReason})`
                      : `Ended (${origRun.finalState.x}, ${origRun.finalState.y}), ${origRun.finalState.movesCount} move(s)`}
                  </p>
                </div>
                <div>
                  <div className="font-bold uppercase text-amber-300">Changed Result</div>
                  <p className="mt-1 text-slate-200">
                    {changedRun.finalState.collided
                      ? `Collided: ${changedRun.finalState.collisionReason}`
                      : `Ended (${changedRun.finalState.x}, ${changedRun.finalState.y}), ${changedRun.finalState.movesCount} move(s)`}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="glass-panel space-y-2 rounded-2xl p-4 text-xs text-slate-300">
              <div><strong className="text-cyan-300">Original rows:</strong> Aria (NV-101), Leo (NULL), Mina (NV-104)</div>
              <div><strong className="text-amber-300">Changed rows:</strong> Aria (NV-101), Leo (NULL), Mina (&quot;&quot; empty string)</div>
              <label className="block pt-1">
                <span className="font-semibold text-violet-300">Prediction before running</span>
                <input
                  type="text"
                  value={sqlPrediction}
                  onChange={(e) => setSqlPrediction(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-space-950 px-3 py-2 text-white"
                />
              </label>
            </div>
            <CodeEditor value={sqlCode} onChange={setSqlCode} language="sql" minHeight="160px" />
            <button
              type="button"
              onClick={() => void runSqlExperiment()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white"
            >
              <Play className="h-4 w-4" /> Compare SQL Runs
            </button>
          </div>
          <div className="glass-panel space-y-3 rounded-2xl p-5 text-xs">
            <h2 className="font-bold text-white">Difference Comparison</h2>
            <div>
              <strong className="text-violet-300">Prediction:</strong> {sqlPrediction}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#050914] p-3">
                <div className="font-bold text-cyan-300">Original Output</div>
                <pre className="mt-1 font-mono text-[11px] text-slate-200">
                  {sqlOrig ? JSON.stringify(sqlOrig.rows) : 'Not run yet'}
                </pre>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#050914] p-3">
                <div className="font-bold text-amber-300">Changed Output</div>
                <pre className="mt-1 font-mono text-[11px] text-slate-200">
                  {sqlChanged ? JSON.stringify(sqlChanged.rows) : 'Not run yet'}
                </pre>
              </div>
            </div>
            <p className="text-slate-400">
              Explanation: In SQL, <code>NULL</code> represents unknown/missing while <code>&quot;&quot;</code> is a non-null empty string. Use <code>WHERE ticket_code IS NULL OR ticket_code = &apos;&apos;</code> to catch both.
            </p>
          </div>
        </div>
      )}

      {mode === 'aptitude' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="glass-panel space-y-3 rounded-2xl p-5 text-xs">
            <h2 className="text-base font-bold text-white">Aptitude What-If: Budget 10,000 → 15,000</h2>
            <p className="text-slate-300">
              <strong>Original:</strong> Budget = 10,000, transport = 35% (3,500), fixed materials = 4,200 → Remaining = <strong>2,300</strong>.
            </p>
            <p className="text-amber-200">
              <strong>Changed Condition:</strong> Total budget grows to <strong>15,000</strong>. Transport stays 35% of the total budget; materials remain fixed at 4,200.
            </p>
            <label className="block">
              <span className="text-slate-400">Predict the new remaining amount:</span>
              <input
                type="number"
                value={aptPred}
                onChange={(e) => {
                  setAptPred(e.target.value);
                  setAptRan(false);
                }}
                placeholder="e.g. 5550"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-space-950 px-3 py-2 text-white"
              />
            </label>
            <button
              type="button"
              onClick={() => setAptRan(true)}
              className="rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-2 font-bold text-white"
            >
              Recalculate &amp; Compare
            </button>
          </div>
          <div className="glass-panel space-y-3 rounded-2xl p-5 text-xs">
            <h3 className="font-bold text-white">Deterministic Comparison</h3>
            {aptRan ? (
              <div className="space-y-2">
                <div>Your Prediction: <strong>{aptPred || '(blank)'}</strong></div>
                <div>Actual Remaining: <strong className="text-emerald-300">5,550 units</strong></div>
                <div>Difference vs Original (+3,250): +5,000 budget − 1,750 extra transport (35% of 5,000) = +3,250.</div>
                <p className="text-slate-400">
                  {Number(aptPred) === 5550
                    ? 'Spot on! You remembered that percentage-based costs scale with the budget while fixed costs stay constant.'
                    : 'Common trap: adding +5,000 directly forgets that transport is 35% of the new total (5,250, not 3,500).'}
                </p>
              </div>
            ) : (
              <p className="text-slate-400">Enter your prediction and run the comparison.</p>
            )}
          </div>
        </div>
      )}

      {mode === 'communication' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="glass-panel space-y-3 rounded-2xl p-5 text-xs">
            <h2 className="text-base font-bold text-white">Communication What-If: Classmates → Teachers</h2>
            <p className="text-slate-300">
              <strong>Original Audience:</strong> Classmates (casual, relatable analogies, shared project slang).
            </p>
            <p className="text-violet-200">
              <strong>Changed Audience:</strong> Teachers / Faculty Reviewers (need learning outcomes, clarity, and structure).
            </p>
            <input
              type="text"
              value={commPred}
              onChange={(e) => setCommPred(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-space-950 px-3 py-2 text-white"
            />
            <textarea
              rows={3}
              value={commDraft}
              onChange={(e) => setCommDraft(e.target.value)}
              placeholder="Write your adapted 1–2 sentence opening for teachers..."
              className="w-full rounded-lg border border-slate-700 bg-space-950 p-3 text-white"
            />
            <button
              type="button"
              onClick={() => setCommRan(true)}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-5 py-2 font-bold text-white"
            >
              Evaluate Adaptation (Rubric)
            </button>
          </div>
          <div className="glass-panel space-y-3 rounded-2xl p-5 text-xs">
            <h3 className="font-bold text-white">Adaptation Comparison</h3>
            {commRan ? (
              <div className="space-y-2 text-slate-300">
                <div><strong className="text-violet-300">Predicted Shift:</strong> {commPred}</div>
                <p>
                  <strong>Rubric Check:</strong>{' '}
                  {/student|learn|outcome|assess|track|skill|curriculum|class/i.test(commDraft)
                    ? 'Good! Your adapted draft ties the app to learning outcomes relevant to faculty.'
                    : 'Try naming a clear student learning outcome or classroom benefit for teachers.'}
                </p>
                <p className="text-[11px] italic text-amber-200/80">
                  Rule-based rubric feedback — multiple tones and openings can be effective.
                </p>
              </div>
            ) : (
              <p className="text-slate-400">Draft your adapted opening to inspect rubric guidance.</p>
            )}
          </div>
        </div>
      )}

      {mode === 'business' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="glass-panel space-y-3 rounded-2xl p-5 text-xs">
            <h2 className="text-base font-bold text-white">Business What-If: Demand +40% &amp; Lead Time 2×</h2>
            <p className="text-slate-300">
              <strong>Original:</strong> Steady demand, 3-day supplier lead time, full stock buffer.
            </p>
            <p className="text-amber-200">
              <strong>Changed Condition:</strong> Sudden +40% demand spike while supplier lead time doubles to 6 days.
            </p>
            <select
              value={bizChoice}
              onChange={(e) => setBizChoice(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-space-950 px-3 py-2 text-white"
            >
              <option>Temporarily prioritize high-margin items and alert customers to revised lead times</option>
              <option>Promise 3-day delivery on every order and hope supply catches up</option>
              <option>Pause all sales without communicating with customers</option>
            </select>
            <button
              type="button"
              onClick={() => setBizRan(true)}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 px-5 py-2 font-bold text-slate-950"
            >
              Analyze Operational Trade-Off
            </button>
          </div>
          <div className="glass-panel space-y-3 rounded-2xl p-5 text-xs">
            <h3 className="font-bold text-white">Outcome Explanation</h3>
            {bizRan ? (
              <p className="leading-relaxed text-slate-200">
                {bizChoice.startsWith('Temporarily')
                  ? 'Strong operational decision! Setting honest delivery expectations protects customer trust while allocating constrained stock to highest-impact orders.'
                  : 'High-risk strategy: ignoring doubled lead times drives cancellations or silent churn. Transparent scoping beats over-promising.'}
              </p>
            ) : (
              <p className="text-slate-400">Select a decision to examine its operational trade-offs.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
