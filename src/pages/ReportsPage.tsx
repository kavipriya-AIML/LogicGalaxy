import { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { CONCEPTS_DATA } from '../data/conceptsData';
import { MISSIONS_DATA } from '../data/missionsData';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { computeEvidenceBasedSkillScore } from '@shared/evidenceEngine';
import {
  EMPTY_INNOVATIVE_RECORDS,
  loadInnovativeRecords,
  type InnovativeRecordsBundle,
} from '../services/learningPlatformService';
import {
  createSharedReport,
  listSharedReports,
  revokeSharedReport,
} from '../services/dataService';
import type { ConceptStatus, SharedReport, SharedReportSnapshot } from '../types';

export function ReportsPage() {
  const { user, isSandboxMode, dashboard } = useAuth();
  const userId = user?.id ?? 'local-sandbox-user';

  const [records, setRecords] = useState<InnovativeRecordsBundle>(EMPTY_INNOVATIVE_RECORDS);
  const [reports, setReports] = useState<SharedReport[]>([]);
  const [title, setTitle] = useState('LogicGalaxy Skill Evidence Portfolio');
  const [includeMissions, setIncludeMissions] = useState(true);
  const [includeTransfer, setIncludeTransfer] = useState(true);
  const [includeRecall, setIncludeRecall] = useState(true);
  const [includeFeedback, setIncludeFeedback] = useState(false);
  const [consentPublic, setConsentPublic] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [rows, innov] = await Promise.all([
        listSharedReports(userId, isSandboxMode),
        loadInnovativeRecords(userId, isSandboxMode),
      ]);
      setReports(rows);
      setRecords(innov);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio.');
    }
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, isSandboxMode]);

  const evidenceSummaries = useMemo(() => {
    const tracked = dashboard?.userSkills ?? [];
    const fallbackSlugs = ['python', 'sql'];
    const skills =
      tracked.length > 0
        ? tracked.map((u) => {
            const cat = SKILLS_CATALOG.find((s) => s.slug === u.skillSlug);
            return { slug: u.skillSlug, name: u.skillName, isSupported: cat?.isSupported ?? false };
          })
        : fallbackSlugs.map((slug) => ({
            slug,
            name: slug === 'python' ? 'Python' : 'SQL',
            isSupported: true,
          }));

    return skills.map((sk) =>
      computeEvidenceBasedSkillScore({
        skillSlug: sk.slug,
        skillName: sk.name,
        isSupported: sk.isSupported,
        answers: dashboard?.assessmentAnswers ?? [],
        missionAttempts: dashboard?.missionAttempts ?? [],
        transferAttempts: records.transferAttempts,
        recallAttempts: records.recallAttempts,
        crossSkillAttempts: records.crossSkillAttempts,
        simulationAttempts: records.simulationAttempts,
      })
    );
  }, [dashboard, records]);

  // Strictly excludes email addresses, private raw answers, and account tokens
  const buildSnapshot = (): SharedReportSnapshot => {
    const sessions = (dashboard?.assessmentSessions ?? []).filter(
      (s) => s.status === 'completed' && s.score !== null && s.completedAt
    );

    const skillsAssessed = evidenceSummaries.map((ev) => {
      const us = dashboard?.userSkills.find((u) => u.skillSlug === ev.skillSlug);
      return {
        skillSlug: ev.skillSlug,
        skillName: ev.skillName,
        estimatedLevel: us?.estimatedLevel ?? 'More Evidence Needed',
        latestScore: ev.overallCompositePct,
      };
    });

    const completedMissions = includeMissions
      ? MISSIONS_DATA.filter((m) =>
          dashboard?.missionAttempts.some((a) => a.missionId === m.id && a.passed)
        ).map((m) => {
          const passAttempt = dashboard!.missionAttempts.find(
            (a) => a.missionId === m.id && a.passed
          )!;
          return {
            missionId: m.id,
            title: m.title,
            skillSlug: m.skillSlug,
            conceptSlug: m.conceptSlug,
            passedAt: passAttempt.createdAt,
            whatIfPassed: dashboard!.missionAttempts.some(
              (a) => a.missionId === m.id && a.passed && a.isWhatIf
            ),
          };
        })
      : [];

    const conceptsDemonstrated = CONCEPTS_DATA.map((c) => {
      const ans = (dashboard?.assessmentAnswers ?? []).filter(
        (a) => a.skillSlug === c.skillSlug && a.conceptSlug === c.slug
      );
      const att = (dashboard?.missionAttempts ?? []).filter(
        (m) => m.skillSlug === c.skillSlug && m.conceptSlug === c.slug
      );
      const tr = includeTransfer
        ? records.transferAttempts.filter(
            (t) => t.skillSlug === c.skillSlug && t.conceptSlug === c.slug
          )
        : [];
      const total = ans.length + att.length + tr.length;
      const passed =
        ans.filter((a) => a.isCorrect).length +
        att.filter((m) => m.passed).length +
        tr.filter((t) => t.passed).length;
      let status: ConceptStatus = 'More Evidence Needed';
      if (total > 0) {
        status = passed > 0 && passed / total >= 0.6 ? 'Demonstrated' : 'Needs Practice';
      }
      return { skillSlug: c.skillSlug, conceptSlug: c.slug, status };
    }).filter((x) => x.status !== 'More Evidence Needed');

    const progressHistory = sessions.map((s) => ({
      date: s.completedAt!,
      skillSlug: s.skillSlug,
      score: s.score!,
      estimatedLevel: s.estimatedLevel,
    }));

    const selectedFeedback = includeFeedback
      ? (dashboard?.missionAttempts ?? [])
          .filter((a) => a.feedbackText)
          .slice(-5)
          .map((a) => ({
            missionTitle: MISSIONS_DATA.find((m) => m.id === a.missionId)?.title ?? a.missionId,
            feedbackText: a.feedbackText!,
            source: a.feedbackSource ?? 'rule-based-fallback',
          }))
      : [];

    return {
      generatedAt: new Date().toISOString(),
      displayName: dashboard?.profile.displayName || 'LogicGalaxy Learner',
      skillsAssessed,
      completedMissions,
      conceptsDemonstrated,
      progressHistory,
      selectedFeedback,
    };
  };

  const handleDownloadJson = () => {
    const payload = {
      recordType: 'LogicGalaxy Learning Record (NOT an accredited certification)',
      generatedAt: new Date().toISOString(),
      learner: dashboard?.profile.displayName || 'LogicGalaxy Learner',
      skills: evidenceSummaries,
      transferIncluded: includeTransfer ? records.transferAttempts.length : 0,
      recallIncluded: includeRecall ? records.recallAttempts.length : 0,
      crossSkillMissionsCompleted: records.crossSkillAttempts.length,
      simulationsCompleted: records.simulationAttempts.length,
      limitations:
        'LogicGalaxy reports summarize platform practice evidence only and do not constitute an accredited certification. Email and private answers are never included.',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'logicgalaxy-skill-portfolio.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentPublic) {
      setError('Please confirm consent before creating a shareable public link.');
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const snap = buildSnapshot();
      await createSharedReport({
        isSandbox: isSandboxMode,
        title: title.trim() || 'LogicGalaxy Skill Evidence Portfolio',
        snapshot: snap,
      });
      setConsentPublic(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create report.');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    await revokeSharedReport(isSandboxMode, id);
    await loadAll();
  };

  const copyLink = async (token: string, id: string) => {
    const url = `${window.location.origin}/report/${token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
            <Lock className="h-3.5 w-3.5" /> Private by Default
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Skill Evidence Portfolio</h1>
          <p className="mt-1 text-sm text-slate-400">
            A learner-controlled <strong className="text-slate-200">LogicGalaxy learning record</strong> (not an accredited certification). Email addresses and private answers are never exposed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setPreviewOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 font-semibold text-cyan-100"
          >
            <Eye className="h-3.5 w-3.5" /> {previewOpen ? 'Hide Preview' : 'Preview Portfolio'}
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-950 px-3.5 py-2 font-semibold text-slate-200 hover:border-emerald-400"
          >
            <Download className="h-3.5 w-3.5" /> Download Report
          </button>
        </div>
      </div>

      {/* Live Portfolio Summary */}
      {previewOpen && (
        <div className="glass-panel space-y-4 rounded-3xl border border-cyan-500/30 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                {dashboard?.profile.displayName || 'LogicGalaxy Learner'} — Portfolio Preview
              </h2>
              <p className="text-xs text-slate-400">
                Cross-Skill Missions: {records.crossSkillAttempts.length} · Decision Simulations: {records.simulationAttempts.length} · Transfer Attempts: {records.transferAttempts.length} · Recall Checks: {records.recallAttempts.length}
              </p>
            </div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-[10px] font-semibold text-amber-200">
              Learning Record · Not Accredited Certification
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {evidenceSummaries.map((ev) => (
              <div key={ev.skillSlug} className="rounded-2xl border border-slate-800 bg-space-950/75 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-white">{ev.skillName}</strong>
                  <span className="font-mono text-cyan-200">
                    {ev.overallCompositePct === null ? '—' : `${ev.overallCompositePct}%`}
                  </span>
                </div>
                <div className="mt-1 text-[10px] text-slate-400">
                  Strength: {ev.evidenceStrength} · {ev.totalObservations} obs.
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-slate-300">
                  {ev.dimensions.map((d) => (
                    <div key={d.key} className="flex justify-between">
                      <span>{d.label}</span>
                      <span className="font-mono">{d.scorePct === null ? '—' : `${d.scorePct}%`}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[10px] text-amber-200/80">{ev.limitationsNote}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share Controls */}
      <form onSubmit={(e) => void handleCreate(e)} className="glass-panel space-y-4 rounded-3xl p-6 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Plus className="h-4 w-4 text-cyan-400" /> Choose What to Share &amp; Create Shareable Report
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Portfolio Title"
          className="w-full rounded-xl border border-slate-700 bg-space-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
        />

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-space-950/70 p-2.5 text-slate-200">
            <input type="checkbox" checked={includeMissions} onChange={(e) => setIncludeMissions(e.target.checked)} className="accent-cyan-400" />
            Include completed missions
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-space-950/70 p-2.5 text-slate-200">
            <input type="checkbox" checked={includeTransfer} onChange={(e) => setIncludeTransfer(e.target.checked)} className="accent-cyan-400" />
            Include transfer evidence
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-space-950/70 p-2.5 text-slate-200">
            <input type="checkbox" checked={includeRecall} onChange={(e) => setIncludeRecall(e.target.checked)} className="accent-cyan-400" />
            Include recall summary
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-space-950/70 p-2.5 text-slate-200">
            <input type="checkbox" checked={includeFeedback} onChange={(e) => setIncludeFeedback(e.target.checked)} className="accent-cyan-400" />
            Include mentor feedback
          </label>
        </div>

        <label className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-amber-100">
          <input
            type="checkbox"
            checked={consentPublic}
            onChange={(e) => setConsentPublic(e.target.checked)}
            className="mt-0.5 accent-amber-400"
          />
          <span>
            I consent to generating a public read-only link for the selected summary. I understand my email address and private submitted answers are excluded, and I can revoke the link anytime.
          </span>
        </label>

        <button
          type="submit"
          disabled={creating || !consentPublic}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 font-bold text-white disabled:opacity-45"
        >
          <FileCheck className="h-4 w-4" />
          {creating ? 'Creating…' : 'Create Shareable Report'}
        </button>

        {error && <p className="text-rose-300">{error}</p>}
      </form>

      {/* Existing Shared Links */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-white">Your Share Links</h2>
        {reports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
            No public links created. Your portfolio remains completely private.
          </div>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <strong className="text-sm text-white">{r.title}</strong>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      r.isRevoked ? 'bg-rose-500/20 text-rose-200' : 'bg-emerald-500/20 text-emerald-200'
                    }`}
                  >
                    {r.isRevoked ? 'Revoked' : 'Public Link Active'}
                  </span>
                </div>
                <div className="mt-0.5 text-slate-400">
                  Created {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>
              {!r.isRevoked && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void copyLink(r.token, r.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950 px-3 py-1.5 text-cyan-200"
                  >
                    <Copy className="h-3.5 w-3.5" /> {copiedId === r.id ? 'Copied!' : 'Copy Link'}
                  </button>
                  <a
                    href={`/report/${r.token}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950 px-3 py-1.5 text-slate-200"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleRevoke(r.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Revoke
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
