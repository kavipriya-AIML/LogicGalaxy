import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';
import { useTutor } from '../contexts/TutorContext';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import {
  clearFocusHistory,
  deleteStudentAccount,
  updateTrackedSkills,
} from '../services/dataService';
import { AssessmentSessionHistory } from '../components/AssessmentSessionHistory';

export function SettingsPage() {
  const { user, isSandboxMode, dashboard, refreshDashboard, signOut } = useAuth();
  const {
    reducedMotion,
    lowGraphics,
    soundEnabled,
    setReducedMotion,
    setLowGraphics,
    setSoundEnabled,
  } = usePreferences();
  const navigate = useNavigate();
  const tutor = useTutor();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [skillSearch, setSkillSearch] = useState('');
  const [customSkill, setCustomSkill] = useState('');
  const [savingSkills, setSavingSkills] = useState(false);
  const [skillSavedMsg, setSkillSavedMsg] = useState<string | null>(null);

  const trackedSlugs = useMemo(
    () => new Set((dashboard?.userSkills ?? []).map((s) => s.skillSlug)),
    [dashboard]
  );

  const filteredSkills = useMemo(() => {
    const q = skillSearch.trim().toLowerCase();
    return SKILLS_CATALOG.filter((s) => {
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
    }).slice(0, 30);
  }, [skillSearch]);

  const handleToggleTrackedSkill = async (slug: string, name: string, isCustom = false) => {
    setSavingSkills(true);
    setSkillSavedMsg(null);
    setError(null);
    try {
      const current = (dashboard?.userSkills ?? []).map((s) => ({
        slug: s.skillSlug,
        name: s.skillName,
        isCustom: s.isCustom,
      }));
      const exists = current.some((s) => s.slug === slug);
      const next = exists
        ? current.filter((s) => s.slug !== slug)
        : [...current, { slug, name, isCustom }];
      await updateTrackedSkills({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        skills: next,
      });
      await refreshDashboard();
      setSkillSavedMsg(
        exists
          ? `Removed "${name}" from your dashboard. Historical evidence is preserved.`
          : `Added "${name}" to your tracked skills.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update tracked skills.');
    } finally {
      setSavingSkills(false);
    }
  };

  const handleAddCustom = async () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    const slug = `custom-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    await handleToggleTrackedSkill(slug, trimmed, true);
    setCustomSkill('');
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteStudentAccount(isSandboxMode);
      await signOut();
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Account deletion failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
          Preferences &amp; Privacy
        </span>
        <h1 className="text-3xl font-extrabold text-white">Account Settings</h1>
      </div>

      {/* Manage Tracked Skills */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <div>
          <h2 className="text-base font-bold text-white">Tracked Skills</h2>
          <p className="mt-1 text-xs text-slate-400">
            Removing a tracked skill hides it from your dashboard and Personal Skill City while
            preserving your historical assessment evidence unless you delete your account.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              placeholder="Search skills to add or remove..."
              className="w-full rounded-xl border border-slate-700 bg-space-950 py-2 pl-9 pr-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              placeholder="Add custom skill..."
              className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={savingSkills}
              onClick={() => void handleAddCustom()}
              className="flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </div>

        {skillSavedMsg && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {skillSavedMsg}
          </div>
        )}

        <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {filteredSkills.map((sk) => {
            const active = trackedSlugs.has(sk.slug);
            return (
              <button
                key={sk.slug}
                type="button"
                disabled={savingSkills}
                onClick={() => void handleToggleTrackedSkill(sk.slug, sk.name, false)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-800 bg-space-950/70 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="font-semibold">{sk.name}</div>
                  <div className="text-[10px] text-slate-400">
                    {sk.category} {sk.isSupported ? '· Assessment Ready' : '· Coming soon'}
                  </div>
                </div>
                {active && <Check className="h-4 w-4 text-cyan-300" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h2 className="text-base font-bold text-white">Experience &amp; Accessibility</h2>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-space-950/70 p-4">
          <div>
            <div className="text-sm font-semibold text-white">Reduced Motion Mode</div>
            <div className="text-xs text-slate-400">
              Pauses orbital motion, camera transitions, and animated pulses.
            </div>
          </div>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
            className="h-5 w-5 accent-cyan-400"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-space-950/70 p-4">
          <div>
            <div className="text-sm font-semibold text-white">Low Graphics Mode</div>
            <div className="text-xs text-slate-400">
              Uses accessible 2D views and reduced WebGL complexity for smoother battery life.
            </div>
          </div>
          <input
            type="checkbox"
            checked={lowGraphics}
            onChange={(e) => setLowGraphics(e.target.checked)}
            className="h-5 w-5 accent-violet-400"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-space-950/70 p-4">
          <div>
            <div className="text-sm font-semibold text-white">Optional Sound Effects</div>
            <div className="text-xs text-slate-400">
              Soft Web Audio chimes for steps and challenge completions (disabled by default).
            </div>
          </div>
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => setSoundEnabled(e.target.checked)}
            className="h-5 w-5 accent-emerald-400"
          />
        </label>
      </div>

      <div className="glass-panel space-y-3 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">Bilingual Live AI Tutor</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Current defaults: Language <strong className="text-cyan-300">{tutor.preferences.languageMode.toUpperCase()}</strong> · Tone{' '}
              <strong className="text-cyan-300">{tutor.preferences.voiceStyle}</strong> · Avatar{' '}
              <strong className="text-cyan-300">{tutor.preferences.avatarMode}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => tutor.openTutor()}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white"
          >
            Open Tutor &amp; Voice Settings
          </button>
        </div>
      </div>

      <div className="glass-panel space-y-3 rounded-2xl p-6">
        <h2 className="text-base font-bold text-white">Account Information</h2>
        <div className="space-y-1 text-xs text-slate-300">
          <div>
            Display Name: <strong className="text-white">{dashboard?.profile.displayName}</strong>
          </div>
          <div>
            Mode:{' '}
            <strong className="text-cyan-300">
              {isSandboxMode
                ? 'Local Sandbox (Browser-only · Not synced)'
                : `Supabase Account (${user?.email ?? 'Verified'})`}
            </strong>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div />
        <Link
          to="/my-skills"
          className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20"
        >
          Open My Skills (Archive / Restore) →
        </Link>
      </div>

      {/* Private Assessment Session History & Retention Controls */}
      <AssessmentSessionHistory
        sessions={dashboard?.assessmentSessions ?? []}
        focusEvents={dashboard?.focusEvents ?? []}
        onClearHistory={async () => {
          await clearFocusHistory({
            userId: user?.id ?? 'local-sandbox-user',
            isSandbox: isSandboxMode,
          });
          await refreshDashboard();
        }}
      />

      <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6">
        <div className="flex items-center gap-2 text-rose-300">
          <AlertTriangle className="h-5 w-5" />
          <h2 className="text-base font-bold">Delete Account &amp; All Learning Data</h2>
        </div>
        <p className="mt-2 text-xs text-slate-300">
          Permanently deletes your profile, saved drafts, assessment history, mission attempts,
          achievements, and shared reports. This cannot be undone.
        </p>

        {error && (
          <div className="mt-3 rounded-lg bg-rose-500/20 px-3 py-2 text-xs text-rose-200">{error}</div>
        )}

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-4 flex items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
          >
            <Trash2 className="h-4 w-4" /> Delete My Account &amp; Data
          </button>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteAccount}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Confirm Permanent Deletion'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
