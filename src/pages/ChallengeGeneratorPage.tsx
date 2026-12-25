import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Flag, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { CONCEPTS_DATA } from '../data/conceptsData';
import { resolveTutorBackendBase } from '../services/dataService';
import {
  loadInnovativeRecords,
  reportChallengeIssue,
  saveGeneratedChallenge,
  type GeneratedChallengeRecord,
} from '../services/learningPlatformService';
import type { Difficulty } from '@shared/adaptiveEngine';

export function ChallengeGeneratorPage() {
  const { user, isSandboxMode } = useAuth();
  const userId = user?.id ?? 'local-sandbox-user';

  const supported = SKILLS_CATALOG.filter((s) => s.isSupported);
  const [skillSlug, setSkillSlug] = useState(supported[0]?.slug ?? 'python');
  const [conceptSlug, setConceptSlug] = useState('loops');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [scenarioType, setScenarioType] = useState('real-world-workplace');
  const [language, setLanguage] = useState<'en' | 'ta' | 'tanglish'>('en');
  const [includeVisual, setIncludeVisual] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [current, setCurrent] = useState<GeneratedChallengeRecord | null>(null);
  const [history, setHistory] = useState<GeneratedChallengeRecord[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Incorrect or unclear wording');
  const [reportSent, setReportSent] = useState(false);

  const conceptsForSkill = CONCEPTS_DATA.filter((c) => c.skillSlug === skillSlug);

  useEffect(() => {
    if (conceptsForSkill.length > 0 && !conceptsForSkill.some((c) => c.slug === conceptSlug)) {
      setConceptSlug(conceptsForSkill[0].slug);
    }
  }, [skillSlug, conceptsForSkill, conceptSlug]);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setHistory(b.generatedChallenges);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const buildStructuredChallenge = (): GeneratedChallengeRecord['challenge'] => {
    const skillName = supported.find((s) => s.slug === skillSlug)?.name ?? skillSlug;
    return {
      title: `${skillName} Practice Scenario — ${conceptSlug}`,
      scenario: `In a ${scenarioType.replace(/-/g, ' ')} setting (${difficulty} level), your team applies "${conceptSlug}" to solve a time-sensitive task with incomplete initial notes.`,
      prompt: `Describe how you would apply "${conceptSlug}" in ${skillName} here, verify one edge case, and explain how you would check your result.`,
      rubric: [
        `Names how "${conceptSlug}" addresses the task`,
        'Checks at least one realistic edge case or constraint',
        'Includes a concrete verification step',
      ],
      explanation: `Structured practice prompt generated locally (not AI-generated). Unscored practice never modifies your verified assessment scores.`,
      diagramType: includeVisual ? 'concept-outline' : undefined,
    };
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setErrorMsg(null);
    setReportSent(false);
    const skillName = supported.find((s) => s.slug === skillSlug)?.name ?? skillSlug;

    try {
      let challenge: GeneratedChallengeRecord['challenge'] | null = null;
      let source: 'ollama' | 'structured-generator' = 'structured-generator';
      let isVerified = false;

      const base = resolveTutorBackendBase();
      if (base) {
        const resp = await fetch(`${base}/tutor/generate-challenge`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            skillSlug,
            skillName,
            conceptSlug,
            difficulty,
            scenarioType,
            language,
            includeVisual,
          }),
        }).catch(() => null);
        if (resp && resp.ok) {
          const data = (await resp.json()) as {
            challenge?: GeneratedChallengeRecord['challenge'];
            source?: 'ollama' | 'structured-generator';
            isVerified?: boolean;
          };
          if (data?.challenge?.prompt && data?.challenge?.title) {
            challenge = data.challenge;
            source = data.source ?? 'ollama';
            isVerified = Boolean(data.isVerified);
          }
        }
      }

      if (!challenge) {
        challenge = buildStructuredChallenge();
        source = 'structured-generator';
        isVerified = false;
      }

      // Deduplicate obvious duplicate prompts
      const duplicate = history.some(
        (h) => h.challenge.prompt.trim().toLowerCase() === challenge!.prompt.trim().toLowerCase()
      );
      if (duplicate) {
        challenge = {
          ...challenge,
          title: `${challenge.title} (Variation ${history.length + 1})`,
          scenario: `${challenge.scenario} Variation constraint: include an audit check for a second teammate.`,
        };
      }

      const saved = await saveGeneratedChallenge(userId, isSandboxMode, {
        skillSlug,
        conceptSlug,
        difficulty,
        scenarioType,
        language,
        challenge,
        isVerified,
        source,
      });
      setCurrent(saved);
      setHistory((prev) => [saved, ...prev]);
    } catch {
      setErrorMsg('Could not generate a practice challenge right now. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleReport = async () => {
    if (!current) return;
    await reportChallengeIssue(userId, isSandboxMode, {
      challengeId: current.id,
      skillSlug: current.skillSlug,
      reason: reportReason,
      details: current.challenge.title,
    });
    setReportSent(true);
    setReportOpen(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" /> Skill Challenge Generator
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">Generate Practice Challenge</h1>
        <p className="mt-1 text-sm text-slate-400">
          Create fresh practice scenarios via your configured Ollama model or structured offline generator. Unverified generated prompts always remain <strong className="text-amber-200">Unscored Practice</strong> and never alter verified scores.
        </p>
      </div>

      <div className="glass-panel grid gap-3 rounded-3xl p-5 text-xs sm:grid-cols-2 lg:grid-cols-3">
        <label className="space-y-1">
          <span className="font-semibold text-slate-300">Skill</span>
          <select value={skillSlug} onChange={(e) => setSkillSlug(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white">
            {supported.map((s) => (
              <option key={s.slug} value={s.slug}>{s.name}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-slate-300">Concept</span>
          <select value={conceptSlug} onChange={(e) => setConceptSlug(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white">
            {conceptsForSkill.length > 0 ? (
              conceptsForSkill.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)
            ) : (
              <option value="fundamentals">Core Fundamentals</option>
            )}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-slate-300">Difficulty</span>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white">
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-slate-300">Scenario Type</span>
          <select value={scenarioType} onChange={(e) => setScenarioType(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white">
            <option value="real-world-workplace">Workplace</option>
            <option value="campus-project">Campus Project</option>
            <option value="customer-incident">Customer Incident</option>
            <option value="debugging-audit">Debugging / Audit</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-slate-300">Language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value as 'en' | 'ta' | 'tanglish')} className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-white">
            <option value="en">English</option>
            <option value="ta">தமிழ் (Tamil)</option>
            <option value="tanglish">Tamil + English (Tanglish)</option>
          </select>
        </label>

        <label className="flex items-center gap-2 pt-5 text-slate-200">
          <input type="checkbox" checked={includeVisual} onChange={(e) => setIncludeVisual(e.target.checked)} className="accent-cyan-400" />
          Include visual suggestion
        </label>

        <div className="sm:col-span-2 lg:col-span-3">
          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-45"
          >
            {generating ? 'Generating Challenge…' : 'Generate Practice Challenge'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-100">
          {errorMsg}
        </div>
      )}

      {current && (
        <div className="glass-panel space-y-3 rounded-3xl border border-cyan-500/30 p-6 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-bold text-amber-200">
                {current.isVerified ? 'Verified Practice' : 'Unscored Practice'}
              </span>
              <span className="rounded-full bg-space-950 px-2.5 py-0.5 text-cyan-200">
                {current.source === 'ollama' ? 'Generated by Local AI (Ollama)' : 'Structured Generator (Offline)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-slate-300 hover:border-rose-400"
            >
              <Flag className="h-3 w-3" /> Report Question
            </button>
          </div>

          <h2 className="text-xl font-extrabold text-white">{current.challenge.title}</h2>
          <p className="text-sm text-slate-300">{current.challenge.scenario}</p>
          <p className="rounded-xl border border-slate-800 bg-space-950 p-3 text-sm font-semibold text-white">
            {current.challenge.prompt}
          </p>

          {current.challenge.rubric && (
            <div className="rounded-xl border border-slate-800 bg-space-950/75 p-3">
              <div className="font-bold text-cyan-300">Transparent Self-Check Rubric</div>
              <ul className="mt-1 list-inside list-disc space-y-1 text-slate-300">
                {current.challenge.rubric.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-space-950/60 p-3 text-slate-400">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>{current.challenge.explanation}</span>
          </div>

          {reportOpen && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3">
              <input
                type="text"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-space-950 px-3 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={() => void handleReport()}
                className="rounded-lg bg-rose-500 px-3 py-1.5 font-bold text-white"
              >
                Submit Report
              </button>
            </div>
          )}

          {reportSent && (
            <div className="flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> Report saved for review.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
