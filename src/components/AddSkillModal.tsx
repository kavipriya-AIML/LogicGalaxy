import { useMemo, useState } from 'react';
import { Check, Plus, RotateCcw, Search, X } from 'lucide-react';
import { SKILLS_CATALOG, SKILL_CATEGORIES, normalizeAndResolveSkill } from '../data/skillsCatalog';
import { getSkillCoverage } from '../data/skillCoverage';
import { addTrackedSkills, requestSkillContentReview } from '../services/dataService';
import type { SkillCategory, UserSkill } from '../types';

interface AddSkillModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
  isSandbox: boolean;
  activeSkills: UserSkill[];
  archivedSkills: UserSkill[];
  onSaved: (summary: { addedCount: number; restoredCount: number }) => Promise<void> | void;
}

export function AddSkillModal({
  open,
  onClose,
  userId,
  isSandbox,
  activeSkills,
  archivedSkills,
  onSaved,
}: AddSkillModalProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Ready' | SkillCategory>('All');
  const [pending, setPending] = useState<Array<{ slug: string; name: string; isCustom: boolean }>>([]);
  const [customInput, setCustomInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customNotice, setCustomNotice] = useState<string | null>(null);

  const activeSet = useMemo(() => new Set(activeSkills.map((s) => s.skillSlug)), [activeSkills]);
  const archivedSet = useMemo(() => new Set(archivedSkills.map((s) => s.skillSlug)), [archivedSkills]);
  const pendingSet = useMemo(() => new Set(pending.map((s) => s.slug)), [pending]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILLS_CATALOG.filter((skill) => {
      const cov = getSkillCoverage(skill.slug);
      if (selectedCategory === 'Ready' && !cov?.assessmentAvailable) return false;
      if (selectedCategory !== 'All' && selectedCategory !== 'Ready' && skill.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        skill.name.toLowerCase().includes(q) ||
        skill.category.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const aReady = Number(Boolean(getSkillCoverage(a.slug)?.assessmentAvailable));
      const bReady = Number(Boolean(getSkillCoverage(b.slug)?.assessmentAvailable));
      return bReady - aReady || a.name.localeCompare(b.name);
    });
  }, [query, selectedCategory]);

  if (!open) return null;

  const toggleCandidate = (slug: string, name: string, isCustom = false) => {
    if (activeSet.has(slug)) return; // Already registered — prevent duplicate
    setPending((prev) =>
      prev.some((p) => p.slug === slug)
        ? prev.filter((p) => p.slug !== slug)
        : [...prev, { slug, name, isCustom }]
    );
  };

  const handleAddCustom = () => {
    const resolved = normalizeAndResolveSkill(customInput);
    if (!resolved) return;
    if (activeSet.has(resolved.slug) || pendingSet.has(resolved.slug)) {
      setCustomNotice(`"${resolved.name}" is already registered or selected.`);
      return;
    }
    setPending((prev) => [
      ...prev,
      { slug: resolved.slug, name: resolved.name, isCustom: resolved.isCustom },
    ]);
    setCustomInput('');
    if (resolved.matchedExisting) {
      setCustomNotice(
        resolved.isSupported
          ? `Matched existing validated skill "${resolved.name}" (5Q + 50Q bank ready to start immediately).`
          : `Matched existing catalog skill "${resolved.name}" (0/50 scored bank — optional AI Tutor available).`
      );
    } else {
      setCustomNotice(
        `"${resolved.name}" added as a custom skill. Scored assessment questions are not published yet; optional AI Tutor guidance is available.`
      );
    }
  };

  const handleSave = async () => {
    if (pending.length === 0) {
      onClose();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const result = await addTrackedSkills({
        userId,
        isSandbox,
        skills: pending,
      });
      // Automatically submit content review requests for custom skills
      for (const s of pending) {
        if (s.isCustom) {
          await requestSkillContentReview({
            isSandbox,
            userId,
            skillSlug: s.slug,
            skillName: s.name,
            category: 'Custom',
          }).catch(() => undefined);
        }
      }
      setPending([]);
      setCustomNotice(null);
      await onSaved(result);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save selected skills.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-skill-modal-title"
    >
      <div className="glass-panel flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-cyan-500/35 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-6 py-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              Personal Skill Management
            </span>
            <h2 id="add-skill-modal-title" className="text-xl font-extrabold text-white">
              Add Skills to My Skills
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Newly added skills start with their own 5-question diagnostic. Existing skill progress is never reset.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Skill modal"
            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Custom Entry */}
        <div className="space-y-3 border-b border-slate-800 px-6 py-4">
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 100+ skills across all categories..."
                className="w-full rounded-xl border border-slate-700 bg-space-950 py-2 pl-9 pr-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustom();
                  }
                }}
                placeholder="Custom skill request..."
                className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustom}
                className="inline-flex items-center gap-1 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-xs font-bold text-violet-200 hover:bg-violet-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          {customNotice && (
            <div className="rounded-lg bg-violet-500/10 px-3 py-1.5 text-[11px] text-violet-200">
              {customNotice}
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-100">
              {error}
            </div>
          )}

          {/* Category Filter Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('Ready')}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                selectedCategory === 'Ready'
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-700 bg-space-950 text-slate-400 hover:text-white'
              }`}
            >
              Ready (5Q+50Q)
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                selectedCategory === 'All'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-space-950 text-slate-400 hover:text-white'
              }`}
            >
              All ({SKILLS_CATALOG.length})
            </button>
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  selectedCategory === cat
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-700 bg-space-950 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Skill List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {filtered.map((skill) => {
              const isActive = activeSet.has(skill.slug);
              const isArchived = archivedSet.has(skill.slug);
              const isSelected = pendingSet.has(skill.slug);
              const cov = getSkillCoverage(skill.slug);

              return (
                <button
                  key={skill.slug}
                  type="button"
                  disabled={isActive}
                  onClick={() => toggleCandidate(skill.slug, skill.name, false)}
                  className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                    isActive
                      ? 'cursor-default border-emerald-500/30 bg-emerald-500/5 opacity-80'
                      : isSelected
                      ? 'border-cyan-400 bg-cyan-500/15'
                      : 'border-slate-800 bg-space-950/70 hover:border-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-white">{skill.name}</span>
                      {cov?.assessmentAvailable ? (
                        <span className="rounded-full bg-cyan-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-cyan-200">
                          5Q + {cov.practiceCount}Q Ready
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[9px] text-amber-200/90">
                          Guided Learning · 0/50 Bank
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{skill.category}</div>
                  </div>
                  <div className="shrink-0 pt-0.5">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <Check className="h-3 w-3" /> Registered
                      </span>
                    ) : isArchived ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                        <RotateCcw className="h-3 w-3" /> {isSelected ? 'Will Restore' : 'Restore'}
                      </span>
                    ) : isSelected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/25 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                        <Check className="h-3 w-3" /> Selected
                      </span>
                    ) : (
                      <span className="rounded-full border border-slate-700 px-2 py-0.5 text-[10px] text-slate-400">
                        + Select
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              No catalog skill matched "{query}". Add it above as a custom skill request.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-space-950/70 px-6 py-4">
          <div className="text-xs text-slate-300">
            {pending.length === 0
              ? 'Select one or more skills to add.'
              : `${pending.length} skill(s) selected: ${pending.map((p) => p.name).slice(0, 3).join(', ')}${pending.length > 3 ? '…' : ''}`}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || pending.length === 0}
              onClick={() => void handleSave()}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : `Save Selected (${pending.length})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
