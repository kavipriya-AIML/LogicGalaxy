import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, FileEdit, Rocket } from 'lucide-react';
import { MISSIONS_DATA } from '../data/missionsData';
import { useAuth } from '../hooks/useAuth';

export function MissionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { dashboard } = useAuth();
  const registeredMissionSlugs = useMemo(() => {
    const s = new Set((dashboard?.userSkills ?? []).map((u) => u.skillSlug));
    return ['python', 'sql'].filter((k) => s.has(k));
  }, [dashboard]);

  const initialFilter =
    (searchParams.get('skill') as 'mine' | 'all' | 'python' | 'sql') ||
    (registeredMissionSlugs.length > 0 ? 'mine' : 'all');
  const [filter, setFilter] = useState<'mine' | 'all' | 'python' | 'sql'>(initialFilter);

  const passedIds = useMemo(() => {
    const set = new Set<string>();
    for (const a of dashboard?.missionAttempts ?? []) {
      if (a.passed) set.add(a.missionId);
    }
    return set;
  }, [dashboard]);

  const whatIfPassedIds = useMemo(() => {
    const set = new Set<string>();
    for (const a of dashboard?.missionAttempts ?? []) {
      if (a.passed && a.isWhatIf) set.add(a.missionId);
    }
    return set;
  }, [dashboard]);

  const drafts = dashboard?.codeDrafts ?? {};

  const filtered = MISSIONS_DATA.filter((m) => {
    if (filter === 'all') return true;
    if (filter === 'mine') {
      return registeredMissionSlugs.length > 0
        ? registeredMissionSlugs.includes(m.skillSlug)
        : true;
    }
    return m.skillSlug === filter;
  });

  const changeFilter = (next: 'mine' | 'all' | 'python' | 'sql') => {
    setFilter(next);
    if (next === 'all') setSearchParams({});
    else setSearchParams({ skill: next });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            Space Coding Missions
          </span>
          <h1 className="text-3xl font-extrabold text-white">Mission Library</h1>
          <p className="mt-1 text-sm text-slate-400">
            Solve Python &amp; SQL missions in isolated sandboxes, then conquer the What If Lab.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-700 bg-space-950 p-1 text-xs font-semibold">
          {(['mine', 'all', 'python', 'sql'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => changeFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 uppercase transition ${
                filter === tab
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'mine' ? 'My Skills' : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((mission) => {
          const isPassed = passedIds.has(mission.id);
          const isWhatIfPassed = whatIfPassedIds.has(mission.id);
          const hasDraft = Boolean(drafts[mission.id]);

          return (
            <div
              key={mission.id}
              className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      mission.skillSlug === 'python'
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : mission.skillSlug === 'sql'
                        ? 'bg-violet-500/20 text-violet-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {mission.skillSlug} · {mission.difficulty}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {isPassed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Solved
                      </span>
                    )}
                    {isWhatIfPassed && (
                      <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                        What-If
                      </span>
                    )}
                    {!isPassed && hasDraft && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-300">
                        <FileEdit className="h-3 w-3" /> Draft Saved
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="mt-3 text-lg font-bold text-white">{mission.title}</h2>
                <p className="text-xs text-cyan-300/80">
                  {mission.planetArea} · Concept: {mission.conceptSlug}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{mission.story}</p>
              </div>

              <div className="mt-4 border-t border-slate-800 pt-3">
                {mission.comingSoon ? (
                  <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-space-950/70 px-3 py-2 text-xs text-slate-400">
                    <Clock className="h-4 w-4 text-amber-400" />
                    <span>Interactive JS Park missions coming soon.</span>
                  </div>
                ) : (
                  <Link
                    to={`/missions/${mission.id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500/90 to-violet-500/90 py-2.5 text-xs font-bold text-white hover:brightness-110"
                  >
                    <Rocket className="h-3.5 w-3.5" />
                    <span>{hasDraft ? 'Continue Mission' : isPassed ? 'Revisit Mission' : 'Start Mission'}</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
