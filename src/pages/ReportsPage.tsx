import { useEffect, useState } from 'react';
import { Copy, ExternalLink, FileCheck, Lock, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { CONCEPTS_DATA } from '../data/conceptsData';
import { MISSIONS_DATA } from '../data/missionsData';
import {
  createSharedReport,
  listSharedReports,
  revokeSharedReport,
} from '../services/dataService';
import type { ConceptStatus, SharedReport, SharedReportSnapshot } from '../types';

export function ReportsPage() {
  const { user, isSandboxMode, dashboard } = useAuth();
  const [reports, setReports] = useState<SharedReport[]>([]);
  const [title, setTitle] = useState('LogicGalaxy Skill Evidence Report');
  const [includeCode, setIncludeCode] = useState(false);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadReports = async () => {
    try {
      const rows = await listSharedReports(user?.id ?? 'local-sandbox-user', isSandboxMode);
      setReports(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports.');
    }
  };

  useEffect(() => {
    void loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, isSandboxMode]);

  const buildSnapshot = (): SharedReportSnapshot => {
    const sessions = (dashboard?.assessmentSessions ?? []).filter(
      (s) => s.status === 'completed' && s.score !== null && s.completedAt
    );

    const skillsAssessed = (['python', 'sql'] as const).map((slug) => {
      const us = dashboard?.userSkills.find((u) => u.skillSlug === slug);
      const latest = [...sessions].reverse().find((s) => s.skillSlug === slug);
      return {
        skillSlug: slug,
        skillName: slug === 'python' ? 'Python' : 'SQL',
        estimatedLevel: us?.estimatedLevel ?? 'More Evidence Needed',
        latestScore: latest?.score ?? null,
      };
    });

    const completedMissions = MISSIONS_DATA.filter((m) =>
      dashboard?.missionAttempts.some((a) => a.missionId === m.id && a.passed)
    ).map((m) => {
      const passAttempt = dashboard!.missionAttempts.find(
        (a) => a.missionId === m.id && a.passed
      )!;
      const whatIfPassed = dashboard!.missionAttempts.some(
        (a) => a.missionId === m.id && a.passed && a.isWhatIf
      );
      return {
        missionId: m.id,
        title: m.title,
        skillSlug: m.skillSlug,
        conceptSlug: m.conceptSlug,
        passedAt: passAttempt.createdAt,
        whatIfPassed,
      };
    });

    const conceptsDemonstrated = CONCEPTS_DATA.map((c) => {
      const ans = (dashboard?.assessmentAnswers ?? []).filter(
        (a) => a.skillSlug === c.skillSlug && a.conceptSlug === c.slug
      );
      const att = (dashboard?.missionAttempts ?? []).filter(
        (m) => m.skillSlug === c.skillSlug && m.conceptSlug === c.slug
      );
      const total = ans.length + att.length;
      const passed =
        ans.filter((a) => a.isCorrect).length + att.filter((m) => m.passed).length;
      let status: ConceptStatus = 'More Evidence Needed';
      if (total > 0) {
        status = passed > 0 && passed / total >= 0.6 ? 'Demonstrated' : 'Needs Practice';
      }
      return { skillSlug: c.skillSlug, conceptSlug: c.slug, status };
    });

    const progressHistory = sessions.map((s) => ({
      date: s.completedAt!,
      skillSlug: s.skillSlug,
      score: s.score!,
      estimatedLevel: s.estimatedLevel,
    }));

    const selectedFeedback = (dashboard?.missionAttempts ?? [])
      .filter((a) => a.feedbackText)
      .slice(-5)
      .map((a) => ({
        missionTitle: MISSIONS_DATA.find((m) => m.id === a.missionId)?.title ?? a.missionId,
        feedbackText: includeCode
          ? `${a.feedbackText!}\n\nCode snippet:\n${a.code.slice(0, 320)}`
          : a.feedbackText!,
        source: a.feedbackSource ?? 'rule-based-fallback',
      }));

    return {
      generatedAt: new Date().toISOString(),
      displayName: dashboard?.profile.displayName || 'Space Explorer',
      skillsAssessed,
      completedMissions,
      conceptsDemonstrated,
      progressHistory,
      selectedFeedback,
    };
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await createSharedReport({
        isSandbox: isSandboxMode,
        title: title.trim() || 'LogicGalaxy Skill Evidence Report',
        snapshot: buildSnapshot(),
      });
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create report.');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    await revokeSharedReport(isSandboxMode, id);
    await loadReports();
  };

  const copyLink = (token: string, id: string) => {
    const url = `${window.location.origin}/report/${token}`;
    void navigator.clipboard?.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
          Private by Default
        </span>
        <h1 className="text-3xl font-extrabold text-white">Shareable Evidence Reports</h1>
        <p className="mt-1 text-sm text-slate-400">
          Your progress is private unless you explicitly generate a sharing link. Public reports never include your email address and can be revoked anytime.
        </p>
      </div>

      <form onSubmit={handleCreate} className="glass-panel flex flex-wrap items-end gap-3 rounded-2xl p-5">
        <div className="flex-1 min-w-[220px]">
          <label className="block text-xs font-semibold text-slate-300">Report Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
          />
          <label className="mt-2 flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={includeCode}
              onChange={(e) => setIncludeCode(e.target.checked)}
              className="accent-cyan-400"
            />
            <span>Include selected code snippets in shared report (private by default)</span>
          </label>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white shadow hover:brightness-110 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>{creating ? 'Generating...' : 'Create Share Link'}</span>
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="glass-panel flex items-center gap-3 rounded-2xl p-6 text-sm text-slate-300">
            <Lock className="h-5 w-5 text-cyan-300" />
            <span>You have not created any shared links yet. All your evidence remains private.</span>
          </div>
        ) : (
          reports.map((rep) => (
            <div
              key={rep.id}
              className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-cyan-300" />
                  <span className="font-bold text-white">{rep.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      rep.isRevoked
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {rep.isRevoked ? 'Revoked' : 'Active Link'}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  Created {new Date(rep.createdAt).toLocaleString()} · Completed missions:{' '}
                  {rep.snapshot.completedMissions.length}
                </div>
              </div>

              {!rep.isRevoked && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyLink(rep.token, rep.id)}
                    className="flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedId === rep.id ? 'Copied!' : 'Copy Link'}</span>
                  </button>
                  <a
                    href={`/report/${rep.token}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-xl border border-slate-700 bg-space-900 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400/50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleRevoke(rep.id)}
                    className="flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Revoke</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
