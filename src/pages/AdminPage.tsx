import { useEffect, useState } from 'react';
import { Shield, Plus, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../services/apiClient';
import { SKILL_CATEGORIES, SUPPORTED_SKILLS } from '../data/skillsCatalog';

interface GeneratedDraft {
  id: string;
  skillSlug: string;
  conceptSlug: string;
  difficulty: 'easy' | 'medium' | 'hard';
  scenarioType: string;
  scenario: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  source: string;
  validationPassed: boolean;
  validationIssues: string[];
  reviewStatus: 'pending' | 'approved' | 'rejected';
}

interface AdminOverview {
  skills: Array<{ id: string; slug: string; name: string; category: string }>;
  courses: Array<{ id: string; title: string; provider: string }>;
  concepts: Array<{ id: string; skill_slug: string; slug: string; name: string }>;
  questions: Array<{ id: string; skill_slug: string; concept_slug: string; difficulty: string; prompt: string }>;
  missions: Array<{ id: string; skill_slug: string; title: string; difficulty: string }>;
}

export function AdminPage() {
  const { isSandboxMode, dashboard } = useAuth();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('Programming');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [genSkill, setGenSkill] = useState('communication');
  const [genConcept, setGenConcept] = useState('clarity');
  const [genDiff, setGenDiff] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [genType, setGenType] = useState<'scenario_mcq' | 'numerical' | 'short_written' | 'situational_judgment'>('scenario_mcq');
  const [generating, setGenerating] = useState(false);
  const [draftQueue, setDraftQueue] = useState<GeneratedDraft[]>([]);

  const isAdmin = Boolean(dashboard?.profile.isAdmin && !isSandboxMode);

  const load = async () => {
    try {
      const res = await apiRequest<AdminOverview>('/admin/overview');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin access denied.');
    }
  };

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="glass-panel rounded-3xl p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-amber-400" />
          <h1 className="mt-3 text-xl font-bold text-white">Protected Admin Interface</h1>
          <p className="mt-2 text-sm text-slate-300">
            Admin privileges are enforced on the server and database. Students cannot grant themselves admin roles from the browser. See{' '}
            <code className="text-cyan-300">docs/SUPABASE_SETUP.md</code> to promote an account via SQL.
          </p>
        </div>
      </div>
    );
  }

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    setStatusMsg(null);
    const slug = skillName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await apiRequest('/admin/skills', {
      method: 'POST',
      body: {
        id: `skill-${slug}`,
        slug,
        name: skillName.trim(),
        category: skillCategory,
      },
    });
    setSkillName('');
    setStatusMsg(`Saved skill "${skillName.trim()}".`);
    await load();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex items-center gap-2">
        <Shield className="h-6 w-6 text-violet-400" />
        <h1 className="text-2xl font-extrabold text-white">Admin Content Manager</h1>
      </div>

      {error && <div className="rounded-xl bg-rose-500/20 p-3 text-xs text-rose-200">{error}</div>}
      {statusMsg && <div className="rounded-xl bg-emerald-500/20 p-3 text-xs text-emerald-200">{statusMsg}</div>}

      <form onSubmit={handleAddSkill} className="glass-panel flex flex-wrap items-end gap-3 rounded-2xl p-5">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-slate-300">Add / Update Catalog Skill</label>
          <input
            type="text"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            placeholder="e.g. Data Engineering"
            className="mt-1 w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-300">Category</label>
          <select
            value={skillCategory}
            onChange={(e) => setSkillCategory(e.target.value)}
            className="mt-1 rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-sm text-white"
          >
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="flex items-center gap-1 rounded-xl bg-violet-500 px-4 py-2 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" /> Save Skill
        </button>
      </form>

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['Skills', data.skills.length],
            ['Courses', data.courses.length],
            ['Concepts', data.concepts.length],
            ['Questions', data.questions.length],
            ['Missions', data.missions.length],
          ].map(([label, count]) => (
            <div key={String(label)} className="glass-panel rounded-2xl p-4 text-center">
              <div className="text-2xl font-extrabold text-cyan-300">{count}</div>
              <div className="text-xs text-slate-400">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* AI Scenario Generator & Review Queue */}
      <section className="glass-panel space-y-4 rounded-2xl p-5">
        <div className="flex items-center gap-2 text-cyan-300">
          <Sparkles className="h-5 w-5" />
          <h2 className="text-base font-bold text-white">AI Scenario Generator &amp; Review Queue</h2>
        </div>
        <p className="text-xs text-slate-400">
          Drafts pass deterministic math/option/rubric validation before review. Falls back to reviewed templates when no LLM is configured.
        </p>

        <div className="grid gap-3 sm:grid-cols-5">
          <select
            value={genSkill}
            onChange={(e) => setGenSkill(e.target.value)}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white"
          >
            {SUPPORTED_SKILLS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={genConcept}
            onChange={(e) => setGenConcept(e.target.value)}
            placeholder="Concept slug"
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white"
          />
          <select
            value={genDiff}
            onChange={(e) => setGenDiff(e.target.value as 'easy' | 'medium' | 'hard')}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select
            value={genType}
            onChange={(e) => setGenType(e.target.value as typeof genType)}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white"
          >
            <option value="scenario_mcq">Scenario MCQ</option>
            <option value="numerical">Numerical (Verified)</option>
            <option value="short_written">Short Written (Rubric)</option>
            <option value="situational_judgment">Situational Judgment</option>
          </select>
          <button
            type="button"
            disabled={generating}
            onClick={async () => {
              setGenerating(true);
              setError(null);
              try {
                const draft = await apiRequest<Omit<GeneratedDraft, 'id' | 'reviewStatus'>>(
                  '/ai/generate-scenario',
                  {
                    method: 'POST',
                    body: {
                      skillSlug: genSkill,
                      conceptSlug: genConcept || 'general',
                      difficulty: genDiff,
                      scenarioType: genType,
                    },
                  }
                );
                setDraftQueue((prev) => [
                  { ...draft, id: crypto.randomUUID(), reviewStatus: 'pending' },
                  ...prev,
                ]);
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Generation failed.');
              } finally {
                setGenerating(false);
              }
            }}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Generate Candidate'}
          </button>
        </div>

        {draftQueue.length > 0 && (
          <div className="space-y-3">
            {draftQueue.map((d) => (
              <div key={d.id} className="rounded-xl border border-slate-800 bg-space-950/70 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-white">
                    {d.skillSlug} · {d.conceptSlug} ({d.difficulty}) · {d.source}
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      d.validationPassed
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-200'
                    }`}
                  >
                    {d.validationPassed ? 'Validation Passed' : 'Validation Issues'}
                  </span>
                </div>
                <p className="mt-2 text-slate-300">{d.scenario}</p>
                <p className="mt-1 font-semibold text-cyan-200">{d.prompt}</p>
                {d.validationIssues.length > 0 && (
                  <p className="mt-1 text-rose-300">{d.validationIssues.join(' ')}</p>
                )}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDraftQueue((prev) =>
                        prev.map((x) => (x.id === d.id ? { ...x, reviewStatus: 'approved' } : x))
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-emerald-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftQueue((prev) =>
                        prev.map((x) => (x.id === d.id ? { ...x, reviewStatus: 'rejected' } : x))
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-rose-200"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                  <span className="ml-auto capitalize text-slate-400">Status: {d.reviewStatus}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
