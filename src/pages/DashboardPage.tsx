import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bot,
  Bug,
  Check,
  Clock,
  FlaskConical,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';
import { useTutor } from '../contexts/TutorContext';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { getSkillCoverage } from '../data/skillCoverage';
import { QUESTIONS_DATA } from '../data/questionsData';
import { getDailyChallengeMission } from '../services/platformService';
import {
  clearFocusHistory,
  getContentReviewRequests,
  recordSessionInterruption,
  requestSkillContentReview,
  updateSkillConfidence,
  updateTrackedSkills,
} from '../services/dataService';
import {
  buildContinueLearningTarget,
  computeLearningStreak,
  computeSkillMetrics,
  formatLocalDateKey,
  formatStudyDuration,
} from '@shared/learningMetrics';
import {
  computeEvidenceBasedSkillScore,
  type EvidenceBasedSkillScore,
} from '@shared/evidenceEngine';
import { buildRecallQueue } from '@shared/recallEngine';
import {
  EMPTY_INNOVATIVE_RECORDS,
  loadInnovativeRecords,
  type InnovativeRecordsBundle,
} from '../services/learningPlatformService';
import { EvidenceDetailsModal } from '../components/EvidenceDetailsModal';
import { ProgressGraph } from '../components/ProgressGraph';
import { SkillCard, type SkillCardStatus } from '../components/SkillCard';
import { AchievementsStrip } from '../components/AchievementsStrip';
import { SkillEvidenceMap } from '../components/SkillEvidenceMap';
import { SkillConfidenceMap } from '../components/SkillConfidenceMap';
import { SkillEvidencePassport } from '../components/SkillEvidencePassport';
import { GrowthReplay } from '../components/GrowthReplay';
import { AddSkillModal } from '../components/AddSkillModal';
import { AssessmentSessionHistory } from '../components/AssessmentSessionHistory';
import { AnimatedFlame, AnimatedProgressRing } from '../components/ui/MicroAnimations';
import type { FocusEventType, SkillItem } from '../types';

interface PausedAssessmentNotice {
  skillSlug: string;
  skillName: string;
  mode: string;
  sessionId: string;
  completedCount: number;
  totalTarget: number;
  eventType: FocusEventType;
  reasonLabel: string;
  message: string;
  savedOk: boolean;
  pausedAt: string;
}

