import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { History } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { buildLearningProgressReplay, type ReplayMilestone } from '@shared/evidenceEngine';
import {
  EMPTY_INNOVATIVE_RECORDS,
  loadInnovativeRecords,
  type InnovativeRecordsBundle,
} from '../services/learningPlatformService';

export function ProgressReplayPage() {
  const { user, isSandboxMode, dashboard } = useAuth();
  const userId = user?.id ?? 'local-sandbox-user';
  const [records, setRecords] = useState<InnovativeRecordsBundle>(EMPTY_INNOVATIVE_RECORDS);
  const [skillFilter, setSkillFilter] = useState('all');
  const [daysRange, setDaysRange] = useState<number | 'all'>('all');
  const [selectedMilestone, setSelectedMilestone] = useState<ReplayMilestone | null>(null);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setRecords(b);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const replay = useMemo(
    () =>
      buildLearningProgressReplay({
        skillFilter,
        daysRange,
        answers: dashboard?.assessmentAnswers ?? [],
        sessions: dashboard?.assessmentSessions ?? [],
        missionAttempts: dashboard?.missionAttempts ?? [],
        transferAttempts: records.transferAttempts,
        recallAttempts: records.recallAttempts,
        crossSkillAttempts: records.crossSkillAttempts,
        simulationAttempts: records.simulationAttempts,
        studioProgress: records.studioProgress,
        studySessions: dashboard?.studySessions ?? [],
      }),
    [skillFilter, daysRange, dashboard, records]
  );

  const skillOptions = useMemo(() => {
    const s = new Set<string>();
    for (const u of dashboard?.userSkills ?? []) s.add(u.skillSlug);
    for (const a of dashboard?.assessmentAnswers ?? []) s.add(a.skillSlug);
    for (const t of records.transferAttempts) s.add(t.skillSlug);
    return [...s].sort();
  }, [dashboard, records]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
            <History className="h-3.5 w-3.5" /> Learning Progress Replay
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Your Real Growth Timeline</h1>
          <p className="mt-1 text-sm text-slate-400">
            Every milestone and chart below is built strictly from saved activity — zero invented decoration.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white"
          >
            <option value="all">All Skills</option>
            {skillOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={String(daysRange)}
            onChange={(e) => setDaysRange(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white"
          >
            <option value="all">All Time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Milestone Timeline */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-panel space-y-3 rounded-3xl p-5 lg:col-span-7">
          <h2 className="text-sm font-bold text-white">Saved Activity Milestones ({replay.milestones.length})</h2>
          {replay.milestones.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-700 bg-space-950/60 p-6 text-center text-xs text-slate-400">
              No saved milestones match this filter yet. Complete an assessment, Learning Studio check, transfer challenge, or mission to start your replay.
            </p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {replay.milestones.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMilestone(m)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left text-xs transition ${
                    selectedMilestone?.id === m.id
                      ? 'border-cyan-400 bg-cyan-500/15'
                      : 'border-slate-800 bg-space-950/70 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      Day {m.dayNumber} · {m.skillSlug} · {m.activityType}
                    </div>
                    <div className="font-semibold text-white">{m.title}</div>
                  </div>
                  <div className="text-right font-mono text-[11px] text-emerald-200">
                    {m.resultLabel}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-3xl p-5 text-xs lg:col-span-5">
          <h2 className="text-sm font-bold text-white">Milestone Details</h2>
          {selectedMilestone ? (
            <div className="mt-3 space-y-2 rounded-2xl border border-slate-800 bg-space-950/75 p-4">
              <div className="text-cyan-300 font-bold">Day {selectedMilestone.dayNumber} — {selectedMilestone.dateKey}</div>
              <div className="text-base font-extrabold text-white">{selectedMilestone.title}</div>
              <div>Skill: <strong className="text-white">{selectedMilestone.skillSlug}</strong></div>
              <div>Result: <strong className="text-emerald-300">{selectedMilestone.resultLabel}</strong></div>
              {selectedMilestone.relatedConcepts.length > 0 && (
                <div>Related concepts: {selectedMilestone.relatedConcepts.join(', ')}</div>
              )}
              <p className="pt-1 leading-relaxed text-slate-300">{selectedMilestone.evidenceSummary}</p>
            </div>
          ) : (
            <p className="mt-3 text-slate-400">Click any milestone on the left to inspect its saved evidence.</p>
          )}
        </div>
      </div>

      {/* 6 Graphical Views */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <ChartCard title="Accuracy Over Time" empty={replay.accuracyOverTime.length === 0}>
          <LineChart data={replay.accuracyOverTime}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
            <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} />
            <Tooltip />
            <Line type="monotone" dataKey="accuracy" stroke="#22d3ee" strokeWidth={2} />
          </LineChart>
        </ChartCard>

        <ChartCard title="Study Time (min)" empty={replay.studyTimeOverTime.length === 0}>
          <BarChart data={replay.studyTimeOverTime}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} />
            <Tooltip />
            <Bar dataKey="minutes" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Practice Completion (Cumulative)" empty={replay.practiceCompletion.length === 0}>
          <LineChart data={replay.practiceCompletion}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} />
            <Tooltip />
            <Line type="monotone" dataKey="cumulative" stroke="#10b981" strokeWidth={2} />
          </LineChart>
        </ChartCard>

        <ChartCard title="Concept Growth" empty={replay.conceptGrowth.length === 0}>
          <LineChart data={replay.conceptGrowth}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} />
            <Tooltip />
            <Line type="monotone" dataKey="conceptsSeen" stroke="#f59e0b" strokeWidth={2} />
          </LineChart>
        </ChartCard>

        <ChartCard title="Transfer Performance (%)" empty={replay.transferPerformance.length === 0}>
          <BarChart data={replay.transferPerformance}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
            <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} />
            <Tooltip />
            <Bar dataKey="scorePct" fill="#06b6d4" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Recall Performance (%)" empty={replay.recallPerformance.length === 0}>
          <BarChart data={replay.recallPerformance}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
            <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} />
            <Tooltip />
            <Bar dataKey="accuracy" fill="#34d399" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  empty,
  children,
}: {
  title: string;
  empty: boolean;
  children: React.ReactElement;
}) {
  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="mb-2 text-xs font-bold text-white">{title}</div>
      {empty ? (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-800 text-[11px] text-slate-500">
          No recorded data yet
        </div>
      ) : (
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
