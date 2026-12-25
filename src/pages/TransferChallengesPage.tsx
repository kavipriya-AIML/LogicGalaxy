import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  RefreshCw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTutor } from '../contexts/TutorContext';
import { TRANSFER_CHALLENGES } from '../data/transferChallengesData';
import {
  EMPTY_INNOVATIVE_RECORDS,
  loadInnovativeRecords,
  saveTransferAttempt,
  type InnovativeRecordsBundle,
} from '../services/learningPlatformService';
import { InteractiveDiagramEngine } from '../components/diagrams/InteractiveDiagramEngine';

export function TransferChallengesPage() {
  const { skillSlug } = useParams<{ skillSlug?: string }>();
  const navigate = useNavigate();
  const { user, isSandboxMode, dashboard } = useAuth();
  const tutor = useTutor();
  const userId = user?.id ?? 'local-sandbox-user';

  const [records, setRecords] = useState<InnovativeRecordsBundle>(EMPTY_INNOVATIVE_RECORDS);
  const [selectedSkill, setSelectedSkill] = useState<string>(skillSlug ?? 'all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [result, setResult] = useState<{ passed: boolean; scorePct: number } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelectedSkill(skillSlug ?? 'all');
    setActiveIdx(0);
  }, [skillSlug]);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setRecords(b);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const pool = useMemo(() => {
    if (selectedSkill === 'all') return TRANSFER_CHALLENGES;
    const match = TRANSFER_CHALLENGES.filter((c) => c.skillSlug === selectedSkill);
    return match.length > 0 ? match : TRANSFER_CHALLENGES;
  }, [selectedSkill]);

  const active = pool[activeIdx % pool.length] ?? TRANSFER_CHALLENGES[0];

  useEffect(() => {
    setSelectedOpt('');
    setResult(null);
  }, [active.id]);

  const familiarStats = useMemo(() => {
    const ans = (dashboard?.assessmentAnswers ?? []).filter(
      (a) => selectedSkill === 'all' || a.skillSlug === selectedSkill
    );
    if (ans.length === 0) return { pct: null, count: 0 };
    return {
      pct: Math.round((ans.filter((a) => a.isCorrect).length / ans.length) * 100),
      count: ans.length,
    };
  }, [dashboard, selectedSkill]);

  const transferStats = useMemo(() => {
    const tr = records.transferAttempts.filter(
      (t) => selectedSkill === 'all' || t.skillSlug === selectedSkill
    );
    if (tr.length === 0) return { pct: null, count: 0, passed: [] as string[], needs: [] as string[] };
    const passed = [...new Set(tr.filter((t) => t.passed).map((t) => t.conceptSlug))];
    const needs = [...new Set(tr.filter((t) => !t.passed).map((t) => t.conceptSlug))].filter(
      (c) => !passed.includes(c)
    );
    return {
      pct: Math.round(tr.reduce((s, t) => s + t.scorePct, 0) / tr.length),
      count: tr.length,
      passed,
      needs,
    };
  }, [records.transferAttempts, selectedSkill]);

  const handleSubmit = async () => {
    if (!selectedOpt || saving) return;
    setSaving(true);
    const passed = selectedOpt === active.correctOption;
    const scorePct = passed ? 100 : 25;
    try {
      const saved = await saveTransferAttempt(userId, isSandboxMode, {
        challengeId: active.id,
        skillSlug: active.skillSlug,
        conceptSlug: active.conceptSlug,
        difficulty: active.difficulty,
        submittedAnswer: selectedOpt,
        scorePct,
        passed,
        rubric: { criteria: active.rubric },
      });
      setRecords((prev) => ({
        ...prev,
        transferAttempts: [saved, ...prev.transferAttempts],
      }));
      setResult({ passed, scorePct });
    } finally {
      setSaving(false);
    }
  };

  const handleTryNewScenario = () => {
    setActiveIdx((i) => (i + 1) % pool.length);
  };

  const skillOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of TRANSFER_CHALLENGES) map.set(c.skillSlug, c.skillName);
    return [...map.entries()];
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
            <Shuffle className="h-3.5 w-3.5" /> Skill Transfer Challenges
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Apply Knowledge in New Situations</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real mastery shows up when you solve an unfamiliar scenario using a concept you already studied.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={selectedSkill}
            onChange={(e) => {
              const v = e.target.value;
              setSelectedSkill(v);
              setActiveIdx(0);
              navigate(v === 'all' ? '/transfer' : `/transfer/${v}`);
            }}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white"
          >
            <option value="all">All Skills ({TRANSFER_CHALLENGES.length})</option>
            {skillOptions.map(([slug, name]) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleTryNewScenario}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 font-bold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try a New Scenario
          </button>
        </div>
      </div>

      {/* Familiar vs New Scenario Evidence Strip */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Familiar Performance</div>
          <div className="mt-1 text-2xl font-extrabold text-white">
            {familiarStats.pct === null ? '—' : `${familiarStats.pct}%`}
          </div>
          <div className="text-[11px] text-slate-400">{familiarStats.count} assessment answers</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">New Scenario Performance</div>
          <div className="mt-1 text-2xl font-extrabold text-cyan-200">
            {transferStats.pct === null ? 'Not assessed' : `${transferStats.pct}%`}
          </div>
          <div className="text-[11px] text-slate-400">{transferStats.count} transfer attempts</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Transferred Concepts</div>
          <div className="mt-1 text-sm font-bold text-white">
            {transferStats.passed.length > 0 ? transferStats.passed.join(', ') : 'None yet'}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Needs More Practice</div>
          <div className="mt-1 text-sm font-bold text-white">
            {transferStats.needs.length > 0 ? transferStats.needs.join(', ') : 'None flagged'}
          </div>
        </div>
      </div>

      {/* Challenge Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-panel space-y-4 rounded-3xl p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 font-bold text-cyan-200">
              {active.skillName} · {active.difficulty}
            </span>
            <span className="text-slate-400">
              Original concept: <strong className="text-slate-200">{active.originalConcept}</strong>
            </span>
          </div>

          <h2 className="text-xl font-extrabold text-white">{active.title}</h2>
          <p className="text-sm leading-relaxed text-slate-300">{active.newScenario}</p>

          <div className="rounded-xl border border-slate-800 bg-[#040714] p-3 font-mono text-xs text-cyan-200">
            {active.dataPreview}
          </div>

          <p className="text-sm font-semibold text-white">{active.task}</p>

          <div className="space-y-2">
            {active.options.map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={Boolean(result)}
                onClick={() => setSelectedOpt(opt)}
                className={`w-full whitespace-pre-wrap rounded-xl border p-3 text-left font-mono text-xs transition ${
                  selectedOpt === opt
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-700 bg-space-950 text-slate-200 hover:border-cyan-400/50'
                } disabled:cursor-not-allowed`}
              >
                {opt}
              </button>
            ))}
          </div>

          {!result ? (
            <button
              type="button"
              disabled={!selectedOpt || saving}
              onClick={() => void handleSubmit()}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-2.5 text-sm font-bold text-white disabled:opacity-45"
            >
              {saving ? 'Saving Evidence…' : 'Submit Transfer Answer'}
            </button>
          ) : (
            <div
              className={`space-y-2 rounded-2xl border p-4 text-xs ${
                result.passed
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
              }`}
            >
              <div className="flex items-center gap-1.5 text-sm font-bold">
                {result.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                {result.passed
                  ? `Concept Transferred! (${result.scorePct}%)`
                  : `Needs Practice (${result.scorePct}%)`}
              </div>
              <p className="leading-relaxed">{active.explanation}</p>
              <ul className="list-inside list-disc text-[11px] opacity-90">
                {active.rubric.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleTryNewScenario}
                  className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1.5 font-bold text-space-950"
                >
                  Try a New Scenario <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    tutor.setActiveContext({
                      skillSlug: active.skillSlug,
                      skillName: active.skillName,
                      question: null,
                      mode: 'practice',
                      isAnswered: true,
                      submittedAnswer: selectedOpt,
                      availableExplanation: active.explanation,
                    });
                    tutor.openTutor(
                      `Help me understand why "${active.correctOption}" solves the "${active.title}" transfer scenario.`
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-violet-400/50 bg-violet-500/20 px-3 py-1.5 font-semibold text-violet-100"
                >
                  <Bot className="h-3.5 w-3.5" /> Explain with AI Tutor
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-6">
          <InteractiveDiagramEngine
            diagramType={active.diagramType}
            title={`${active.skillName} Interactive Context`}
            accessibleDescription={active.accessibleDescription}
          />
          <div className="glass-panel rounded-2xl p-4 text-xs text-slate-300">
            <div className="font-bold text-white">Scoring Rubric</div>
            <ul className="mt-2 list-inside list-disc space-y-1">
              {active.rubric.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-slate-400">
              Every submitted transfer result is saved to your skill profile under the <strong className="text-cyan-200">Transfer challenges</strong> evidence dimension.
            </p>
            <Link to="/dashboard" className="mt-2 inline-block text-cyan-300 hover:underline">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
