import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Clock, History, Info, X } from 'lucide-react';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { formatStudyDuration } from '@shared/learningMetrics';
import type {
  AssessmentAnswerRecord,
  AssessmentSession,
  StudySessionRecord,
  UserSkill,
} from '../types';

interface ProgressGraphProps {
  sessions: AssessmentSession[];
  answers?: AssessmentAnswerRecord[];
  studySessions?: StudySessionRecord[];
  selectedSkills?: UserSkill[];
}

export function ProgressGraph({
  sessions,
  answers = [],
  studySessions = [],
  selectedSkills = [],
}: ProgressGraphProps) {
  const availableSkillSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const s of sessions) set.add(s.skillSlug);
    for (const a of answers) set.add(a.skillSlug);
    for (const u of selectedSkills) {
      const cat = SKILLS_CATALOG.find((c) => c.slug === u.skillSlug);
      if (cat?.isSupported) set.add(u.skillSlug);
    }
    return Array.from(set);
  }, [sessions, answers, selectedSkills]);

  const [skillFilter, setSkillFilter] = useState<string>('all');
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [selectedSession, setSelectedSession] = useState<AssessmentSession | null>(null);

  const activeSkill =
    skillFilter === 'all' || availableSkillSlugs.includes(skillFilter) ? skillFilter : 'all';
  const activeSkillName =
    activeSkill === 'all'
      ? 'All Tracked Skills'
      : SKILLS_CATALOG.find((s) => s.slug === activeSkill)?.name ??
        activeSkill.replace(/-/g, ' ');

  const cutoffMs = useMemo(() => {
    const now = Date.now();
    return range === '7d' ? now - 7 * 86400_000 : range === '30d' ? now - 30 * 86400_000 : 0;
  }, [range]);

  const filteredAnswers = useMemo(
    () =>
      answers
        .filter((a) => activeSkill === 'all' || a.skillSlug === activeSkill)
        .filter((a) => new Date(a.createdAt).getTime() >= cutoffMs),
    [answers, activeSkill, cutoffMs]
  );

  const filteredSessions = useMemo(
    () =>
      sessions
        .filter((s) => activeSkill === 'all' || s.skillSlug === activeSkill)
        .filter((s) => new Date(s.startedAt).getTime() >= cutoffMs),
    [sessions, activeSkill, cutoffMs]
  );

  const filteredStudySeconds = useMemo(
    () =>
      studySessions
        .filter((ss) => activeSkill === 'all' || ss.skillSlug === activeSkill)
        .filter((ss) => new Date(ss.startedAt).getTime() >= cutoffMs)
        .reduce((sum, ss) => sum + Math.max(0, ss.activeSeconds || 0), 0),
    [studySessions, activeSkill, cutoffMs]
  );

  const totalCompleted = filteredAnswers.length;
  const totalCorrect = filteredAnswers.filter((a) => a.isCorrect).length;
  const totalIncorrect = totalCompleted - totalCorrect;
  const accuracyPct =
    totalCompleted > 0 ? Math.round((totalCorrect / totalCompleted) * 100) : null;

  // Real daily performance bar chart (correct vs incorrect per day)
  const dailyPerformance = useMemo(() => {
    const byDay = new Map<
      string,
      { dayKey: string; dateLabel: string; correct: number; incorrect: number; total: number }
    >();
    for (const a of filteredAnswers) {
      const dt = new Date(a.createdAt);
      const dayKey = dt.toISOString().slice(0, 10);
      const existing = byDay.get(dayKey) ?? {
        dayKey,
        dateLabel: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        correct: 0,
        incorrect: 0,
        total: 0,
      };
      if (a.isCorrect) existing.correct += 1;
      else existing.incorrect += 1;
      existing.total += 1;
      byDay.set(dayKey, existing);
    }
    return Array.from(byDay.values())
      .sort((a, b) => a.dayKey.localeCompare(b.dayKey))
      .map((d) => ({
        ...d,
        accuracy: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
      }));
  }, [filteredAnswers]);

  // Real completed assessment session score curve (only single skill or tagged per skill)
  const completedSessionData = useMemo(() => {
    return filteredSessions
      .filter((s) => s.status === 'completed' && s.score !== null && s.completedAt !== null)
      .filter((s) => activeSkill === 'all' || s.skillSlug === activeSkill)
      .sort((a, b) => new Date(a.completedAt!).getTime() - new Date(b.completedAt!).getTime())
      .map((s) => {
        const dt = new Date(s.completedAt!);
        const skillLabel =
          SKILLS_CATALOG.find((c) => c.slug === s.skillSlug)?.name ?? s.skillSlug;
        return {
          id: s.id,
          dateLabel: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          fullDate: dt.toLocaleString(),
          score: s.score ?? 0,
          skill: skillLabel,
          level: s.estimatedLevel,
          session: s,
        };
      });
  }, [filteredSessions, activeSkill]);

  return (
    <div className="glass-panel space-y-5 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">
              Skill Performance &amp; History — {activeSkillName}
            </h2>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            <Info className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span>
              Strictly reflects real saved answers and sessions. Historical attempt scores remain
              locked even when you start a new practice attempt.
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter dashboard graphs by skill"
            value={activeSkill}
            onChange={(e) => {
              setSkillFilter(e.target.value);
              setSelectedSession(null);
            }}
            className="rounded-lg border border-slate-700/70 bg-space-950 px-3 py-1.5 text-xs font-medium text-white focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">All Tracked Skills</option>
            {availableSkillSlugs.map((slug) => (
              <option key={slug} value={slug}>
                {SKILLS_CATALOG.find((s) => s.slug === slug)?.name ?? slug}
              </option>
            ))}
          </select>

          <div
            className="flex rounded-lg border border-slate-700/70 bg-space-950 p-0.5 text-xs"
            role="group"
            aria-label="Date filter"
          >
            {(['7d', '30d', 'all'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-md px-2.5 py-1 font-medium uppercase transition ${
                  range === r ? 'bg-violet-500/25 text-violet-200' : 'text-slate-400 hover:text-white'
                }`}
              >
                {r === 'all' ? 'All Time' : r}
              </button>
            ))}
          </div>

          <Link
            to={
              activeSkill === 'all'
                ? '/answer-history'
                : `/answer-history?skill=${activeSkill}`
            }
            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
          >
            <History className="h-3.5 w-3.5" /> Answer History
          </Link>
        </div>
      </div>

      {/* Real Saved Metrics Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
          <div className="text-[10px] uppercase tracking-wider text-emerald-200">Correct</div>
          <div className="mt-0.5 text-xl font-black text-emerald-300">{totalCorrect}</div>
        </div>
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-center">
          <div className="text-[10px] uppercase tracking-wider text-rose-200">Incorrect</div>
          <div className="mt-0.5 text-xl font-black text-rose-300">{totalIncorrect}</div>
        </div>
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-center">
          <div className="text-[10px] uppercase tracking-wider text-cyan-200">Accuracy</div>
          <div className="mt-0.5 text-xl font-black text-white">
            {accuracyPct === null ? '—' : `${accuracyPct}%`}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-space-950/75 p-3 text-center">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Questions</div>
          <div className="mt-0.5 text-xl font-black text-white">{totalCompleted}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-space-950/75 p-3 text-center">
          <div className="inline-flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
            <Clock className="h-3 w-3 text-cyan-400" /> Study Time
          </div>
          <div className="mt-0.5 text-xl font-black text-white">
            {formatStudyDuration(filteredStudySeconds)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-space-950/75 p-3 text-center">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Sessions</div>
          <div className="mt-0.5 text-xl font-black text-violet-200">
            {filteredSessions.length}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Daily Performance (Correct vs Incorrect) */}
        <div className="rounded-2xl border border-slate-800/80 bg-space-950/60 p-4">
          <div className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-300">
            Daily Performance (Correct vs Incorrect)
          </div>
          {dailyPerformance.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center text-center text-xs text-slate-400">
              No submitted answers in this date range yet.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="dateLabel" stroke="#94a3b8" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070e22',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="correct" name="Correct" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="incorrect" name="Incorrect" stackId="a" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Assessment Session Score History */}
        <div className="rounded-2xl border border-slate-800/80 bg-space-950/60 p-4">
          <div className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-300">
            Completed Assessment Sessions Trend
          </div>
          {completedSessionData.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center px-4 text-center text-xs text-slate-400">
              <p className="font-medium text-slate-200">
                No completed assessment scores yet for {activeSkillName}.
              </p>
              <p className="mt-1">
                Complete a 5-question assessment to plot your first real score data point.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={completedSessionData}
                  onClick={(state) => {
                    const payload = state?.activePayload?.[0]?.payload as
                      | { session?: AssessmentSession }
                      | undefined;
                    if (payload?.session) setSelectedSession(payload.session);
                  }}
                >
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="dateLabel" stroke="#94a3b8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070e22',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Session Score (%)"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#scoreGrad)"
                    dot={{ r: 4, fill: '#22d3ee', strokeWidth: 2, stroke: '#0f172a' }}
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {selectedSession && (
        <div className="rounded-xl border border-cyan-500/35 bg-space-950/85 p-4 text-xs">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-bold text-cyan-200">
                {SKILLS_CATALOG.find((s) => s.slug === selectedSession.skillSlug)?.name ??
                  selectedSession.skillSlug}{' '}
                · {selectedSession.score}% ({selectedSession.estimatedLevel}) · Attempt{' '}
                {selectedSession.id.slice(0, 8)}
              </div>
              <div className="text-slate-400">
                {selectedSession.completedAt
                  ? new Date(selectedSession.completedAt).toLocaleString()
                  : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSession(null)}
              className="rounded p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {selectedSession.explanation && (
            <p className="mt-2 leading-relaxed text-slate-300">{selectedSession.explanation}</p>
          )}
          <div className="mt-2">
            <Link
              to={`/answer-history?skill=${selectedSession.skillSlug}&session=${selectedSession.id}`}
              className="text-[11px] font-semibold text-cyan-300 hover:underline"
            >
              Review locked answers for this attempt →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
