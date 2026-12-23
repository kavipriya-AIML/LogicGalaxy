import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Plus, Search, Send, Sparkles } from 'lucide-react';
import { SKILLS_CATALOG, SKILL_CATEGORIES, normalizeAndResolveSkill } from '../data/skillsCatalog';
import { COURSES_CATALOG } from '../data/coursesCatalog';
import {
  getContentReviewRequests,
  requestSkillContentReview,
  saveOnboardingSelections,
} from '../services/dataService';
import { useAuth } from '../hooks/useAuth';

export function OnboardingPage() {
  const { user, isSandboxMode, dashboard, refreshDashboard } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [displayName, setDisplayName] = useState(dashboard?.profile.displayName || 'Explorer');
  const [learningGoals, setLearningGoals] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('logicgalaxy_learning_goals_v1');
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore
    }
    return ['Improve communication clarity', 'Build quantitative & logic strength'];
  });

  // Step 1: Skills
  const [skillQuery, setSkillQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedSkills, setSelectedSkills] = useState<
    Array<{ slug: string; name: string; isCustom: boolean }>
  >(() =>
    dashboard?.userSkills.length
      ? dashboard.userSkills.map((s) => ({
          slug: s.skillSlug,
          name: s.skillName,
          isCustom: s.isCustom,
        }))
      : []
  );
  const [customSkill, setCustomSkill] = useState('');
  const [requestedReviews, setRequestedReviews] = useState<Set<string>>(
    () => new Set(getContentReviewRequests().map((r) => r.skillSlug))
  );
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  // Step 2: Courses & Certifications
  const [courseQuery, setCourseQuery] = useState('');
  const [selectedCourses, setSelectedCourses] = useState<
    Array<{ slug?: string; title: string; provider?: string; isCustom: boolean }>
  >(() =>
    dashboard?.userCourses.map((c) => ({
      slug: c.courseSlug,
      title: c.title,
      provider: c.provider,
      isCustom: c.isCustom,
    })) ?? []
  );
  const [customCourse, setCustomCourse] = useState('');
  const [customProvider, setCustomProvider] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return SKILLS_CATALOG.filter((s) => {
      if (activeCategory === 'Ready' && !s.isSupported) return false;
      if (activeCategory !== 'All' && activeCategory !== 'Ready' && s.category !== activeCategory) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    }).sort((a, b) => Number(b.isSupported) - Number(a.isSupported) || a.name.localeCompare(b.name));
  }, [skillQuery, activeCategory]);

  const filteredCourses = useMemo(() => {
    const q = courseQuery.trim().toLowerCase();
    if (!q) return COURSES_CATALOG.slice(0, 40);
    return COURSES_CATALOG.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.provider.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [courseQuery]);

  const toggleSkill = (slug: string, name: string) => {
    setSelectedSkills((prev) =>
      prev.some((s) => s.slug === slug)
        ? prev.filter((s) => s.slug !== slug)
        : [...prev, { slug, name, isCustom: false }]
    );
  };

  const addCustomSkill = () => {
    const resolved = normalizeAndResolveSkill(customSkill);
    if (!resolved) return;
    if (!selectedSkills.some((s) => s.slug === resolved.slug)) {
      setSelectedSkills((prev) => [
        ...prev,
        { slug: resolved.slug, name: resolved.name, isCustom: resolved.isCustom },
      ]);
    }
    if (resolved.matchedExisting) {
      setReviewNotice(
        resolved.isSupported
          ? `Matched "${resolved.name}" — 5Q Initial Assessment + 50Q Practice Bank ready immediately!`
          : `Matched catalog skill "${resolved.name}" (0/50 scored bank pending review).`
      );
    }
    setCustomSkill('');
  };

  const handleRequestReview = async (slug: string, name: string, category = 'Custom') => {
    await requestSkillContentReview({
      isSandbox: isSandboxMode,
      userId: user?.id ?? 'local-sandbox-user',
      skillSlug: slug,
      skillName: name,
      category,
    });
    setRequestedReviews((prev) => new Set(prev).add(slug));
    setReviewNotice(`Content review request saved for "${name}".`);
  };

  const toggleCourse = (c: (typeof COURSES_CATALOG)[number]) => {
    setSelectedCourses((prev) =>
      prev.some((x) => x.slug === c.slug)
        ? prev.filter((x) => x.slug !== c.slug)
        : [...prev, { slug: c.slug, title: c.title, provider: c.provider, isCustom: false }]
    );
  };

  const addCustomCourse = () => {
    const title = customCourse.trim();
    if (!title) return;
    setSelectedCourses((prev) => [
      ...prev,
      { title, provider: customProvider.trim() || 'Self-reported', isCustom: true },
    ]);
    setCustomCourse('');
    setCustomProvider('');
  };

  const handleFinish = async () => {
    setSaving(true);
    setError(null);
    try {
      try {
        localStorage.setItem('logicgalaxy_learning_goals_v1', JSON.stringify(learningGoals));
      } catch {
        // ignore
      }
      await saveOnboardingSelections({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        displayName,
        skills: selectedSkills,
        courses: selectedCourses,
      });
      await refreshDashboard();
      navigate('/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save onboarding selections.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              Step {step} of 2 · Profile Setup
            </span>
            <h1 className="mt-1 text-2xl font-bold text-white">
              {step === 1
                ? 'What skills do you already have?'
                : 'What courses or certifications have you completed?'}
            </h1>
          </div>
          <div className="w-full sm:w-56">
            <label className="block text-[11px] font-medium text-slate-400">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Self-reported notice */}
        <div className="mt-4 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-100">
          Selected skills and certifications are <strong>self-reported</strong> — complete
          scenario assessments and interactive labs to build verified evidence.
        </div>

        {/* Learning Goals */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-400">Learning goals:</span>
          {[
            'Improve communication clarity',
            'Build quantitative & logic strength',
            'Strengthen teamwork & leadership',
            'Master Python & SQL',
            'Prepare for technical interviews',
          ].map((goal) => {
            const on = learningGoals.includes(goal);
            return (
              <button
                key={goal}
                type="button"
                onClick={() =>
                  setLearningGoals((prev) =>
                    on ? prev.filter((g) => g !== goal) : [...prev, goal]
                  )
                }
                className={`rounded-full border px-3 py-1 transition ${
                  on
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-700 bg-space-950 text-slate-400 hover:text-white'
                }`}
              >
                {goal}
              </button>
            );
          })}
        </div>

        {step === 1 ? (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder={`Search ${SKILLS_CATALOG.length} skills across ${SKILL_CATEGORIES.length} categories...`}
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  placeholder="Add custom skill..."
                  className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
            </div>

            {/* Category filter chips */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'Ready', label: `Assessment Ready (${SKILLS_CATALOG.filter((s) => s.isSupported).length})` },
                { id: 'All', label: 'All' },
                ...SKILL_CATEGORIES.map((cat) => ({ id: cat, label: cat })),
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    activeCategory === cat.id
                      ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400'
                      : 'border border-slate-800 bg-space-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Selected skills chips with remove & custom review request */}
            <div className="space-y-2">
              <div className="text-xs text-slate-300">
                Selected: <strong className="text-cyan-300">{selectedSkills.length}</strong> skill(s)
              </div>
              {reviewNotice && (
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200">
                  {reviewNotice}
                </div>
              )}
              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedSkills.map((sk) => {
                    const catalogItem = SKILLS_CATALOG.find((c) => c.slug === sk.slug);
                    const supported = Boolean(catalogItem?.isSupported);
                    const alreadyRequested = requestedReviews.has(sk.slug);
                    return (
                      <span
                        key={sk.slug}
                        className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-100"
                      >
                        <span>{sk.name}</span>
                        {!supported && (
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] text-amber-300">
                            Guided Learning Available
                          </span>
                        )}
                        {sk.isCustom && !alreadyRequested && (
                          <button
                            type="button"
                            onClick={() => void handleRequestReview(sk.slug, sk.name, 'Custom')}
                            className="inline-flex items-center gap-0.5 rounded bg-violet-500/30 px-1.5 py-0.5 text-[10px] text-violet-100 hover:bg-violet-500/45"
                          >
                            <Send className="h-2.5 w-2.5" /> Request review
                          </button>
                        )}
                        {alreadyRequested && (
                          <span className="text-[10px] text-emerald-300">Review requested</span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedSkills((prev) => prev.filter((x) => x.slug !== sk.slug))
                          }
                          aria-label={`Remove ${sk.name}`}
                          className="ml-0.5 text-slate-300 hover:text-white"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Skill grid */}
            <div className="grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSkills.map((sk) => {
                const active = selectedSkills.some((s) => s.slug === sk.slug);
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => toggleSkill(sk.slug, sk.name)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-space-950/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{sk.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {sk.category} ·{' '}
                        {sk.isSupported ? (
                          <span className="text-emerald-300">5Q + 50Q Assessment Ready</span>
                        ) : (
                          <span className="text-amber-300/90">Guided Learning Available</span>
                        )}
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-cyan-300" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-400">
                You can add or remove tracked skills anytime in Settings or Dashboard.
              </span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-2.5 text-sm font-bold text-white shadow hover:brightness-110"
              >
                Next: Courses &amp; Certifications
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2.5 text-xs text-violet-200">
              All course and certification entries below are stored as{' '}
              <strong>Self-Reported</strong>. LogicGalaxy does not invent or verify external certificates.
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={courseQuery}
                  onChange={(e) => setCourseQuery(e.target.value)}
                  placeholder={`Search ${COURSES_CATALOG.length} courses & certs...`}
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={customCourse}
                onChange={(e) => setCustomCourse(e.target.value)}
                placeholder="Custom course/certification title..."
                className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-sm text-white placeholder-slate-500 md:col-span-4"
              />
              <div className="flex gap-2 md:col-span-3">
                <input
                  type="text"
                  value={customProvider}
                  onChange={(e) => setCustomProvider(e.target.value)}
                  placeholder="Provider"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-sm text-white placeholder-slate-500"
                />
                <button
                  type="button"
                  onClick={addCustomCourse}
                  className="shrink-0 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200"
                >
                  Add
                </button>
              </div>
            </div>

            {selectedCourses.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedCourses.map((c, idx) => (
                  <span
                    key={`${c.title}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-xs text-violet-100"
                  >
                    <span>{c.title}</span>
                    <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Self-Reported
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCourses((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="ml-1 text-slate-300 hover:text-white"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredCourses.map((c) => {
                const active = selectedCourses.some((x) => x.slug === c.slug);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCourse(c)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? 'border-violet-400 bg-violet-500/15 text-white'
                        : 'border-slate-800 bg-space-950/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">{c.title}</div>
                      <div className="text-[10px] text-slate-400">
                        {c.provider} · {c.category}
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-violet-300" />}
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:text-white"
              >
                Back to Skills
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-2.5 text-sm font-bold text-white shadow hover:brightness-110 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                <span>{saving ? 'Saving Profile...' : 'Continue to LogicGalaxy'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
