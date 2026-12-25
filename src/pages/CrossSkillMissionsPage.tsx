import { useEffect, useState } from 'react';
import { CheckCircle2, Layers, XCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { CROSS_SKILL_MISSIONS, type CrossSkillMission } from '../data/crossSkillMissionsData';
import {
  loadInnovativeRecords,
  saveCrossSkillAttempt,
} from '../services/learningPlatformService';
import { InteractiveDiagramEngine } from '../components/diagrams/InteractiveDiagramEngine';
import type { EvidenceCrossSkillAttempt } from '@shared/evidenceEngine';

export function CrossSkillMissionsPage() {
  const { user, isSandboxMode } = useAuth();
  const userId = user?.id ?? 'local-sandbox-user';
  const [selectedId, setSelectedId] = useState(CROSS_SKILL_MISSIONS[0].id);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<EvidenceCrossSkillAttempt[]>([]);
  const [submittedResult, setSubmittedResult] = useState<EvidenceCrossSkillAttempt | null>(null);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setHistory(b.crossSkillAttempts);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const active: CrossSkillMission =
    CROSS_SKILL_MISSIONS.find((m) => m.id === selectedId) ?? CROSS_SKILL_MISSIONS[0];

  useEffect(() => {
    setResponses({});
    setSubmittedResult(null);
  }, [selectedId]);

  const allAnswered = active.steps.every((s) => (responses[s.id] ?? '').trim().length > 0);

  const handleSubmit = async () => {
    if (!allAnswered) return;
    const perSkill: Record<string, { sum: number; count: number }> = {};
    for (const s of active.steps) {
      const val = (responses[s.id] ?? '').trim();
      let stepScore = 0;
      if (s.kind === 'choice') {
        stepScore = val === s.correctOption ? 100 : 0;
      } else {
        const lower = val.toLowerCase();
        const hits = (s.rubricKeywords ?? []).filter((kw) => lower.includes(kw)).length;
        stepScore = val.length >= 25 ? Math.min(100, 40 + hits * 20) : 30;
      }
      const cur = perSkill[s.skillSlug] ?? { sum: 0, count: 0 };
      cur.sum += stepScore;
      cur.count += 1;
      perSkill[s.skillSlug] = cur;
    }

    const skillScores: Record<string, number> = {};
    let totalSum = 0;
    let totalCnt = 0;
    for (const [slug, v] of Object.entries(perSkill)) {
      skillScores[slug] = Math.round(v.sum / v.count);
      totalSum += v.sum;
      totalCnt += v.count;
    }
    const overallScorePct = totalCnt > 0 ? Math.round(totalSum / totalCnt) : 0;
    const passed = overallScorePct >= 65;

    const saved = await saveCrossSkillAttempt(userId, isSandboxMode, {
      missionId: active.id,
      stepResponses: responses,
      skillScores,
      overallScorePct,
      passed,
    });
    setHistory((prev) => [saved, ...prev]);
    setSubmittedResult(saved);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
          <Layers className="h-3.5 w-3.5" /> Cross-Skill Missions
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">Real-World Multi-Skill Missions</h1>
        <p className="mt-1 text-sm text-slate-400">
          Combine technical, analytical, and human skills in one scenario. Each skill is scored separately — start any mission anytime.
        </p>
      </div>

      {/* Mission Selector Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CROSS_SKILL_MISSIONS.map((m) => {
          const done = history.find((h) => h.missionId === m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`rounded-2xl border p-4 text-left text-xs transition ${
                selectedId === m.id
                  ? 'border-cyan-400 bg-cyan-500/15'
                  : 'border-slate-800 bg-space-950/75 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="text-sm text-white">{m.title}</strong>
                {done && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                    {done.overallScorePct}%
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {m.skills.map((s) => (
                  <span key={s} className="rounded bg-space-900 px-2 py-0.5 text-[10px] text-cyan-200">
                    {s}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="glass-panel space-y-3 rounded-3xl p-5">
            <h2 className="text-xl font-extrabold text-white">{active.title}</h2>
            <p className="text-sm text-slate-300">{active.summary}</p>
            <pre className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-[#040714] p-3 font-mono text-xs text-cyan-200">
              {active.datasetSummary}
            </pre>

            <div className="space-y-4 pt-2">
              {active.steps.map((s) => (
                <div key={s.id} className="space-y-2 rounded-2xl border border-slate-800 bg-space-950/75 p-4 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                    Evaluates: {s.skillLabel}
                  </div>
                  <p className="text-sm font-semibold text-white">{s.prompt}</p>
                  {s.kind === 'choice' ? (
                    <div className="space-y-1.5">
                      {(s.options ?? []).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={Boolean(submittedResult)}
                          onClick={() => setResponses((prev) => ({ ...prev, [s.id]: opt }))}
                          className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                            responses[s.id] === opt
                              ? 'border-cyan-400 bg-cyan-500/20 text-white'
                              : 'border-slate-700 bg-space-900 text-slate-200'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      rows={3}
                      disabled={Boolean(submittedResult)}
                      value={responses[s.id] ?? ''}
                      onChange={(e) => setResponses((prev) => ({ ...prev, [s.id]: e.target.value }))}
                      placeholder="Write your clear explanation here..."
                      className="w-full rounded-xl border border-slate-700 bg-space-900 p-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                  )}
                  {submittedResult && (
                    <p className="rounded-lg bg-space-900/90 p-2 text-[11px] text-cyan-100">
                      <strong>Feedback:</strong> {s.feedback}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {!submittedResult ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => void handleSubmit()}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-45"
              >
                Submit Cross-Skill Mission
              </button>
            ) : (
              <div
                className={`space-y-2 rounded-2xl border p-4 text-xs ${
                  submittedResult.passed
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                }`}
              >
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  {submittedResult.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  Saved Overall Score: {submittedResult.overallScorePct}%
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(submittedResult.skillScores).map(([slug, score]) => (
                    <span key={slug} className="rounded-full bg-space-950/80 px-3 py-1 font-mono text-[11px] text-cyan-200">
                      {slug}: {score}%
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <InteractiveDiagramEngine
            diagramType={active.diagramType}
            title="Interactive Mission Panel"
            accessibleDescription={active.accessibleDescription}
          />
          <div className="glass-panel rounded-2xl p-4 text-xs text-slate-300">
            <div className="font-bold text-white">Scoring Criteria</div>
            <ul className="mt-2 list-inside list-disc space-y-1">
              {active.scoringCriteria.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
