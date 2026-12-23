import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowRight,
  BarChart3,
  Bot,
  Clock,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';
import { useTutor } from '../contexts/TutorContext';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { getSkillCoverage } from '../data/skillCoverage';
import { QUESTIONS_DATA } from '../data/questionsData';
import { archiveTrackedSkill, restoreTrackedSkill } from '../services/dataService';
import {
  computeSkillMetrics,
  formatRelativeWorkedDate,
  formatStudyDuration,
} from '@shared/learningMetrics';
import { AddSkillModal } from '../components/AddSkillModal';
import { AnimatedProgressRing } from '../components/ui/MicroAnimations';

export function MySkillsPage() {
  const { user, isSandboxMode, dashboard, refreshDashboard } = useAuth();
  const { reducedMotion } = usePreferences();
  const tutor = useTutor();
  const [addOpen, setAddOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const activeSkills = dashboard?.userSkills ?? [];
  const archivedSkills = dashboard?.archivedSkills ?? [];
  const answers = dashboard?.assessmentAnswers ?? [];
  const sessions = dashboard?.assessmentSessions ?? [];
  const attempts = dashboard?.missionAttempts ?? [];
  const studySessions = dashboard?.studySessions ?? [];

  const cards = useMemo(() => {
    return activeSkills.map((us) => {
      const cat = SKILLS_CATALOG.find((c) => c.slug === us.skillSlug);
      const coverage = getSkillCoverage(us.skillSlug);
      const diagIds = new Set(
        QUESTIONS_DATA.filter((q) => q.skillSlug === us.skillSlug && q.isInitial).map((q) => q.id)
      );
      const practiceBankTotal = coverage?.availableQuestionCount
        ? Math.max(0, coverage.availableQuestionCount - diagIds.size)
        : 0;
      const metrics = computeSkillMetrics({
        skillSlug: us.skillSlug,
        answers,
        sessions,
        attempts,
        studySessions,
        practiceBankTotal,
        diagnosticQuestionIds: diagIds,
      });
      return { us, cat, coverage, metrics };
    });
  }, [activeSkills, answers, sessions, attempts, studySessions]);

  const handleArchive = async (slug: string, name: string) => {
    setBusySlug(slug);
    setNotice(null);
    try {
      await archiveTrackedSkill({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        skillSlug: slug,
      });
      await refreshDashboard();
      setNotice(`Archived "${name}". All historical evidence and scores are preserved.`);
    } finally {
      setBusySlug(null);
    }
  };

  const handleRestore = async (slug: string, name: string) => {
    setBusySlug(slug);
    setNotice(null);
    try {
      await restoreTrackedSkill({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        skillSlug: slug,
      });
      await refreshDashboard();
      setNotice(`Restored "${name}" with all previous evidence intact.`);
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            Personal Skill Registration
          </span>
          <h1 className="text-3xl font-extrabold text-white">My Skills</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage only the skills you actively track. Newly added skills start with their own 5-question diagnostic without affecting your existing progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="glow-cyan inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {notice && (
        <div role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-100">
          {notice}
        </div>
      )}

      {cards.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center">
          <h2 className="text-lg font-bold text-white">No skills registered yet</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Click Add Skill to choose from 100+ technical, communication, aptitude, reasoning, and leadership skills.
          </p>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" /> Add Your First Skill
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ us, cat, coverage, metrics }) => {
            const isSupported = Boolean(coverage?.assessmentAvailable);
            const continueRoute = metrics.diagnosticCompleted
              ? `/assessment/${us.skillSlug}?mode=practice`
              : `/assessment/${us.skillSlug}?mode=initial`;

            return (
              <div
                key={us.skillSlug}
                className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {cat?.category ?? (us.isCustom ? 'Custom Skill' : 'General')}
                      </span>
                      <h2 className="text-lg font-extrabold text-white">{us.skillName}</h2>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-slate-700 bg-space-950 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                          {metrics.estimatedLevel}
                        </span>
                        {!isSupported && (
                          <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                            Guided Learning · 0/50 Bank
                          </span>
                        )}
                      </div>
                    </div>

                    <AnimatedProgressRing
                      value={metrics.estimatedProficiencyPct}
                      size={52}
                      strokeWidth={5}
                      label={
                        metrics.estimatedProficiencyPct !== null
                          ? `${metrics.estimatedProficiencyPct}%`
                          : '—'
                      }
                      reducedMotion={reducedMotion}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-space-950/70 p-2.5">
                      <div className="text-[10px] text-slate-400">Accuracy</div>
                      <div className="font-bold text-white">
                        {metrics.accuracyPct !== null ? `${metrics.accuracyPct}%` : 'More Evidence Needed'}
                      </div>
                    </div>
                    <div className="rounded-xl bg-space-950/70 p-2.5">
                      <div className="text-[10px] text-slate-400">Questions Completed</div>
                      <div className="font-bold text-white">
                        {metrics.totalAnswered}
                        {isSupported ? ` (${metrics.practiceUniqueAnswered}/${metrics.practiceBankTotal} prac)` : ''}
                      </div>
                    </div>
                    <div className="rounded-xl bg-space-950/70 p-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Clock className="h-3 w-3" /> Active Time
                      </div>
                      <div className="font-bold text-white">
                        {formatStudyDuration(metrics.totalStudySeconds)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-space-950/70 p-2.5">
                      <div className="text-[10px] text-slate-400">Last Practiced</div>
                      <div className="font-bold text-white">
                        {formatRelativeWorkedDate(metrics.lastWorkedAt)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <div className="flex flex-wrap gap-2">
                    {isSupported ? (
                      <Link
                        to={
                          metrics.practiceBankTotal > 0 &&
                          metrics.practiceUniqueAnswered >= metrics.practiceBankTotal
                            ? `/assessment/${us.skillSlug}?mode=practice&review=1`
                            : continueRoute
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <span>
                          {metrics.totalAnswered === 0 && !metrics.diagnosticCompleted
                            ? 'Start Initial Assessment'
                            : !metrics.diagnosticCompleted
                            ? 'Continue Assessment'
                            : metrics.practiceBankTotal > 0 &&
                              metrics.practiceUniqueAnswered >= metrics.practiceBankTotal
                            ? 'Review Answers'
                            : metrics.practiceUniqueAnswered === 0
                            ? 'Start 50 Practice Questions'
                            : 'Continue Practice'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <Link
                        to={`/assessment/${us.skillSlug}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400"
                      >
                        <span>0/50 Bank Details</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        tutor.setActiveContext({
                          skillSlug: us.skillSlug,
                          skillName: us.skillName,
                          question: null,
                          mode: 'general',
                          isAnswered: false,
                        });
                        tutor.openTutor(`Teach me ${us.skillName} with practical examples`);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
                    >
                      <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
                    </button>
                    {isSupported && metrics.totalAnswered > 0 && (
                      <Link
                        to={`/assessment/${us.skillSlug}?mode=${metrics.diagnosticCompleted ? 'practice' : 'initial'}&review=1`}
                        className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
                      >
                        Review Answers
                      </Link>
                    )}
                    <Link
                      to={`/skills/${us.skillSlug}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400"
                    >
                      <BarChart3 className="h-3.5 w-3.5" /> View Progress
                    </Link>
                  </div>
                  <button
                    type="button"
                    disabled={busySlug === us.skillSlug}
                    onClick={() => void handleArchive(us.skillSlug, us.skillName)}
                    title="Archive skill (preserves historical evidence)"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-800 px-2 py-1.5 text-[11px] text-slate-400 hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-50"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Archived Skills (Restorable with Historical Evidence Intact) */}
      {archivedSkills.length > 0 && (
        <div className="glass-panel rounded-2xl p-5">
          <button
            type="button"
            onClick={() => setShowArchived((s) => !s)}
            className="flex w-full items-center justify-between text-left"
          >
            <div>
              <h2 className="text-sm font-bold text-white">
                Archived Skills ({archivedSkills.length})
              </h2>
              <p className="text-xs text-slate-400">
                Hidden from your dashboard while keeping all historical answers and scores safe.
              </p>
            </div>
            <span className="text-xs font-semibold text-cyan-300">
              {showArchived ? 'Hide' : 'Show'}
            </span>
          </button>

          {showArchived && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {archivedSkills.map((sk) => (
                <div
                  key={sk.skillSlug}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-space-950/70 p-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-200">{sk.skillName}</div>
                    <div className="text-[10px] text-slate-400">
                      Level: {sk.estimatedLevel} · Evidence preserved
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busySlug === sk.skillSlug}
                    onClick={() => void handleRestore(sk.skillSlug, sk.skillName)}
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3" /> Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <AddSkillModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        userId={user?.id ?? 'local-sandbox-user'}
        isSandbox={isSandboxMode}
        activeSkills={activeSkills}
        archivedSkills={archivedSkills}
        onSaved={async ({ addedCount, restoredCount }) => {
          await refreshDashboard();
          const parts: string[] = [];
          if (addedCount > 0) parts.push(`${addedCount} new skill(s) added`);
          if (restoredCount > 0) parts.push(`${restoredCount} archived skill(s) restored`);
          if (parts.length > 0) setNotice(`${parts.join(' and ')}. Existing progress untouched.`);
        }}
      />
    </div>
  );
}
