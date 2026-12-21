import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Brain,
  Calculator,
  CheckCircle2,
  Code2,
  MessageSquare,
  RotateCcw,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../hooks/useAuth';
import { recordLabEvidence, saveCodeDraft } from '../services/dataService';

const LAB_TABS = [
  { slug: 'communication', label: 'Communication Lab', icon: MessageSquare, color: 'text-violet-300' },
  { slug: 'quantitative-aptitude', label: 'Aptitude Lab', icon: Calculator, color: 'text-sky-300' },
  { slug: 'logical-reasoning', label: 'Logic Lab', icon: Brain, color: 'text-indigo-300' },
  { slug: 'teamwork', label: 'Teamwork Lab', icon: Users, color: 'text-emerald-300' },
  { slug: 'leadership', label: 'Leadership Lab', icon: Zap, color: 'text-amber-300' },
] as const;

const SALES_DATA = [
  { month: 'Month 1', units: 200, revenue: 10000 },
  { month: 'Month 2', units: 250, revenue: 12500 },
  { month: 'Month 3', units: 300, revenue: 15000 },
];

export function SkillLabsPage() {
  const { skill } = useParams<{ skill: string }>();
  const activeTab = LAB_TABS.some((t) => t.slug === skill)
    ? (skill as (typeof LAB_TABS)[number]['slug'])
    : 'communication';

  const { user, isSandboxMode, dashboard, refreshDashboard } = useAuth();
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const saveEvidence = async (params: {
    missionId: string;
    skillSlug: string;
    conceptSlug: string;
    responseText: string;
    passed: boolean;
    output: string;
    feedbackText: string;
  }) => {
    await recordLabEvidence({
      isSandbox: isSandboxMode,
      userId: user?.id ?? 'local-sandbox-user',
      ...params,
    });
    await refreshDashboard();
    setStatusNotice(
      `Saved ${params.passed ? 'passing' : 'practice'} evidence for ${params.skillSlug.replace(/-/g, ' ')}!`
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            Skill-Specific Interactive Labs
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Practice Beyond Coding</h1>
          <p className="mt-1 text-sm text-slate-400">
            Each lab matches its skill domain directly — conversations, calculations, constraints, collaboration, and leadership trade-offs.
          </p>
        </div>

        <Link
          to="/robot-lab"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
        >
          <Code2 className="h-4 w-4" />
          <span>Looking for Coding / Python Robot Lab? Open →</span>
        </Link>
      </div>

      {/* Lab Switcher — Registered Skills First, Explore Others Separate */}
      {(() => {
        const regSlugs = new Set((dashboard?.userSkills ?? []).map((u) => u.skillSlug));
        const registeredLabs = LAB_TABS.filter((t) => regSlugs.has(t.slug));
        const exploreLabs = LAB_TABS.filter((t) => !regSlugs.has(t.slug));
        const renderLabLink = (tab: (typeof LAB_TABS)[number]) => {
          const Icon = tab.icon;
          const active = activeTab === tab.slug;
          return (
            <Link
              key={tab.slug}
              to={`/labs/${tab.slug}`}
              onClick={() => setStatusNotice(null)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'border-cyan-400 bg-cyan-500/15 text-white'
                  : 'border-slate-800 bg-space-950/70 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 ${tab.color}`} />
              <span>{tab.label}</span>
            </Link>
          );
        };
        return (
          <div className="space-y-3">
            {registeredLabs.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  Your Registered Skill Labs
                </div>
                <div className="flex flex-wrap gap-2">{registeredLabs.map(renderLabLink)}</div>
              </div>
            )}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {registeredLabs.length > 0 ? 'Explore Skills' : 'Available Skill Labs'}
              </div>
              <div className="flex flex-wrap gap-2">{exploreLabs.map(renderLabLink)}</div>
            </div>
          </div>
        );
      })()}

      {statusNotice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          {statusNotice} View it anytime in your Personal Skill City and Skill Evidence Passport.
        </div>
      )}

      {activeTab === 'communication' && (
        <CommunicationLab
          userId={user?.id ?? 'local-sandbox-user'}
          isSandbox={isSandboxMode}
          initialDraft={dashboard?.codeDrafts['lab-comm-opening']?.code ?? ''}
          onSaveEvidence={saveEvidence}
        />
      )}
      {activeTab === 'quantitative-aptitude' && (
        <AptitudeLab onSaveEvidence={saveEvidence} />
      )}
      {activeTab === 'logical-reasoning' && (
        <LogicLab onSaveEvidence={saveEvidence} />
      )}
      {activeTab === 'teamwork' && (
        <TeamworkLab onSaveEvidence={saveEvidence} />
      )}
      {activeTab === 'leadership' && (
        <LeadershipLab onSaveEvidence={saveEvidence} />
      )}
    </div>
  );
}

