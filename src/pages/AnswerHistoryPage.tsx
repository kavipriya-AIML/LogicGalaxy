import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  History,
  Lock,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTutor } from '../contexts/TutorContext';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { QUESTIONS_DATA } from '../data/questionsData';
import type { AssessmentAnswerRecord, PublicQuestion } from '../types';

function formatDisplayAnswer(raw: string, questionType?: string): string {
  if (!raw) return '—';
  if (questionType === 'ordering' || questionType === 'multi_select') {
    const parts = raw.split('||').map((s) => s.trim()).filter(Boolean);
    return questionType === 'ordering' ? parts.join(' → ') : parts.join(', ');
  }
  return raw;
}

export function AnswerHistoryPage() {
  const [searchParams] = useSearchParams();
  const { dashboard } = useAuth();
  const tutor = useTutor();

  const initialSkill = searchParams.get('skill') ?? 'all';
  const initialStatus = searchParams.get('status') ?? 'all';
  const initialSession = searchParams.get('session') ?? 'all';

  const [skillFilter, setSkillFilter] = useState<string>(initialSkill);
  const [statusFilter, setStatusFilter] = useState<'all' | 'correct' | 'incorrect'>(
    initialStatus === 'correct' || initialStatus === 'incorrect' ? initialStatus : 'all'
  );
  const [dateRange, setDateRange] = useState<'7d' | '30d' | 'all'>('all');
  const [sessionFilter, setSessionFilter] = useState<string>(initialSession);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const allAnswers = dashboard?.assessmentAnswers ?? [];
  const allSessions = dashboard?.assessmentSessions ?? [];

  const questionMap = useMemo(() => {
    const m = new Map<string, PublicQuestion>();
    for (const q of QUESTIONS_DATA) m.set(q.id, q);
    return m;
  }, []);

  const skillOptions = useMemo(() => {
    const slugs = Array.from(new Set(allAnswers.map((a) => a.skillSlug)));
    return slugs
      .map((slug) => ({
        slug,
        name: SKILLS_CATALOG.find((s) => s.slug === slug)?.name ?? slug.replace(/-/g, ' '),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allAnswers]);

  const sessionOptions = useMemo(() => {
    return allSessions
      .filter((s) => skillFilter === 'all' || s.skillSlug === skillFilter)
      .slice()
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  }, [allSessions, skillFilter]);

  const filteredAnswers = useMemo<AssessmentAnswerRecord[]>(() => {
    const now = Date.now();
    const cutoff =
      dateRange === '7d' ? now - 7 * 86400_000 : dateRange === '30d' ? now - 30 * 86400_000 : 0;

    return allAnswers
      .filter((a) => skillFilter === 'all' || a.skillSlug === skillFilter)
      .filter((a) =>
        statusFilter === 'all'
          ? true
          : statusFilter === 'correct'
          ? a.isCorrect
          : !a.isCorrect
      )
      .filter((a) => sessionFilter === 'all' || a.sessionId === sessionFilter)
      .filter((a) => new Date(a.createdAt).getTime() >= cutoff)
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [allAnswers, skillFilter, statusFilter, sessionFilter, dateRange]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [skillFilter, statusFilter, sessionFilter, dateRange]);

  const activeRecord = filteredAnswers[selectedIndex] ?? null;
  const activeQuestion = activeRecord ? questionMap.get(activeRecord.questionId) ?? null : null;
  const activeFeedback = (activeRecord?.feedbackJson ?? {}) as {
    correctOption?: string;
    explanation?: string;
    reasoningSteps?: string[];
  };

  const correctCount = filteredAnswers.filter((a) => a.isCorrect).length;
  const incorrectCount = filteredAnswers.length - correctCount;
  const accuracyPct =
    filteredAnswers.length > 0
      ? Math.round((correctCount / filteredAnswers.length) * 100)
      : null;

  const skillNameFor = (slug: string) =>
    SKILLS_CATALOG.find((s) => s.slug === slug)?.name ?? slug.replace(/-/g, ' ');

  const handleAskTutorForActive = () => {
    if (!activeRecord) return;
    const skillName = skillNameFor(activeRecord.skillSlug);
    tutor.setActiveContext({
      skillSlug: activeRecord.skillSlug,
      skillName,
      question: activeQuestion,
      questionNumber: activeRecord.questionPosition ?? selectedIndex + 1,
      totalQuestions: filteredAnswers.length,
      mode: 'practice',
      isAnswered: true,
      submittedAnswer: activeRecord.submittedAnswer,
      availableExplanation:
        typeof activeFeedback.explanation === 'string' ? activeFeedback.explanation : undefined,
    });
    tutor.openTutor(
      activeRecord.isCorrect
        ? `Explain why my locked answer to this ${skillName} question is correct.`
        : `Help me understand why my locked answer to this ${skillName} question was incorrect.`
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-white sm:text-3xl">
              <History className="h-6 w-6 text-cyan-400" />
              Answer History
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
              <Lock className="h-3 w-3" /> Read-Only · Locked Results
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Review every submitted answer across your past attempts. Submitted answers and historical
            scores are permanently locked and cannot be edited or resubmitted.
          </p>
        </div>
      </div>

      {/* Filters & KPI Summary */}
      <div className="glass-panel grid gap-4 rounded-2xl p-4 lg:grid-cols-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
          <label className="space-y-1 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Skill
            </span>
            <select
              aria-label="Filter by skill"
              value={skillFilter}
              onChange={(e) => {
                setSkillFilter(e.target.value);
                setSessionFilter('all');
              }}
              className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Skills</option>
              {skillOptions.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Result
            </span>
            <select
              aria-label="Filter by result"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'correct' | 'incorrect')
              }
              className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Answers</option>
              <option value="correct">Correct Only</option>
              <option value="incorrect">Incorrect Only</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Date Range
            </span>
            <select
              aria-label="Filter by date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as '7d' | '30d' | 'all')}
              className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Time</option>
              <option value="30d">Last 30 Days</option>
              <option value="7d">Last 7 Days</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Attempt / Session
            </span>
            <select
              aria-label="Filter by attempt"
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Attempts</option>
              {sessionOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {skillNameFor(s.skillSlug)} · {s.id.slice(0, 8)} ({new Date(s.startedAt).toLocaleDateString()})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs lg:col-span-4">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
            <div className="text-[10px] text-emerald-200">Correct</div>
            <div className="text-lg font-black text-emerald-300">{correctCount}</div>
          </div>
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5">
            <div className="text-[10px] text-rose-200">Incorrect</div>
            <div className="text-lg font-black text-rose-300">{incorrectCount}</div>
          </div>
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5">
            <div className="text-[10px] text-cyan-200">Accuracy</div>
            <div className="text-lg font-black text-white">
              {accuracyPct === null ? '—' : `${accuracyPct}%`}
            </div>
          </div>
        </div>
      </div>

      {filteredAnswers.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center">
          <h2 className="text-base font-bold text-white">No submitted answers match these filters</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Start any skill assessment or adjust the filters above to inspect locked historical results.
          </p>
          <Link
            to="/dashboard"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-xs font-bold text-white"
          >
            Go to Dashboard
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left list of submitted items */}
          <div className="glass-panel max-h-[620px] space-y-2 overflow-y-auto rounded-2xl p-3 lg:col-span-4">
            {filteredAnswers.map((rec, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl border p-3 text-left text-xs transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/15 text-white'
                      : 'border-slate-800 bg-space-950/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <span>Q{rec.questionPosition ?? idx + 1}</span>
                      <span className="truncate text-cyan-200">{skillNameFor(rec.skillSlug)}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[10px] text-slate-400">
                      {new Date(rec.createdAt).toLocaleString()} · Attempt {rec.sessionId.slice(0, 8)}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      rec.isCorrect
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {rec.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right strictly read-only review panel */}
          {activeRecord && (
            <div className="glass-panel space-y-5 rounded-3xl p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    {skillNameFor(activeRecord.skillSlug)} · Question{' '}
                    {activeRecord.questionPosition ?? selectedIndex + 1} · Attempt{' '}
                    {activeRecord.sessionId.slice(0, 8)}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Submitted {new Date(activeRecord.createdAt).toLocaleString()} · Permanently
                    locked (read-only)
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    activeRecord.isCorrect
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {activeRecord.isCorrect ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>{activeRecord.isCorrect ? 'Correct' : 'Incorrect'}</span>
                </span>
              </div>

              {activeQuestion?.scenario && (
                <div className="whitespace-pre-line rounded-2xl border border-cyan-500/25 bg-cyan-500/5 p-4 text-xs leading-relaxed text-slate-200">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                    {activeQuestion.scenarioTitle ?? 'Original Scenario'}
                  </div>
                  {activeQuestion.scenario}
                </div>
              )}

              {activeQuestion?.codeSnippet && (
                <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-space-950 p-4 font-mono text-xs text-cyan-200">
                  <code>{activeQuestion.codeSnippet}</code>
                </pre>
              )}

              <h2 className="text-base font-bold leading-snug text-white">
                {activeQuestion?.prompt ?? `Question ID: ${activeRecord.questionId}`}
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-space-950/80 p-4 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Original Submitted Answer
                  </div>
                  <div
                    className={`mt-1.5 font-semibold ${
                      activeRecord.isCorrect ? 'text-emerald-200' : 'text-rose-200'
                    }`}
                  >
                    {formatDisplayAnswer(activeRecord.submittedAnswer, activeQuestion?.questionType)}
                  </div>
                </div>
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Correct Answer / Target
                  </div>
                  <div className="mt-1.5 font-semibold text-emerald-100">
                    {formatDisplayAnswer(
                      String(activeFeedback.correctOption ?? ''),
                      activeQuestion?.questionType
                    ) || 'Saved in grading record'}
                  </div>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-slate-800 bg-space-950/75 p-4 text-xs leading-relaxed text-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  Explanation
                </div>
                <p>
                  {typeof activeFeedback.explanation === 'string' && activeFeedback.explanation
                    ? activeFeedback.explanation
                    : 'No detailed explanation was stored with this legacy answer record.'}
                </p>
                {Array.isArray(activeFeedback.reasoningSteps) &&
                  activeFeedback.reasoningSteps.length > 0 && (
                    <ol className="list-decimal space-y-1 rounded-xl bg-space-900/70 p-3 pl-6 text-slate-300">
                      {activeFeedback.reasoningSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 px-4 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400 disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </button>

                <button
                  type="button"
                  onClick={handleAskTutorForActive}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/45 bg-violet-500/15 px-4 py-2 text-xs font-bold text-violet-100 hover:bg-violet-500/25"
                >
                  <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
                </button>

                <button
                  type="button"
                  disabled={selectedIndex >= filteredAnswers.length - 1}
                  onClick={() =>
                    setSelectedIndex((i) => Math.min(filteredAnswers.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