export function DashboardPage() {
  const { user, isSandboxMode, dashboard, dashboardError, refreshDashboard } = useAuth();
  const { reducedMotion } = usePreferences();
  const tutor = useTutor();
  const location = useLocation();
  const [manageOpen, setManageOpen] = useState(false);
  const [addSkillOpen, setAddSkillOpen] = useState(false);
  const [skillQuery, setSkillQuery] = useState('');
  const [savingTracked, setSavingTracked] = useState(false);
  const [retryingSave, setRetryingSave] = useState(false);
  const [pausedNotice, setPausedNotice] = useState<PausedAssessmentNotice | null>(() => {
    const fromState = (location.state as { pausedAssessment?: PausedAssessmentNotice } | null)
      ?.pausedAssessment;
    if (fromState) return fromState;
    try {
      const raw = sessionStorage.getItem('lg_paused_assessment');
      if (raw) {
        sessionStorage.removeItem('lg_paused_assessment');
        return JSON.parse(raw) as PausedAssessmentNotice;
      }
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    const fromState = (location.state as { pausedAssessment?: PausedAssessmentNotice } | null)
      ?.pausedAssessment;
    if (fromState) {
      setPausedNotice(fromState);
      try {
        sessionStorage.removeItem('lg_paused_assessment');
      } catch {
        // ignore
      }
    }
  }, [location.state]);
  const [requestedReviews, setRequestedReviews] = useState<Set<string>>(
    () => new Set(getContentReviewRequests().map((r) => r.skillSlug))
  );
  const [innovRecords, setInnovRecords] = useState<InnovativeRecordsBundle>(EMPTY_INNOVATIVE_RECORDS);
  const [activeEvidenceModal, setActiveEvidenceModal] = useState<EvidenceBasedSkillScore | null>(null);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(user?.id ?? 'local-sandbox-user', isSandboxMode).then((b) => {
      if (active) setInnovRecords(b);
    });
    return () => {
      active = false;
    };
  }, [user?.id, isSandboxMode]);

  const userSkills = dashboard?.userSkills ?? [];
  const archivedSkills = dashboard?.archivedSkills ?? [];
  const sessions = dashboard?.assessmentSessions ?? [];
  const answers = dashboard?.assessmentAnswers ?? [];
  const attempts = dashboard?.missionAttempts ?? [];
  const studySessions = dashboard?.studySessions ?? [];
  const focusEvents = dashboard?.focusEvents ?? [];
  const interruptedSession = useMemo(
    () =>
      sessions
        .filter((s) => s.status === 'interrupted')
        .sort((a, b) => new Date(b.interruptedAt ?? b.startedAt).getTime() - new Date(a.interruptedAt ?? a.startedAt).getTime())[0] ?? null,
    [sessions]
  );

  const dailyChallenge = useMemo(() => getDailyChallengeMission(), []);

  const streak = useMemo(
    () =>
      computeLearningStreak({
        answers,
        sessions,
        attempts,
      }),
    [answers, sessions, attempts]
  );

  const recallSummary = useMemo(
    () =>
      buildRecallQueue({
        schedules: innovRecords.recallSchedules,
        answers,
        studioProgress: innovRecords.studioProgress,
        recallAttempts: innovRecords.recallAttempts,
      }),
    [innovRecords, answers]
  );

  const todayKey = useMemo(() => formatLocalDateKey(new Date()), []);
  const todaySummary = useMemo(() => {
    const todayAnswers = answers.filter((a) => formatLocalDateKey(a.createdAt) === todayKey);
    const todayCorrect = todayAnswers.filter((a) => a.isCorrect).length;
    const todayAccuracy =
      todayAnswers.length > 0 ? Math.round((todayCorrect / todayAnswers.length) * 100) : null;
    const todaySeconds = studySessions
      .filter((s) => formatLocalDateKey(s.startedAt) === todayKey)
      .reduce((sum, s) => sum + Math.max(0, s.activeSeconds), 0);
    const weekCutoff = Date.now() - 7 * 86400_000;
    const weekSeconds = studySessions
      .filter((s) => new Date(s.startedAt).getTime() >= weekCutoff)
      .reduce((sum, s) => sum + Math.max(0, s.activeSeconds), 0);

    return {
      todayAnswered: todayAnswers.length,
      todayCorrect,
      todayAccuracy,
      todaySeconds,
      weekSeconds,
    };
  }, [answers, studySessions, todayKey]);

  // Selected skills strictly from the student's profile
  const selectedSkillItems = useMemo<SkillItem[]>(() => {
    return userSkills.map((us) => {
      const cat = SKILLS_CATALOG.find((c) => c.slug === us.skillSlug);
      if (cat) return cat;
      return {
        id: us.id,
        slug: us.skillSlug,
        name: us.skillName,
        category: 'Professional Skills',
        description: `Custom self-reported skill ("${us.skillName}"). Assessment content coming soon.`,
        isFeatured: false,
        isSupported: false,
        accentColor: '#94a3b8',
      };
    });
  }, [userSkills]);

  const skillCardsData = useMemo(() => {
    return selectedSkillItems.map((skill) => {
      const coverage = getSkillCoverage(skill.slug);
      const diagnosticIds = new Set(
        QUESTIONS_DATA.filter((q) => q.skillSlug === skill.slug && q.isInitial).map((q) => q.id)
      );
      const totalQ = coverage?.availableQuestionCount ?? 0;
      const practiceBankTotal = Math.max(0, totalQ - diagnosticIds.size);

      const metrics = computeSkillMetrics({
        skillSlug: skill.slug,
        answers,
        sessions,
        attempts,
        studySessions,
        practiceBankTotal,
        diagnosticQuestionIds: diagnosticIds,
      });

      return { skill, coverage, metrics };
    });
  }, [selectedSkillItems, answers, sessions, attempts, studySessions]);

  const continueTarget = useMemo(
    () =>
      buildContinueLearningTarget({
        skillSummaries: skillCardsData.map((d) => ({
          name: d.skill.name,
          isSupported: d.skill.isSupported,
          metrics: d.metrics,
        })),
      }),
    [skillCardsData]
  );

  const personalBest = useMemo(() => {
    const completed = sessions.filter((s) => s.status === 'completed' && s.score !== null);
    if (completed.length === 0) return null;
    return completed.reduce((best, s) => ((s.score ?? 0) > (best.score ?? 0) ? s : best));
  }, [sessions]);

  const filteredCatalogToManage = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return SKILLS_CATALOG.filter((s) => {
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
    }).slice(0, 24);
  }, [skillQuery]);

  const handleToggleSkill = async (slug: string, name: string) => {
    setSavingTracked(true);
    try {
      const current = userSkills.map((u) => ({
        slug: u.skillSlug,
        name: u.skillName,
        isCustom: u.isCustom,
      }));
      const exists = current.some((u) => u.slug === slug);
      const next = exists
        ? current.filter((u) => u.slug !== slug)
        : [...current, { slug, name, isCustom: false }];
      await updateTrackedSkills({
        userId: user?.id ?? 'local-sandbox-user',
        isSandbox: isSandboxMode,
        skills: next,
      });
      await refreshDashboard();
    } finally {
      setSavingTracked(false);
    }
  };

  const handleRequestReview = async (skill: SkillItem) => {
    await requestSkillContentReview({
      isSandbox: isSandboxMode,
      userId: user?.id ?? 'local-sandbox-user',
      skillSlug: skill.slug,
      skillName: skill.name,
      category: skill.category,
    });
    setRequestedReviews((prev) => new Set(prev).add(skill.slug));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* TOP: Welcome header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            Personal Learning Dashboard
          </span>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Welcome back, {dashboard?.profile.displayName ?? 'Explorer'}
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Track real scenario evidence, active study time, and daily momentum.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => tutor.openTutor()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-bold text-violet-200 hover:bg-violet-500/25"
          >
            <Bot className="h-4 w-4" /> AI Tutor
          </button>
          <button
            type="button"
            onClick={() => setAddSkillOpen(true)}
            className="glow-cyan inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white shadow-lg hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> Add Skill
          </button>
          <Link
            to="/my-skills"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            My Skills ({userSkills.length})
          </Link>
        </div>
      </div>

      {/* Paused Assessment Banner (from Escape/fullscreen exit or camera event — user stays signed in) */}
      {(pausedNotice || interruptedSession) && (
        <div
          role="status"
          className="space-y-3 rounded-2xl border border-amber-500/45 bg-amber-500/10 p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                {pausedNotice
                  ? pausedNotice.eventType === 'fullscreen_exited'
                    ? 'Assessment Paused · Fullscreen Exited'
                    : pausedNotice.eventType.startsWith('camera_') || pausedNotice.eventType === 'presence_unconfirmed'
                    ? 'Assessment Paused · Camera Notice'
                    : 'Assessment Paused'
                  : 'Continue Assessment · Paused'}
              </div>
              <div className="text-sm font-semibold text-white">
                {pausedNotice ? (
                  pausedNotice.message
                ) : (
                  <>
                    <strong className="capitalize">
                      {interruptedSession!.skillSlug.replace(/-/g, ' ')}
                    </strong>{' '}
                    ({interruptedSession!.mode === 'initial' ? '5Q Level Test' : '50Q Practice'})
                    {interruptedSession!.lastInterruptionReason
                      ? ` — ${interruptedSession!.lastInterruptionReason}`
                      : ' — Progress saved.'}
                  </>
                )}
              </div>
              <div className="text-xs text-slate-300">
                You remain signed in.{' '}
                {pausedNotice
                  ? `${pausedNotice.completedCount} of ${pausedNotice.totalTarget} questions completed in ${pausedNotice.skillName}.`
                  : 'Resume whenever you are ready or choose any other registered skill.'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to={`/assessment/${pausedNotice?.skillSlug ?? interruptedSession!.skillSlug}?mode=${pausedNotice?.mode ?? interruptedSession!.mode}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-space-950 hover:bg-amber-300"
            >
              <Play className="h-3.5 w-3.5" /> Continue Assessment
            </Link>
            <button
              type="button"
              onClick={() => {
                document.getElementById('my-skills-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
            >
              Choose Another Skill
            </button>
            {pausedNotice && !pausedNotice.savedOk && pausedNotice.sessionId && (
              <button
                type="button"
                disabled={retryingSave}
                onClick={async () => {
                  setRetryingSave(true);
                  const ok = await recordSessionInterruption({
                    isSandbox: isSandboxMode,
                    userId: user?.id ?? 'local-sandbox-user',
                    sessionId: pausedNotice.sessionId,
                    skillSlug: pausedNotice.skillSlug,
                    eventType: pausedNotice.eventType,
                    reasonLabel: pausedNotice.reasonLabel,
                    completedQuestions: pausedNotice.completedCount,
                  });
                  setRetryingSave(false);
                  if (ok) {
                    setPausedNotice({
                      ...pausedNotice,
                      savedOk: true,
                      message: 'Assessment paused. Your progress has now been saved.',
                    });
                    await refreshDashboard();
                  }
                }}
                className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/25 disabled:opacity-50"
              >
                {retryingSave ? 'Retrying...' : 'Retry Save'}
              </button>
            )}
            {pausedNotice && (
              <button
                type="button"
                onClick={() => setPausedNotice(null)}
                className="rounded-xl border border-slate-700 bg-space-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      )}

      {dashboardError && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-100">
          {dashboardError}
        </div>
      )}

      {/* Optional Manage Skills Drawer */}
      {manageOpen && (
        <div className="glass-panel space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Add or Remove Tracked Skills</h2>
              <p className="text-xs text-slate-400">
                Removing a tracked skill hides it from your dashboard while preserving past evidence.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="Search skills..."
                className="w-full rounded-xl border border-slate-700 bg-space-950 py-2 pl-9 pr-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredCatalogToManage.map((s) => {
              const selected = userSkills.some((u) => u.skillSlug === s.slug);
              return (
                <button
                  key={s.slug}
                  type="button"
                  disabled={savingTracked}
                  onClick={() => void handleToggleSkill(s.slug, s.name)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    selected
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                      : 'border-slate-800 bg-space-950/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="truncate font-medium">{s.name}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-300" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-COLUMN HERO ROW: LEFT Continue Learning | CENTER Streak | RIGHT Today's Summary */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT: Continue Learning */}
        <section className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                Continue Learning
              </span>
              {continueTarget && (
                <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-violet-200">
                  {continueTarget.difficultyLabel}
                </span>
              )}
            </div>

            {continueTarget ? (
              <>
                <div>
                  <h2 className="text-xl font-extrabold text-white">{continueTarget.skillName}</h2>
                  <p className="mt-1 text-xs text-slate-300">
                    {continueTarget.resumeMode === 'initial'
                      ? `Level Test · Question ${continueTarget.currentQuestionNumber} of ${continueTarget.totalQuestions}`
                      : `Practice · Question ${continueTarget.currentQuestionNumber} of ${continueTarget.totalQuestions}`}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Last worked {continueTarget.lastWorkedLabel}
                  </p>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-space-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          ((continueTarget.currentQuestionNumber - 1) /
                            Math.max(1, continueTarget.totalQuestions)) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </>
            ) : (
              <p className="text-xs leading-relaxed text-slate-300">
                Add a supported skill (like Logical Reasoning, Quantitative Aptitude, Communication, Python, or SQL) to start your 5-question level test.
              </p>
            )}
          </div>

          <div className="mt-5 space-y-2">
            {continueTarget ? (
              <>
                <Link
                  to={continueTarget.route}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
                >
                  <span>Continue {continueTarget.skillName}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={`/assessment/${continueTarget.skillSlug}?mode=practice&fresh=1`}
                    className="rounded-xl border border-slate-700 bg-space-900 py-2 text-center text-[11px] font-semibold text-slate-200 hover:border-cyan-400"
                  >
                    Start New Practice
                  </Link>
                  {continueTarget.mistakeCount > 0 ? (
                    <Link
                      to={`/answer-history?skill=${continueTarget.skillSlug}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 py-2 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                    >
                      <RotateCcw className="h-3 w-3" /> Answer History
                    </Link>
                  ) : (
                    <Link
                      to={`/skills/${continueTarget.skillSlug}`}
                      className="rounded-xl border border-slate-700 bg-space-900 py-2 text-center text-[11px] font-semibold text-slate-200 hover:border-violet-400"
                    >
                      View Skill Graphs
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setManageOpen(true)}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-2.5 text-xs font-bold text-white"
              >
                Choose Skills to Start
              </button>
            )}
          </div>
        </section>

        {/* CENTER: Prominent Animated Student Streak Card */}
        <section className="glass-panel flex flex-col items-center justify-between rounded-3xl border border-amber-500/25 p-6 text-center lg:col-span-4">
          <div className="space-y-3">
            <AnimatedFlame active={streak.todayCompleted} size="lg" reducedMotion={reducedMotion} />
            <div>
              <div className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                {streak.currentStreak} DAY STREAK
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{streak.encouragement}</p>
            </div>
          </div>

          {/* Mon–Sun Weekly Calendar */}
          <div className="my-4 grid w-full grid-cols-7 gap-1.5" aria-label="Weekly activity calendar">
            {streak.weeklyCalendar.map((day) => (
              <div
                key={day.dateKey}
                title={`${day.label}: ${day.completed ? `${day.activityCount} qualifying activity` : 'No activity yet'}`}
                className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[10px] ${
                  day.completed
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
                    : day.isToday
                    ? 'border-amber-400/60 bg-amber-500/10 text-amber-200'
                    : 'border-slate-800 bg-space-950/70 text-slate-500'
                }`}
              >
                <span className="font-semibold">{day.shortLabel.slice(0, 3)}</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold">
                  {day.completed ? '✓' : '·'}
                </span>
              </div>
            ))}
          </div>

          <div className="grid w-full grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-[11px]">
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Best Streak</div>
              <div className="font-bold text-white">{streak.bestStreak}d</div>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Active Days</div>
              <div className="font-bold text-white">{streak.totalActiveDays}</div>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Next Badge</div>
              <div className="font-bold text-amber-300">{streak.nextMilestoneDays}d</div>
            </div>
          </div>
        </section>

        {/* RIGHT: Today's Learning Summary */}
        <section className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-violet-300">
                Today&apos;s Summary
              </span>
              <span className="text-[10px] text-slate-400">Est. active time</span>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-space-950/70 p-4">
              <AnimatedProgressRing
                value={todaySummary.todayAccuracy}
                size={68}
                strokeWidth={6}
                color="#34d399"
                label={todaySummary.todayAccuracy === null ? '—' : `${todaySummary.todayAccuracy}%`}
                sublabel="Acc."
                reducedMotion={reducedMotion}
              />
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-1.5 text-white font-bold">
                  <Target className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{todaySummary.todayAnswered} answered today</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Today: {formatStudyDuration(todaySummary.todaySeconds)}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  This week: {formatStudyDuration(todaySummary.weekSeconds)}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Link
              to={dailyChallenge ? `/missions/${dailyChallenge.id}` : '/battle'}
              className="flex items-center justify-between rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-100 hover:bg-cyan-500/20"
            >
              <span className="flex items-center gap-2 font-semibold">
                <Sparkles className="h-4 w-4 text-cyan-300" />
                Daily Challenge
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <Link
                to="/bug-detective"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 py-2 font-semibold text-slate-200 hover:border-amber-400"
              >
                <Bug className="h-3.5 w-3.5 text-amber-300" /> Mistake Lab
              </Link>
              <Link
                to="/what-if"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 py-2 font-semibold text-slate-200 hover:border-violet-400"
              >
                <FlaskConical className="h-3.5 w-3.5 text-violet-300" /> What If Lab
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Live 3D Bilingual AI Tutor Section (strictly uses saved learning evidence — zero invented data) */}
      <section className="glass-panel space-y-4 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-base font-extrabold text-white">
              <Bot className="h-4 w-4 text-cyan-300" />
              <span>Need Help? Ask LogicGalaxy AI Tutor</span>
              <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                English · தமிழ் · Tanglish
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {tutor.learnerContext.weakConcepts && tutor.learnerContext.weakConcepts.length > 0
                ? `Saved areas to revisit: ${tutor.learnerContext.weakConcepts.slice(0, 3).join(', ')}.`
                : 'Complete a level test to unlock personalized weak-concept coaching — no fake areas are invented.'}
            </p>
          </div>
          <Link
            to={
              tutor.progress[0]
                ? `/live-tutor/${tutor.progress[0].skillSlug}`
                : continueTarget
                ? `/live-tutor/${continueTarget.skillSlug}`
                : '/live-tutor'
            }
            className="glow-cyan inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-bold text-white shadow hover:brightness-110"
          >
            <Play className="h-3.5 w-3.5" /> Start Live Tutor
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-space-950/70 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Continue Last Lesson</div>
            <div className="mt-1 truncate font-semibold text-white">
              {tutor.progress[0]?.lessonTitle ?? 'Not started yet'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-space-950/70 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Sessions Completed</div>
            <div className="mt-1 font-semibold text-emerald-300">
              {tutor.progress.filter((p) => p.completed).length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-space-950/70 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Recommended Topic</div>
            <div className="mt-1 truncate font-semibold text-cyan-200">
              {tutor.learnerContext.weakConcepts?.[0] ??
                continueTarget?.skillName ??
                'Start any diagnostic'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-space-950/70 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Language Preference</div>
            <div className="mt-1 font-semibold uppercase text-violet-200">
              {tutor.preferences.languageMode === 'ta'
                ? 'தமிழ்'
                : tutor.preferences.languageMode === 'tanglish'
                ? 'Tamil + English'
                : tutor.preferences.languageMode === 'en'
                ? 'English'
                : 'Auto Detect'}
            </div>
          </div>
        </div>

        {tutor.progress.length > 0 && (
          <div className="text-[11px] text-slate-300">
            Recently studied:{' '}
            {Array.from(new Set(tutor.progress.slice(0, 4).map((p) => p.skillSlug.replace(/-/g, ' ')))).join(', ')}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => tutor.openTutor('Explain my weak concepts')}
            className="rounded-lg border border-slate-700 bg-space-950/80 px-2.5 py-1.5 font-semibold text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            Explain my weak concepts
          </button>
          <button
            type="button"
            onClick={() =>
              tutor.openTutor(
                continueTarget
                  ? `Help me continue practicing ${continueTarget.skillName}`
                  : 'Help me continue practice'
              )
            }
            className="rounded-lg border border-slate-700 bg-space-950/80 px-2.5 py-1.5 font-semibold text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            Help me continue practice
          </button>
          <button
            type="button"
            onClick={() => tutor.openTutor('Explain my last mistake')}
            className="rounded-lg border border-slate-700 bg-space-950/80 px-2.5 py-1.5 font-semibold text-slate-200 hover:border-amber-400 hover:text-white"
          >
            Explain my last mistake
          </button>
          <button
            type="button"
            onClick={() =>
              tutor.openTutor(
                `Teach ${continueTarget?.skillName ?? userSkills[0]?.skillName ?? 'Logical Reasoning'} in Tamil`
              )
            }
            className="rounded-lg border border-violet-500/40 bg-violet-500/15 px-2.5 py-1.5 font-semibold text-violet-100 hover:bg-violet-500/25"
          >
            Teach a skill in Tamil
          </button>
          <button
            type="button"
            onClick={() =>
              tutor.openTutor(
                `Teach ${continueTarget?.skillName ?? userSkills[0]?.skillName ?? 'Logical Reasoning'} in English`
              )
            }
            className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 font-semibold text-cyan-100 hover:bg-cyan-500/25"
          >
            Teach a skill in English
          </button>
        </div>
      </section>

      {/* Central Journey Bar + Today's Learning & Recall Hub */}
      <section className="glass-panel space-y-4 rounded-3xl border border-cyan-500/25 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-1 text-cyan-200">Learn</span>
            <span className="text-slate-500">→</span>
            <span className="rounded-full bg-violet-500/15 px-2.5 py-1 text-violet-200">Practice</span>
            <span className="text-slate-500">→</span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-emerald-200">Apply</span>
            <span className="text-slate-500">→</span>
            <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-200">Recall</span>
            <span className="text-slate-500">→</span>
            <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-rose-200">Demonstrate</span>
          </div>
          <Link to="/portfolio" className="text-xs font-semibold text-cyan-300 hover:underline">
            Open Evidence Portfolio →
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-space-950/75 p-4 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Today&apos;s Recall Challenge
            </div>
            <div className="mt-1 text-lg font-extrabold text-white">
              {recallSummary.totalDueCount} concept{recallSummary.totalDueCount === 1 ? '' : 's'} due
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {recallSummary.totalDueCount > 0
                ? 'Short 1–3 min spaced review. Postpone anytime without penalty.'
                : `${recallSummary.upcoming.length} upcoming review${recallSummary.upcoming.length === 1 ? '' : 's'} scheduled.`}
            </p>
            <Link to="/recall" className="mt-2.5 inline-flex items-center gap-1 font-bold text-cyan-300 hover:underline">
              Open Recall Challenge <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-space-950/75 p-4 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Recommended Next Activity
            </div>
            <div className="mt-1 text-sm font-extrabold text-white">
              {recallSummary.totalDueCount > 0
                ? `Review ${recallSummary.dueToday[0]?.conceptSlug ?? 'studied concept'}`
                : continueTarget
                ? `Continue ${continueTarget.skillName}`
                : 'Explore Learning Studio'}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {recallSummary.totalDueCount > 0
                ? 'Selected because a previously studied concept has reached its spaced-review date.'
                : continueTarget
                ? `Selected from your latest real activity (${continueTarget.currentQuestionNumber}/${continueTarget.totalQuestions}).`
                : 'Start with an interactive visual concept lesson.'}
            </p>
            <Link
              to={
                recallSummary.totalDueCount > 0
                  ? '/recall'
                  : continueTarget
                  ? continueTarget.route
                  : '/learning-studio'
              }
              className="mt-2.5 inline-flex items-center gap-1 font-bold text-emerald-300 hover:underline"
            >
              Start Now <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-space-950/75 p-4 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
              Innovation Studio Shortcuts
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
              <Link to="/learning-studio" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Learning Studio</Link>
              <Link to="/concept-map" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Concept Map</Link>
              <Link to="/transfer" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Transfer</Link>
              <Link to="/cross-skill-missions" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Cross-Skill</Link>
              <Link to="/simulations" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Simulations</Link>
              <Link to="/progress-replay" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Replay</Link>
              <Link to="/challenge-generator" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Generator</Link>
              <Link to="/portfolio" className="rounded-lg border border-slate-800 bg-space-900 px-2 py-1 text-slate-200 hover:border-cyan-400">Portfolio</Link>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED SKILL CARDS GRID */}
      <section id="my-skills-section" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-white">My Skills</h2>
            <p className="text-xs text-slate-400">
              Click any skill card to view accuracy graphs, study hours, difficulty breakdown, and weak concepts.
            </p>
          </div>
          {personalBest && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-100">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>
                Personal Best: <strong>{personalBest.score}%</strong> ({personalBest.skillSlug.replace(/-/g, ' ')})
              </span>
            </div>
          )}
        </div>

        {skillCardsData.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center">
            <Award className="mx-auto mb-2 h-8 w-8 text-cyan-400" />
            <h3 className="text-base font-bold text-white">No skills tracked yet</h3>
            <p className="mt-1 text-xs text-slate-400">
              Choose the skills you want to build and assess to personalize your dashboard.
            </p>
            <button
              type="button"
              onClick={() => setManageOpen(true)}
              className="mt-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2 text-xs font-bold text-white"
            >
              Add Skills
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skillCardsData.map(({ skill, coverage, metrics }) => {
              const skillSessions = sessions.filter((s) => s.skillSlug === skill.slug);
              const hasPaused = skillSessions.some((s) => s.status === 'interrupted');
              const sessionStatus: SkillCardStatus =
                metrics.practiceUniqueAnswered >= metrics.practiceBankTotal &&
                metrics.practiceBankTotal > 0
                  ? 'completed'
                  : hasPaused
                  ? 'paused'
                  : metrics.totalAnswered > 0 || metrics.diagnosticCompleted
                  ? 'in_progress'
                  : 'not_started';

              return (
                <SkillCard
                  key={skill.slug}
                  skill={skill}
                  estimatedLevel={metrics.estimatedLevel}
                  estimatedProficiencyPct={metrics.estimatedProficiencyPct}
                  accuracyPct={metrics.accuracyPct}
                  diagnosticCompleted={metrics.diagnosticCompleted}
                  totalAnswered={metrics.totalAnswered}
                  practiceUniqueAnswered={metrics.practiceUniqueAnswered}
                  practiceBankTotal={metrics.practiceBankTotal}
                  totalStudySeconds={metrics.totalStudySeconds}
                  lastWorkedAt={metrics.lastWorkedAt}
                  sessionStatus={sessionStatus}
                  mistakeCount={metrics.mistakeCount}
                  labRoute={coverage?.labRoute}
                  reducedMotion={reducedMotion}
                  onAskTutor={() => {
                    tutor.setActiveContext({
                      skillSlug: skill.slug,
                      skillName: skill.name,
                      question: null,
                      mode: 'general',
                      isAnswered: false,
                    });
                    tutor.openTutor(`Teach me ${skill.name} with practical examples`);
                  }}
                  onEvidenceDetails={() =>
                    setActiveEvidenceModal(
                      computeEvidenceBasedSkillScore({
                        skillSlug: skill.slug,
                        skillName: skill.name,
                        isSupported: skill.isSupported,
                        answers,
                        missionAttempts: attempts,
                        transferAttempts: innovRecords.transferAttempts,
                        recallAttempts: innovRecords.recallAttempts,
                        crossSkillAttempts: innovRecords.crossSkillAttempts,
                        simulationAttempts: innovRecords.simulationAttempts,
                      })
                    )
                  }
                  reviewRequested={requestedReviews.has(skill.slug)}
                  onRequestReview={() => void handleRequestReview(skill)}
                />
              );
            })}
          </div>
        )}
      </section>

      <EvidenceDetailsModal
        evidence={activeEvidenceModal}
        onClose={() => setActiveEvidenceModal(null)}
      />

      {/* Progress Graph & Real Saved Metrics */}
      <ProgressGraph
        sessions={sessions}
        answers={answers}
        studySessions={studySessions}
        selectedSkills={userSkills}
      />

      {/* Evidence & Confidence Maps */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SkillEvidenceMap
          skillSlug={continueTarget?.skillSlug ?? 'python'}
          answers={answers}
          attempts={attempts}
        />
        <SkillConfidenceMap
          userSkills={userSkills}
          answers={answers}
          onRateConfidence={async (slug, name, rating) => {
            await updateSkillConfidence({
              userId: user?.id ?? 'local-sandbox-user',
              isSandbox: isSandboxMode,
              skillSlug: slug,
              skillName: name,
              rating,
            });
            await refreshDashboard();
          }}
        />
      </div>

      {/* Achievements, Session History & Passport */}
      <AchievementsStrip unlocked={dashboard?.achievements ?? []} />
      <AssessmentSessionHistory
        sessions={sessions}
        focusEvents={focusEvents}
        compact
        onClearHistory={async () => {
          await clearFocusHistory({
            userId: user?.id ?? 'local-sandbox-user',
            isSandbox: isSandboxMode,
          });
          await refreshDashboard();
        }}
      />
      <SkillEvidencePassport
        attempts={attempts}
        userSkills={userSkills}
        userCourses={dashboard?.userCourses ?? []}
      />
      <GrowthReplay attempts={attempts} />

      <AddSkillModal
        open={addSkillOpen}
        onClose={() => setAddSkillOpen(false)}
        userId={user?.id ?? 'local-sandbox-user'}
        isSandbox={isSandboxMode}
        activeSkills={userSkills}
        archivedSkills={archivedSkills}
        onSaved={async () => {
          await refreshDashboard();
        }}
      />
    </div>
  );
}