type EvidenceSaver = (params: {
  missionId: string;
  skillSlug: string;
  conceptSlug: string;
  responseText: string;
  passed: boolean;
  output: string;
  feedbackText: string;
}) => Promise<void>;

function CommunicationLab({
  userId,
  isSandbox,
  initialDraft,
  onSaveEvidence,
}: {
  userId: string;
  isSandbox: boolean;
  initialDraft: string;
  onSaveEvidence: EvidenceSaver;
}) {
  const [audience, setAudience] = useState<'classmates' | 'teachers'>('teachers');
  const [draft, setDraft] = useState(initialDraft);
  const [originalDraft, setOriginalDraft] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<{
    score: number;
    checks: Array<{ label: string; ok: boolean }>;
    feedback: string;
  } | null>(null);
  const [savingDraft, setSavingDraft] = useState(false);

  const handleAnalyze = async () => {
    const lower = draft.toLowerCase();
    const words = draft.trim().split(/\s+/).filter(Boolean);
    const checks = [
      {
        label: 'Clear audience framing',
        ok:
          audience === 'teachers'
            ? /teacher|faculty|class|student|learning|curriculum|help/i.test(draft)
            : /we|classmate|group|team|together|everyone|project/i.test(draft),
      },
      {
        label: 'Names a concrete problem or outcome',
        ok: /problem|help|solve|save|track|understand|clear|improve|skill|learn/i.test(draft),
      },
      {
        label: 'Constructive & jargon-free tone',
        ok: !/obviously|stupid|never|always|fail|sql injection|middleware|webpack/i.test(lower),
      },
      {
        label: 'Concise length (15–80 words)',
        ok: words.length >= 15 && words.length <= 80,
      },
    ];
    const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
    const passed = score >= 75;
    const feedback = passed
      ? `Rule-based rubric passed (${score}%). Strong framing for ${audience}; consider reading it aloud once to verify pacing.`
      : `Rule-based rubric score ${score}%. Try tightening length to 15–80 words, naming the problem solved, and adapting phrasing for ${audience}.`;
    if (!originalDraft) setOriginalDraft(draft);
    setAnalysis({ score, checks, feedback });
    await onSaveEvidence({
      missionId: `lab-comm-${audience}`,
      skillSlug: 'communication',
      conceptSlug: 'presentation',
      responseText: draft,
      passed,
      output: `Rubric score: ${score}%`,
      feedbackText: feedback,
    });
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    try {
      await saveCodeDraft({
        userId,
        isSandbox,
        missionId: 'lab-comm-opening',
        code: draft,
        hintsUsed: 0,
      });
    } finally {
      setSavingDraft(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">Presentation Opening Simulator</h2>
          <div className="flex rounded-lg border border-slate-700 bg-space-950 p-0.5 text-xs">
            {(['classmates', 'teachers'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAudience(a)}
                className={`rounded-md px-3 py-1 capitalize ${
                  audience === a ? 'bg-violet-500/25 text-violet-200' : 'text-slate-400'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <p className="rounded-xl border border-slate-800 bg-space-950/70 p-3 text-xs leading-relaxed text-slate-300">
          <strong>Scenario:</strong> You have 2 minutes to introduce your team&apos;s learning app to{' '}
          <strong className="text-violet-200">{audience}</strong> with no programming background.
          Write a clear, engaging opening.
        </p>
        <textarea
          rows={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Imagine trying to track your real strengths across five subjects..."
          className="w-full rounded-xl border border-slate-700 bg-space-950 p-3.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-400">
            Words: {draft.trim() ? draft.trim().split(/\s+/).length : 0}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void handleSaveDraft()}
              className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:border-cyan-400"
            >
              {savingDraft ? 'Saving...' : 'Save Draft'}
            </button>
            <button
              type="button"
              disabled={draft.trim().length < 10}
              onClick={() => void handleAnalyze()}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              Analyze &amp; Save Evidence
            </button>
          </div>
        </div>
      </div>

      <div className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-5">
        <h3 className="font-bold text-white">Tone &amp; Structure Rubric Feedback</h3>
        <p className="text-[11px] text-amber-200/80">
          Rule-based rubric check (not an LLM). Multiple phrasings can be effective.
        </p>
        {!analysis ? (
          <p className="text-xs text-slate-400">
            Write your opening and click Analyze to check clarity, audience fit, tone, and conciseness.
          </p>
        ) : (
          <div className="space-y-3">
            <div className="text-2xl font-black text-cyan-300">{analysis.score}%</div>
            <ul className="space-y-1.5 text-xs">
              {analysis.checks.map((c) => (
                <li key={c.label} className="flex items-center justify-between rounded-lg bg-space-950/70 px-3 py-2">
                  <span className="text-slate-200">{c.label}</span>
                  {c.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-amber-400" />
                  )}
                </li>
              ))}
            </ul>
            <p className="text-xs leading-relaxed text-slate-300">{analysis.feedback}</p>
            {originalDraft && originalDraft !== draft && (
              <div className="rounded-xl border border-slate-800 bg-space-950/70 p-3 text-[11px]">
                <div className="font-semibold text-violet-200">Scenario Replay — First Draft:</div>
                <p className="mt-1 text-slate-400">{originalDraft}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AptitudeLab({ onSaveEvidence }: { onSaveEvidence: EvidenceSaver }) {
  const [budget, setBudget] = useState(12000);
  const [transportPct, setTransportPct] = useState(35);
  const [materials, setMaterials] = useState(4200);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<{ ok: boolean; expected: number; msg: string } | null>(null);

  const expectedRemaining = Math.round((budget - budget * (transportPct / 100) - materials) * 100) / 100;

  const handleVerify = async () => {
    const num = Number(answer.replace(/,/g, '').trim());
    const ok = Number.isFinite(num) && Math.abs(num - expectedRemaining) <= 0.01;
    const msg = `Transport = ${transportPct}% × ${budget.toLocaleString()} = ${(budget * transportPct / 100).toLocaleString()}. Spent = ${((budget * transportPct / 100) + materials).toLocaleString()}. Remaining = ${expectedRemaining.toLocaleString()} units.`;
    setResult({ ok, expected: expectedRemaining, msg });
    await onSaveEvidence({
      missionId: `lab-apt-budget-${budget}`,
      skillSlug: 'quantitative-aptitude',
      conceptSlug: 'percentages',
      responseText: answer,
      passed: ok,
      output: ok ? `Correct: ${expectedRemaining}` : `Submitted ${answer}, expected ${expectedRemaining}`,
      feedbackText: msg,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="glass-panel space-y-4 rounded-2xl p-6 lg:col-span-6">
        <h2 className="text-lg font-bold text-white">Interactive Budget &amp; Percentage Calculator</h2>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-slate-400">Total Budget</span>
            <input
              type="number"
              value={budget}
              onChange={(e) => {
                setBudget(Number(e.target.value) || 0);
                setResult(null);
              }}
              className="w-full rounded-lg border border-slate-700 bg-space-950 px-2.5 py-2 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Transport (%)</span>
            <input
              type="number"
              value={transportPct}
              onChange={(e) => {
                setTransportPct(Number(e.target.value) || 0);
                setResult(null);
              }}
              className="w-full rounded-lg border border-slate-700 bg-space-950 px-2.5 py-2 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Materials</span>
            <input
              type="number"
              value={materials}
              onChange={(e) => {
                setMaterials(Number(e.target.value) || 0);
                setResult(null);
              }}
              className="w-full rounded-lg border border-slate-700 bg-space-950 px-2.5 py-2 text-white"
            />
          </label>
        </div>
        <p className="text-xs text-slate-300">
          With a total budget of <strong>{budget.toLocaleString()}</strong>, transport at{' '}
          <strong>{transportPct}%</strong>, and materials costing{' '}
          <strong>{materials.toLocaleString()}</strong>, calculate how much remains:
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter remaining units..."
            className="w-full rounded-xl border border-slate-700 bg-space-950 px-3.5 py-2 font-mono text-sm text-white"
          />
          <button
            type="button"
            onClick={() => void handleVerify()}
            className="shrink-0 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-2 text-xs font-bold text-white"
          >
            Check Math
          </button>
        </div>
        {result && (
          <div
            className={`rounded-xl border p-3 text-xs ${
              result.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
            }`}
          >
            <div className="font-bold">{result.ok ? 'Exact deterministic match!' : 'Calculation mismatch'}</div>
            <p className="mt-1">{result.msg}</p>
          </div>
        )}
      </div>

      <div className="glass-panel rounded-2xl p-6 lg:col-span-6">
        <h3 className="font-bold text-white">Data Interpretation Reference (3-Month Sales)</h3>
        <div className="mt-3 h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={SALES_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#070e22', borderColor: '#334155', fontSize: '12px' }} />
              <Bar dataKey="revenue" name="Revenue (units)" fill="#38bdf8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Month 1 → Month 3 shows consistent linear growth (+2,500 revenue per month, +50% total increase).
        </p>
      </div>
    </div>
  );
}

function LogicLab({ onSaveEvidence }: { onSaveEvidence: EvidenceSaver }) {
  const initialOrder = ['Ben', 'Cara', 'Asha', 'Dev'];
  const [order, setOrder] = useState<string[]>(initialOrder);
  const [submitted, setSubmitted] = useState(false);

  const checks = useMemo(() => {
    const idx = (name: string) => order.indexOf(name);
    return [
      { label: 'Asha presents immediately before Ben', ok: idx('Ben') === idx('Asha') + 1 },
      { label: 'Cara presents last (4th)', ok: idx('Cara') === 3 },
      { label: 'Dev does NOT present 1st', ok: idx('Dev') !== 0 },
    ];
  }, [order]);

  const allOk = checks.every((c) => c.ok);

  const move = (i: number, dir: -1 | 1) => {
    const n = i + dir;
    if (n < 0 || n >= order.length) return;
    const copy = [...order];
    const [item] = copy.splice(i, 1);
    copy.splice(n, 0, item);
    setOrder(copy);
  };

  const handleSubmit = async () => {
    setSubmitted(true);
    await onSaveEvidence({
      missionId: 'lab-logic-ordering',
      skillSlug: 'logical-reasoning',
      conceptSlug: 'ordering',
      responseText: order.join(' → '),
      passed: allOk,
      output: `${checks.filter((c) => c.ok).length}/${checks.length} constraints satisfied`,
      feedbackText: allOk
        ? 'All three scheduling constraints are satisfied!'
        : 'One or more constraints failed — review the checklist and reorder.',
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Constraint Ordering Board</h2>
          <button
            type="button"
            onClick={() => {
              setOrder(initialOrder);
              setSubmitted(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
        <div className="space-y-2">
          {order.map((person, i) => (
            <div key={person} className="flex items-center justify-between rounded-xl border border-slate-800 bg-space-950 px-4 py-3 text-sm text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-200">
                  {i + 1}
                </span>
                <span>{person}</span>
              </div>
              <div className="flex gap-1">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="rounded border border-slate-700 p-1 disabled:opacity-30">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" disabled={i === order.length - 1} onClick={() => move(i, 1)} className="rounded border border-slate-700 p-1 disabled:opacity-30">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void handleSubmit()}
          className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 py-2.5 text-xs font-bold text-white"
        >
          Verify Arrangement &amp; Save Evidence
        </button>
      </div>

      <div className="glass-panel space-y-3 rounded-2xl p-6">
        <h3 className="font-bold text-white">Live Constraint Checks</h3>
        {checks.map((c) => (
          <div
            key={c.label}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
              c.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                : 'border-rose-500/35 bg-rose-500/10 text-rose-100'
            }`}
          >
            <span>{c.label}</span>
            {c.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
          </div>
        ))}
        {submitted && (
          <p className="pt-2 text-xs text-slate-300">
            {allOk
              ? 'Verified solution: Asha → Ben → Dev → Cara satisfies every rule.'
              : 'Fix the failing constraint(s) above and verify again.'}
          </p>
        )}
      </div>
    </div>
  );
}

function TeamworkLab({ onSaveEvidence }: { onSaveEvidence: EvidenceSaver }) {
  const [choice, setChoice] = useState<string>('');
  const [rationale, setRationale] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const options = [
    { id: 'check-in', label: 'Check in privately with the struggling teammate, map the blocker, and rebalance tasks fairly', best: true },
    { id: 'silent-redo', label: 'Quietly redo their section overnight without mentioning it', best: false },
    { id: 'wait', label: 'Wait until the final hour and escalate who missed the deadline', best: false },
  ];

  const handleSubmit = async () => {
    const picked = options.find((o) => o.id === choice);
    if (!picked) return;
    const msg = picked.best
      ? 'Strong collaborative decision! Checking in early resolves blockers while protecting team trust and shared ownership.'
      : 'This choice carries collaboration risk. Early transparent check-ins help teammates unblock sooner without damaging trust.';
    setFeedback(msg);
    await onSaveEvidence({
      missionId: 'lab-team-deadline',
      skillSlug: 'teamwork',
      conceptSlug: 'collaboration',
      responseText: `${picked.label} | Rationale: ${rationale}`,
      passed: picked.best,
      output: picked.best ? 'Constructive collaboration' : 'Needs alternative strategy',
      feedbackText: msg,
    });
  };

  return (
    <div className="glass-panel space-y-4 rounded-2xl p-6">
      <h2 className="text-lg font-bold text-white">Teamwork Dilemma: 3 Days to Deadline</h2>
      <p className="text-xs leading-relaxed text-slate-300">
        Your 4-person team has 3 days remaining. One member is falling behind on data cleanup and feels hesitant to speak up.
      </p>
      <div className="grid gap-2.5">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setChoice(opt.id)}
            className={`rounded-xl border px-4 py-3 text-left text-xs transition ${
              choice === opt.id
                ? 'border-emerald-400 bg-emerald-500/15 text-white'
                : 'border-slate-800 bg-space-950 text-slate-300 hover:border-slate-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <textarea
        rows={3}
        value={rationale}
        onChange={(e) => setRationale(e.target.value)}
        placeholder="Briefly explain why you chose this approach and how you'd keep everyone aligned..."
        className="w-full rounded-xl border border-slate-700 bg-space-950 p-3 text-xs text-white"
      />
      <button
        type="button"
        disabled={!choice}
        onClick={() => void handleSubmit()}
        className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
      >
        Submit Team Decision &amp; Save Evidence
      </button>
      {feedback && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-100">
          {feedback}
        </div>
      )}
    </div>
  );
}

function LeadershipLab({ onSaveEvidence }: { onSaveEvidence: EvidenceSaver }) {
  const [urgentBug, setUrgentBug] = useState(35);
  const [coreFeature, setCoreFeature] = useState(40);
  const [mentoring, setMentoring] = useState(15);
  const [polish, setPolish] = useState(10);
  const [evaluation, setEvaluation] = useState<string | null>(null);

  const total = urgentBug + coreFeature + mentoring + polish;

  const handleEvaluate = async () => {
    const overAllocated = total !== 100;
    const balanced = !overAllocated && urgentBug >= 25 && coreFeature >= 30 && polish <= 20 && mentoring >= 10;
    const msg = overAllocated
      ? `Total allocated is ${total}h — adjust sliders to equal exactly 100 hours.`
      : balanced
      ? 'Balanced leadership plan! You protected critical stability, core milestone value, peer coaching, and limited cosmetic spend.'
      : 'Consider rebalancing: critical blockers (>=25h) and core delivery (>=30h) should take precedence over minor polish (<=20h).';
    setEvaluation(msg);
    if (!overAllocated) {
      await onSaveEvidence({
        missionId: 'lab-lead-allocation',
        skillSlug: 'leadership',
        conceptSlug: 'allocation',
        responseText: `Bug:${urgentBug}h Core:${coreFeature}h Mentor:${mentoring}h Polish:${polish}h`,
        passed: balanced,
        output: balanced ? 'Balanced allocation' : 'Trade-off needs tuning',
        feedbackText: msg,
      });
    }
  };

  return (
    <div className="glass-panel space-y-5 rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-white">100-Hour Resource Allocation Simulator</h2>
          <p className="text-xs text-slate-400">
            Allocate your team&apos;s 100 sprint hours across competing priorities.
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            total === 100
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/20 text-rose-200'
          }`}
        >
          Total: {total} / 100 hrs
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: 'Urgent Login Blocker', val: urgentBug, set: setUrgentBug },
          { label: 'Core Milestone Deliverable', val: coreFeature, set: setCoreFeature },
          { label: 'Coaching & Documentation', val: mentoring, set: setMentoring },
          { label: 'Cosmetic Visual Polish', val: polish, set: setPolish },
        ].map((item) => (
          <label key={item.label} className="space-y-1 rounded-xl border border-slate-800 bg-space-950/70 p-4 text-xs">
            <div className="flex justify-between font-semibold text-white">
              <span>{item.label}</span>
              <span className="text-amber-300">{item.val} hrs</span>
            </div>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={item.val}
              onChange={(e) => item.set(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={() => void handleEvaluate()}
        className="rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950"
      >
        Evaluate Trade-Offs &amp; Save Evidence
      </button>

      {evaluation && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-100">
          {evaluation}
        </div>
      )}
    </div>
  );
}
