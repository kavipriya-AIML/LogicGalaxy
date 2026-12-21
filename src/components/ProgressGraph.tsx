import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Info, X } from 'lucide-react';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import type { AssessmentSession, UserSkill } from '../types';

interface ProgressGraphProps {
  sessions: AssessmentSession[];
  selectedSkills?: UserSkill[];
}

export function ProgressGraph({ sessions, selectedSkills = [] }: ProgressGraphProps) {
  const completedSessions = useMemo(
    () =>
      sessions.filter(
        (s) => s.status === 'completed' && s.score !== null && s.completedAt !== null
      ),
    [sessions]
  );

  // Build list of available skills strictly from student-selected skills + skills with real history
  const availableSkillSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const s of completedSessions) set.add(s.skillSlug);
    for (const u of selectedSkills) {
      const cat = SKILLS_CATALOG.find((c) => c.slug === u.skillSlug);
      if (cat?.isSupported) set.add(u.skillSlug);
    }
    return Array.from(set);
  }, [completedSessions, selectedSkills]);

  const defaultSlug = useMemo(() => {
    if (completedSessions.length > 0) return completedSessions[0].skillSlug;
    return availableSkillSlugs[0] ?? 'communication';
  }, [completedSessions, availableSkillSlugs]);

  const [skillFilter, setSkillFilter] = useState<string>(defaultSlug);
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [selectedSession, setSelectedSession] = useState<AssessmentSession | null>(null);

  const activeSkill = availableSkillSlugs.includes(skillFilter) ? skillFilter : defaultSlug;
  const activeSkillName =
    SKILLS_CATALOG.find((s) => s.slug === activeSkill)?.name ??
    activeSkill.replace(/-/g, ' ');

  const chartData = useMemo(() => {
    const now = Date.now();
    const cutoff =
      range === '7d' ? now - 7 * 86400_000 : range === '30d' ? now - 30 * 86400_000 : 0;

    return completedSessions
      .filter((s) => s.skillSlug === activeSkill)
      .filter((s) => new Date(s.completedAt!).getTime() >= cutoff)
      .sort((a, b) => new Date(a.completedAt!).getTime() - new Date(b.completedAt!).getTime())
      .map((s) => {
        const dt = new Date(s.completedAt!);
        return {
          id: s.id,
          dateLabel: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          fullDate: dt.toLocaleString(),
          score: s.score ?? 0,
          skill: activeSkillName,
          level: s.estimatedLevel,
          session: s,
        };
      });
  }, [completedSessions, activeSkill, activeSkillName, range]);

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">Skill Progress Graph — {activeSkillName}</h2>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            <Info className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span>
              Each skill is graphed separately so unrelated rubrics (e.g., communication writing vs
              quantitative calculations) are never averaged together.
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableSkillSlugs.length > 0 && (
            <div className="flex flex-wrap rounded-lg border border-slate-700/70 bg-space-950 p-0.5 text-xs">
              {availableSkillSlugs.map((slug) => {
                const label = SKILLS_CATALOG.find((s) => s.slug === slug)?.name ?? slug;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => {
                      setSkillFilter(slug);
                      setSelectedSession(null);
                    }}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      activeSkill === slug
                        ? 'bg-cyan-500/20 text-cyan-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex rounded-lg border border-slate-700/70 bg-space-950 p-0.5 text-xs">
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
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-space-950/60 p-6 text-center">
          <p className="text-sm font-medium text-slate-200">
            No saved assessment results yet for {activeSkillName}.
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            LogicGalaxy never invents progress points. Complete a 5-question {activeSkillName}{' '}
            assessment to plot your first real data point here.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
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
                name={`${activeSkillName} Score (%)`}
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

      {selectedSession && (
        <div className="mt-4 rounded-xl border border-cyan-500/35 bg-space-950/85 p-4 text-xs">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-bold text-cyan-200">
                {activeSkillName} Assessment · {selectedSession.score}% ({selectedSession.estimatedLevel})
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
        </div>
      )}
    </div>
  );
}
