import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { fetchPublicReport } from '../services/dataService';
import type { SharedReportSnapshot } from '../types';

export function PublicReportPage() {
  const { token } = useParams<{ token: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<{
    title: string;
    snapshot: SharedReportSnapshot;
    createdAt: string;
  } | null>(null);

  useEffect(() => {
    if (!token) return;
    fetchPublicReport(token)
      .then((res) => setReport(res))
      .catch((err) => setError(err instanceof Error ? err.message : 'Report unavailable'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-cyan-200">
        Loading shared evidence report...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="glass-panel rounded-3xl p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="mt-3 text-xl font-bold text-white">Report Unavailable</h1>
          <p className="mt-2 text-sm text-slate-300">
            {error || 'This evidence report does not exist or was revoked by the student.'}
          </p>
        </div>
      </div>
    );
  }

  const { snapshot } = report;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              LogicGalaxy Verified Evidence Snapshot
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-white">{report.title}</h1>
            <p className="text-xs text-slate-400">
              Student: <strong className="text-slate-200">{snapshot.displayName}</strong> · Generated{' '}
              {new Date(report.createdAt).toLocaleDateString()} · Email omitted for privacy
            </p>
          </div>
        </div>

        {/* Skills assessed */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {snapshot.skillsAssessed.map((sk) => (
            <div key={sk.skillSlug} className="rounded-2xl border border-slate-800 bg-space-950/75 p-4">
              <div className="text-xs uppercase text-slate-400">{sk.skillName}</div>
              <div className="mt-1 text-xl font-bold text-cyan-300">{sk.estimatedLevel}</div>
              <div className="text-xs text-slate-400">
                Latest assessment score: {sk.latestScore !== null ? `${sk.latestScore}%` : 'No assessment yet'}
              </div>
            </div>
          ))}
        </div>

        {/* Concepts */}
        <div className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-300">
            Concepts Demonstrated
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {snapshot.conceptsDemonstrated.map((c) => (
              <div
                key={`${c.skillSlug}-${c.conceptSlug}`}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-space-950/60 px-3 py-2 text-xs"
              >
                <span className="text-slate-200">
                  {c.skillSlug.toUpperCase()} · {c.conceptSlug}
                </span>
                <span
                  className={
                    c.status === 'Demonstrated'
                      ? 'font-semibold text-emerald-300'
                      : c.status === 'Needs Practice'
                      ? 'text-amber-300'
                      : 'text-slate-500'
                  }
                >
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Completed Missions */}
        <div className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-300">
            Completed Missions ({snapshot.completedMissions.length})
          </h2>
          {snapshot.completedMissions.length === 0 ? (
            <p className="text-xs text-slate-400">No missions completed in this snapshot yet.</p>
          ) : (
            <div className="space-y-2">
              {snapshot.completedMissions.map((m) => (
                <div
                  key={m.missionId}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-space-950/60 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="font-semibold text-white">{m.title}</span>
                    <span className="text-slate-400">({m.skillSlug})</span>
                  </div>
                  {m.whatIfPassed && (
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] text-violet-200">
                      What-If Passed
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
