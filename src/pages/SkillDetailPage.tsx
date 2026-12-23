import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Clock,
  Info,
  RotateCcw,
  Target,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { getSkillCoverage } from '../data/skillCoverage';
import { QUESTIONS_DATA } from '../data/questionsData';
import {
  buildSkillDetailGraphs,
  computeSkillMetrics,
  formatStudyDuration,
} from '@shared/learningMetrics';
import { AnimatedProgressRing } from '../components/ui/MicroAnimations';
import { AITutorDrawer } from '../components/tutor/AITutorDrawer';

export function SkillDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const skillSlug = (slug ?? 'logical-reasoning').toLowerCase();
  const skillItem = SKILLS_CATALOG.find((s) => s.slug === skillSlug);
  const coverage = getSkillCoverage(skillSlug);
  const { isSandboxMode, dashboard } = useAuth();
  const { reducedMotion } = usePreferences();
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [tutorOpen, setTutorOpen] = useState(false);

  const diagnosticIds = useMemo(
    () =>
      new Set(
        QUESTIONS_DATA.filter((q) => q.skillSlug === skillSlug && q.isInitial).map((q) => q.id)
      ),
    [skillSlug]
  );

  const answers = dashboard?.assessmentAnswers ?? [];
  const sessions = dashboard?.assessmentSessions ?? [];
  const attempts = dashboard?.missionAttempts ?? [];
  const studySessions = dashboard?.studySessions ?? [];

  const metrics = useMemo(
    () =>
      computeSkillMetrics({
        skillSlug,
        answers,
        sessions,
        attempts,
        studySessions,
        practiceBankTotal: coverage?.availableQuestionCount
          ? Math.max(0, coverage.availableQuestionCount - diagnosticIds.size)
          : 0,
        diagnosticQuestionIds: diagnosticIds,
      }),
    [skillSlug, answers, sessions, attempts, studySessions, coverage, diagnosticIds]
  );

  const graphs = useMemo(
    () =>
      buildSkillDetailGraphs({
        skillSlug,
        answers,
        studySessions,
        range,
      }),
    [skillSlug, answers, studySessions, range]
  );

  const recentAnswers = useMemo(
    () =>
      answers
        .filter((a) => a.skillSlug === skillSlug)
        .slice()
        .reverse()
        .slice(0, 10),
    [answers, skillSlug]
  );

  const tooltipStyle = {
    backgroundColor: '#0b1124',
    border: '1px solid #33458c',
    borderRadius: '0.75rem',
    fontSize: '12px',
    color: '#f8fafc',
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            {skillItem?.name ?? skillSlug}
          </h1>
          <p className="text-xs text-slate-400">
            {skillItem?.category ?? 'Skill'} · Estimated Level:{' '}
            <strong className="text-cyan-200">{metrics.estimatedLevel}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTutorOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-bold text-violet-200 hover:bg-violet-500/25"
          >
            <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
          </button>
          <Link
            to={`/assessment/${skillSlug}?mode=initial`}
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/25"
          >
            {metrics.diagnosticCompleted ? 'Retake 5Q Level Test' : 'Start 5Q Level Test'}
          </Link>
          <Link
            to={`/assessment/${skillSlug}?mode=practice`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white"
          >
            <span>{metrics.practiceUniqueAnswered > 0 ? 'Continue Skill' : 'Start Practice'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {metrics.totalAnswered > 0 && (
            <Link
              to={`/answer-history?skill=${skillSlug}`}
              className="rounded-xl border border-slate-700 bg-space-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400"
            >
              Answer History (Read-Only)
            </Link>
          )}
          {metrics.mistakeCount > 0 && (
            <Link
              to={`/answer-history?skill=${skillSlug}&status=incorrect`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/20"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Review Results ({metrics.mistakeCount} Incorrect)
            </Link>
          )}
          {coverage?.labRoute && (
            <Link
              to={coverage.labRoute}
              className="rounded-xl border border-slate-700 bg-space-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-violet-400"
            >
              Open Lab
            </Link>
          )}
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="glass-panel flex items-center gap-3 rounded-2xl p-4">
          <AnimatedProgressRing
            value={metrics.estimatedProficiencyPct}
            size={60}
            color={skillItem?.accentColor ?? '#22d3ee'}
            label={metrics.estimatedProficiencyPct === null ? '—' : `${metrics.estimatedProficiencyPct}%`}
            reducedMotion={reducedMotion}
          />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Est. Proficiency</div>
            <div className="text-sm font-bold text-white">{metrics.estimatedLevel}</div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
            <Target className="h-3.5 w-3.5 text-emerald-400" /> Accuracy
          </div>
          <div className="mt-1 text-2xl font-black text-white">
            {metrics.accuracyPct === null ? '—' : `${metrics.accuracyPct}%`}
          </div>
          <div className="text-[11px] text-slate-400">
            {metrics.totalCorrect} / {metrics.totalAnswered} correct
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Practice Bank</div>
          <div className="mt-1 text-2xl font-black text-white">
            {metrics.practiceUniqueAnswered}{' '}
            <span className="text-sm font-medium text-slate-400">/ {metrics.practiceBankTotal}</span>
          </div>
          <div className="text-[11px] text-slate-400">
            {metrics.practiceRemaining} remaining
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
            <Clock className="h-3.5 w-3.5 text-cyan-400" /> Est. Study Time
          </div>
          <div className="mt-1 text-2xl font-black text-white">
            {formatStudyDuration(metrics.totalStudySeconds)}
          </div>
          <div className="text-[11px] text-slate-400">
            Today: {formatStudyDuration(metrics.todayStudySeconds)} · Week: {formatStudyDuration(metrics.weekStudySeconds)}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Recommended Next</div>
          <div className="mt-1 text-lg font-extrabold capitalize text-violet-300">
            {metrics.recommendedPracticeDifficulty === 'easy'
              ? 'Beginner'
              : metrics.recommendedPracticeDifficulty === 'medium'
              ? 'Intermediate'
              : 'Advanced'}
          </div>
          <div className="text-[11px] text-slate-400">Adaptive difficulty target</div>
        </div>
      </div>

      {/* Transparent Proficiency Formula */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-space-950/70 px-4 py-3 text-xs text-slate-300">
        <Info className="h-4 w-4 shrink-0 text-cyan-400" />
        <span>
          <strong>How proficiency is estimated:</strong> 55% difficulty-weighted accuracy + 20% concept
          coverage + 15% evidence volume (caps at 25 answered questions) + 10% recent 10-question
          trend. Distinct from raw accuracy % and practice completion.
        </span>
      </div>

      {/* Timeframe Filter */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-white">Evidence &amp; Progress Graphs</h2>
        <div className="flex rounded-xl border border-slate-700 bg-space-950 p-0.5 text-xs">
          {([
            ['7d', 'Last 7 days'],
            ['30d', 'Last 30 days'],
            ['all', 'All time'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                range === key ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Real Interactive Graphs */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Graph 1: Accuracy over time */}
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-white">1. Accuracy Over Time (%)</h3>
          {graphs.accuracyByDay.length === 0 ? (
            <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-400">
              No saved answers in this timeframe yet.
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={graphs.accuracyByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" tick={{ fill: '#cbd5e1', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#22d3ee"
                    fill="rgba(34,211,238,0.18)"
                    isAnimationActive={!reducedMotion}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Graph 2: Study hours by day */}
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-white">2. Estimated Active Study Minutes by Day</h3>
          {graphs.studyByDay.length === 0 ? (
            <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-400">
              No tracked active study time in this timeframe yet.
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={graphs.studyByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" tick={{ fill: '#cbd5e1', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="minutes" fill="#a855f7" radius={[6, 6, 0, 0]} isAnimationActive={!reducedMotion} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Graph 3: Performance by difficulty */}
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-white">3. Performance by Difficulty (%)</h3>
          {metrics.totalAnswered === 0 ? (
            <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-400">
              Answer diagnostic or practice scenarios to compare difficulty levels.
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={graphs.byDifficulty}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="difficulty" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="accuracy" radius={[6, 6, 0, 0]} isAnimationActive={!reducedMotion}>
                    {graphs.byDifficulty.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={
                          entry.key === 'easy'
                            ? '#34d399'
                            : entry.key === 'medium'
                            ? '#38bdf8'
                            : '#a855f7'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Graph 4: Concept strengths & weak areas */}
        <div className="glass-panel rounded-2xl p-5">
          <h3 className="mb-3 text-sm font-bold text-white">4. Concept Strengths &amp; Weak Areas</h3>
          {graphs.byConcept.length === 0 ? (
            <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-400">
              Complete a few scenarios to map concept strengths.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {graphs.byConcept.map((c) => (
                <div key={c.conceptSlug} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize font-medium text-slate-200">{c.label}</span>
                    <span className="font-mono text-[11px] text-slate-300">
                      {c.correct}/{c.total} ({c.accuracy}%) ·{' '}
                      <span
                        className={
                          c.status === 'Strong'
                            ? 'text-emerald-300'
                            : c.status === 'Developing'
                            ? 'text-amber-300'
                            : 'text-rose-300'
                        }
                      >
                        {c.status}
                      </span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-space-900">
                    <div
                      className={`h-full rounded-full ${
                        c.status === 'Strong'
                          ? 'bg-emerald-400'
                          : c.status === 'Developing'
                          ? 'bg-amber-400'
                          : 'bg-rose-400'
                      }`}
                      style={{ width: `${c.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="mb-3 text-sm font-bold text-white">Recent Saved Activity</h3>
        {recentAnswers.length === 0 ? (
          <p className="text-xs text-slate-400">No responses saved for this skill yet.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {recentAnswers.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-space-950/80 px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold capitalize text-white">
                    {a.conceptSlug.replace(/-/g, ' ')}
                  </div>
                  <div className="text-[10px] capitalize text-slate-400">
                    {a.difficulty} · {new Date(a.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    a.isCorrect ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {a.isCorrect ? 'Correct' : 'Review'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <AITutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        skillSlug={skillSlug}
        skillName={skillItem?.name ?? skillSlug}
        mode="general"
        isSandbox={isSandboxMode}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
