import type { Difficulty, SkillLevel } from './adaptiveEngine.js';

export type StudyActivityType = 'diagnostic' | 'practice' | 'mission' | 'lab' | 'review';

export interface StudySessionRecord {
  id: string;
  skillSlug: string;
  activityType: StudyActivityType;
  startedAt: string;
  endedAt: string | null;
  activeSeconds: number;
}

export interface MetricAnswerInput {
  questionId: string;
  skillSlug: string;
  conceptSlug: string;
  difficulty: Difficulty;
  isCorrect: boolean;
  hintsUsed: number;
  createdAt: string;
}

export interface MetricSessionInput {
  id: string;
  skillSlug: string;
  mode: string;
  status: string;
  score: number | null;
  estimatedLevel: SkillLevel;
  startedAt: string;
  completedAt: string | null;
}

export interface MetricAttemptInput {
  skillSlug: string;
  passed: boolean;
  createdAt: string;
}

export interface WeeklyDayActivity {
  dateKey: string;
  label: string;
  shortLabel: string;
  completed: boolean;
  activityCount: number;
  isToday: boolean;
}

export interface StreakSummary {
  currentStreak: number;
  bestStreak: number;
  todayCompleted: boolean;
  todayActivityCount: number;
  totalActiveDays: number;
  weeklyCalendar: WeeklyDayActivity[];
  nextMilestoneDays: number;
  encouragement: string;
  activeDateKeys: string[];
}

export interface SkillMetricsSummary {
  skillSlug: string;
  estimatedLevel: SkillLevel;
  estimatedProficiencyPct: number | null; // null = More Evidence Needed (< 3 answers)
  accuracyPct: number | null; // null = 0 scored answers
  totalAnswered: number;
  totalCorrect: number;
  diagnosticCompleted: boolean;
  diagnosticAnsweredCount: number;
  practiceUniqueAnswered: number;
  practiceBankTotal: number;
  practiceRemaining: number;
  mistakeCount: number;
  recommendedPracticeDifficulty: Difficulty;
  todayStudySeconds: number;
  weekStudySeconds: number;
  totalStudySeconds: number;
  lastWorkedAt: string | null;
  proficiencyBreakdown: {
    weightedAccuracyComponent: number;
    conceptCoverageComponent: number;
    evidenceConfidenceComponent: number;
    recentTrendComponent: number;
  } | null;
}

export interface ContinueLearningTarget {
  skillSlug: string;
  skillName: string;
  resumeMode: 'initial' | 'practice' | 'mistakes';
  currentQuestionNumber: number;
  totalQuestions: number;
  lastWorkedLabel: string;
  difficultyLabel: string;
  mistakeCount: number;
  route: string;
}

export interface SkillGraphSeries {
  accuracyByDay: Array<{ dateKey: string; label: string; accuracy: number; answered: number }>;
  studyByDay: Array<{ dateKey: string; label: string; minutes: number; hours: number }>;
  byDifficulty: Array<{ difficulty: string; key: Difficulty; accuracy: number; correct: number; total: number }>;
  byConcept: Array<{ conceptSlug: string; label: string; accuracy: number; correct: number; total: number; status: 'Strong' | 'Developing' | 'Needs practice' }>;
}

const DIFF_WEIGHT: Record<Difficulty, number> = { easy: 1.0, medium: 1.5, hard: 2.0 };
const MILESTONES = [3, 7, 14, 30, 60, 100];

export function formatLocalDateKey(isoOrDate: string | Date, timeZone?: string): string {
  const dt = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(dt.getTime())) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(dt);
    const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    return dt.toISOString().slice(0, 10);
  }
}

function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return utc.toISOString().slice(0, 10);
}

function weekdayLabel(dateKey: string): { label: string; shortLabel: string } {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const label = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(dt);
  const shortLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(dt);
  return { label, shortLabel };
}

export function formatStudyDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s === 0) return '0m';
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hrs > 0) return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  if (mins > 0) return `${mins}m`;
  return `${s}s`;
}

export function formatRelativeWorkedDate(iso: string | null, now = new Date(), timeZone?: string): string {
  if (!iso) return 'Not started yet';
  const todayKey = formatLocalDateKey(now, timeZone);
  const targetKey = formatLocalDateKey(iso, timeZone);
  if (!targetKey) return 'Recently';
  if (targetKey === todayKey) return 'today';
  if (targetKey === addDaysToDateKey(todayKey, -1)) return 'yesterday';
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const [sy, sm, sd] = targetKey.split('-').map(Number);
  const diffDays = Math.round(
    (Date.UTC(ty, tm - 1, td) - Date.UTC(sy, sm - 1, sd)) / 86400_000
  );
  if (diffDays > 1 && diffDays < 30) return `${diffDays} days ago`;
  return targetKey;
}

/**
 * Qualifying activities ONLY:
 * - submitted assessment/practice answers
 * - completed assessment sessions
 * - submitted coding/lab mission attempts
 * Simply opening the website never counts toward the streak.
 * Multiple activities on the same calendar day count once.
 */
export function computeLearningStreak(params: {
  answers: MetricAnswerInput[];
  sessions: MetricSessionInput[];
  attempts: MetricAttemptInput[];
  timeZone?: string;
  now?: Date;
}): StreakSummary {
  const now = params.now ?? new Date();
  const tz = params.timeZone;
  const countsByDay = new Map<string, number>();

  const bump = (iso: string | null | undefined) => {
    if (!iso) return;
    const key = formatLocalDateKey(iso, tz);
    if (!key) return;
    countsByDay.set(key, (countsByDay.get(key) ?? 0) + 1);
  };

  for (const a of params.answers) bump(a.createdAt);
  for (const s of params.sessions) {
    if (s.status === 'completed') bump(s.completedAt ?? s.startedAt);
  }
  for (const m of params.attempts) bump(m.createdAt);

  const activeDateKeys = Array.from(countsByDay.keys()).sort();
  const todayKey = formatLocalDateKey(now, tz);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const todayActivityCount = countsByDay.get(todayKey) ?? 0;
  const todayCompleted = todayActivityCount > 0;

  // Current streak: counts back from today if active today, else from yesterday
  let currentStreak = 0;
  let cursor = todayCompleted ? todayKey : countsByDay.has(yesterdayKey) ? yesterdayKey : '';
  while (cursor && countsByDay.has(cursor)) {
    currentStreak++;
    cursor = addDaysToDateKey(cursor, -1);
  }

  // Best streak across all active date keys
  let bestStreak = 0;
  let run = 0;
  let prevKey = '';
  for (const key of activeDateKeys) {
    if (prevKey && addDaysToDateKey(prevKey, 1) === key) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prevKey = key;
  }

  // Weekly calendar Mon..Sun containing today
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const utcDay = new Date(Date.UTC(ty, tm - 1, td)).getUTCDay(); // 0=Sun..6=Sat
  const offsetFromMonday = utcDay === 0 ? -6 : 1 - utcDay;
  const mondayKey = addDaysToDateKey(todayKey, offsetFromMonday);
  const weeklyCalendar: WeeklyDayActivity[] = [];
  for (let i = 0; i < 7; i++) {
    const dk = addDaysToDateKey(mondayKey, i);
    const { label, shortLabel } = weekdayLabel(dk);
    const cnt = countsByDay.get(dk) ?? 0;
    weeklyCalendar.push({
      dateKey: dk,
      label,
      shortLabel,
      completed: cnt > 0,
      activityCount: cnt,
      isToday: dk === todayKey,
    });
  }

  const nextMilestoneDays = MILESTONES.find((m) => m > currentStreak) ?? currentStreak + 30;

  let encouragement: string;
  if (todayCompleted && currentStreak >= 7) {
    encouragement = `Steady momentum — ${currentStreak} active learning days in a row.`;
  } else if (todayCompleted) {
    encouragement = 'Nice work today! Every completed scenario strengthens your skill evidence.';
  } else if (currentStreak > 0) {
    encouragement = 'Welcome back! Complete one scenario or mission today to extend your streak.';
  } else if (activeDateKeys.length > 0) {
    encouragement = 'Ready for a fresh start? One quick scenario lights up today\'s streak — breaks are always okay.';
  } else {
    encouragement = 'Start your first 5-question level test or practice scenario to begin your streak.';
  }

  return {
    currentStreak,
    bestStreak,
    todayCompleted,
    todayActivityCount,
    totalActiveDays: activeDateKeys.length,
    weeklyCalendar,
    nextMilestoneDays,
    encouragement,
    activeDateKeys,
  };
}

/**
 * Computes transparent, distinct metrics for one skill:
 * - accuracyPct = correct / total * 100
 * - practice completion = unique answered practice questions / practiceBankTotal
 * - estimatedProficiencyPct = 55% difficulty-weighted accuracy + 20% concept coverage
 *   + 15% evidence confidence (capped by answered/25) + 10% recent trend (last 10).
 *   Returns null when fewer than 3 scored answers exist ("More Evidence Needed").
 */
export function computeSkillMetrics(params: {
  skillSlug: string;
  answers: MetricAnswerInput[];
  sessions: MetricSessionInput[];
  attempts: MetricAttemptInput[];
  studySessions: StudySessionRecord[];
  practiceBankTotal: number;
  diagnosticQuestionIds: Set<string>;
  timeZone?: string;
  now?: Date;
}): SkillMetricsSummary {
  const now = params.now ?? new Date();
  const tz = params.timeZone;
  const skillAnswers = params.answers
    .filter((a) => a.skillSlug === params.skillSlug)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const skillSessions = params.sessions.filter((s) => s.skillSlug === params.skillSlug);
  const skillAttempts = params.attempts.filter((m) => m.skillSlug === params.skillSlug);
  const skillStudy = params.studySessions.filter((st) => st.skillSlug === params.skillSlug);

  const totalAnswered = skillAnswers.length;
  const totalCorrect = skillAnswers.filter((a) => a.isCorrect).length;
  const accuracyPct = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null;

  const diagnosticAnsweredIds = new Set<string>();
  const practiceAnsweredIds = new Set<string>();
  const latestByQuestion = new Map<string, boolean>();
  for (const a of skillAnswers) {
    latestByQuestion.set(a.questionId, a.isCorrect);
    if (params.diagnosticQuestionIds.has(a.questionId)) {
      diagnosticAnsweredIds.add(a.questionId);
    } else {
      practiceAnsweredIds.add(a.questionId);
    }
  }

  let mistakeCount = 0;
  for (const isRight of latestByQuestion.values()) {
    if (!isRight) mistakeCount++;
  }

  const diagnosticCompleted =
    skillSessions.some((s) => s.mode === 'initial' && s.status === 'completed') ||
    diagnosticAnsweredIds.size >= 5;

  // Active study time aggregation
  const todayKey = formatLocalDateKey(now, tz);
  const weekCutoff = now.getTime() - 7 * 86400_000;
  let todayStudySeconds = 0;
  let weekStudySeconds = 0;
  let totalStudySeconds = 0;
  for (const st of skillStudy) {
    const secs = Math.max(0, Math.min(14400, st.activeSeconds));
    totalStudySeconds += secs;
    if (new Date(st.startedAt).getTime() >= weekCutoff) weekStudySeconds += secs;
    if (formatLocalDateKey(st.startedAt, tz) === todayKey) todayStudySeconds += secs;
  }

  // Last worked timestamp across answers, sessions, attempts, study
  const allTimestamps = [
    ...skillAnswers.map((a) => a.createdAt),
    ...skillSessions.map((s) => s.completedAt ?? s.startedAt),
    ...skillAttempts.map((m) => m.createdAt),
    ...skillStudy.map((st) => st.endedAt ?? st.startedAt),
  ].filter(Boolean);
  allTimestamps.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  const lastWorkedAt = allTimestamps[0] ?? null;

  // Transparent Estimated Proficiency %
  let estimatedProficiencyPct: number | null = null;
  let proficiencyBreakdown: SkillMetricsSummary['proficiencyBreakdown'] = null;
  let estimatedLevel: SkillLevel = 'More Evidence Needed';
  let recommendedPracticeDifficulty: Difficulty = 'easy';

  if (totalAnswered >= 3) {
    let earnedW = 0;
    let totalW = 0;
    const byConcept = new Map<string, { c: number; t: number }>();

    for (const a of skillAnswers) {
      const w = DIFF_WEIGHT[a.difficulty] ?? 1;
      totalW += w;
      if (a.isCorrect) earnedW += w * Math.max(0.55, 1 - a.hintsUsed * 0.15);
      const cur = byConcept.get(a.conceptSlug) ?? { c: 0, t: 0 };
      cur.t += 1;
      if (a.isCorrect) cur.c += 1;
      byConcept.set(a.conceptSlug, cur);
    }

    const weightedAccRatio = totalW > 0 ? earnedW / totalW : 0;
    const demonstratedConcepts = Array.from(byConcept.values()).filter(
      (x) => x.t > 0 && x.c / x.t >= 0.7
    ).length;
    const conceptDenom = Math.max(4, byConcept.size);
    const conceptCoverageRatio = Math.min(1, demonstratedConcepts / conceptDenom);
    const evidenceConfidenceRatio = Math.min(1, totalAnswered / 25);
    const recentSlice = skillAnswers.slice(-10);
    const recentTrendRatio =
      recentSlice.length > 0
        ? recentSlice.filter((a) => a.isCorrect).length / recentSlice.length
        : 0;

    const weightedAccuracyComponent = Math.round(weightedAccRatio * 55);
    const conceptCoverageComponent = Math.round(conceptCoverageRatio * 20);
    const evidenceConfidenceComponent = Math.round(evidenceConfidenceRatio * 15);
    const recentTrendComponent = Math.round(recentTrendRatio * 10);

    estimatedProficiencyPct = Math.min(
      100,
      weightedAccuracyComponent +
        conceptCoverageComponent +
        evidenceConfidenceComponent +
        recentTrendComponent
    );
    proficiencyBreakdown = {
      weightedAccuracyComponent,
      conceptCoverageComponent,
      evidenceConfidenceComponent,
      recentTrendComponent,
    };

    const weightedScorePct = Math.round(weightedAccRatio * 100);
    const hasHardOrMedCorrect = skillAnswers.some((a) => a.difficulty !== 'easy' && a.isCorrect);
    if (weightedScorePct >= 80 && hasHardOrMedCorrect) {
      estimatedLevel = 'Advanced';
      recommendedPracticeDifficulty = 'hard';
    } else if (weightedScorePct >= 52) {
      estimatedLevel = 'Intermediate';
      recommendedPracticeDifficulty = 'medium';
    } else {
      estimatedLevel = 'Beginner';
      recommendedPracticeDifficulty = 'easy';
    }
  }

  return {
    skillSlug: params.skillSlug,
    estimatedLevel,
    estimatedProficiencyPct,
    accuracyPct,
    totalAnswered,
    totalCorrect,
    diagnosticCompleted,
    diagnosticAnsweredCount: diagnosticAnsweredIds.size,
    practiceUniqueAnswered: practiceAnsweredIds.size,
    practiceBankTotal: params.practiceBankTotal,
    practiceRemaining: Math.max(0, params.practiceBankTotal - practiceAnsweredIds.size),
    mistakeCount,
    recommendedPracticeDifficulty,
    todayStudySeconds,
    weekStudySeconds,
    totalStudySeconds,
    lastWorkedAt,
    proficiencyBreakdown,
  };
}

export function buildContinueLearningTarget(params: {
  skillSummaries: Array<{ name: string; isSupported: boolean; metrics: SkillMetricsSummary }>;
  timeZone?: string;
  now?: Date;
}): ContinueLearningTarget | null {
  const supported = params.skillSummaries.filter((s) => s.isSupported);
  if (supported.length === 0) return null;

  // Prefer the most recently worked skill that still has remaining practice
  const worked = supported
    .filter((s) => s.metrics.lastWorkedAt !== null)
    .sort(
      (a, b) =>
        new Date(b.metrics.lastWorkedAt!).getTime() - new Date(a.metrics.lastWorkedAt!).getTime()
    );

  const chosen = worked.find((s) => s.metrics.practiceRemaining > 0) ?? worked[0] ?? supported[0];
  const m = chosen.metrics;

  const resumeMode: 'initial' | 'practice' = m.diagnosticCompleted ? 'practice' : 'initial';
  const totalQuestions = resumeMode === 'initial' ? 5 : m.practiceBankTotal || 50;
  const doneCount = resumeMode === 'initial' ? m.diagnosticAnsweredCount : m.practiceUniqueAnswered;
  const currentQuestionNumber = Math.min(totalQuestions, doneCount + (doneCount < totalQuestions ? 1 : 0));
  const diffLabel =
    m.recommendedPracticeDifficulty === 'hard'
      ? 'Advanced'
      : m.recommendedPracticeDifficulty === 'medium'
      ? 'Intermediate'
      : 'Beginner';

  return {
    skillSlug: m.skillSlug,
    skillName: chosen.name,
    resumeMode,
    currentQuestionNumber,
    totalQuestions,
    lastWorkedLabel: formatRelativeWorkedDate(m.lastWorkedAt, params.now, params.timeZone),
    difficultyLabel: diffLabel,
    mistakeCount: m.mistakeCount,
    route: `/assessment/${m.skillSlug}?mode=${resumeMode}`,
  };
}

export function buildSkillDetailGraphs(params: {
  skillSlug: string;
  answers: MetricAnswerInput[];
  studySessions: StudySessionRecord[];
  range: '7d' | '30d' | 'all';
  timeZone?: string;
  now?: Date;
}): SkillGraphSeries {
  const now = params.now ?? new Date();
  const tz = params.timeZone;
  const cutoff =
    params.range === '7d'
      ? now.getTime() - 7 * 86400_000
      : params.range === '30d'
      ? now.getTime() - 30 * 86400_000
      : 0;

  const filteredAnswers = params.answers
    .filter((a) => a.skillSlug === params.skillSlug)
    .filter((a) => new Date(a.createdAt).getTime() >= cutoff);
  const filteredStudy = params.studySessions
    .filter((s) => s.skillSlug === params.skillSlug)
    .filter((s) => new Date(s.startedAt).getTime() >= cutoff);

  const accMap = new Map<string, { correct: number; total: number }>();
  const diffMap: Record<Difficulty, { correct: number; total: number }> = {
    easy: { correct: 0, total: 0 },
    medium: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };
  const conceptMap = new Map<string, { correct: number; total: number }>();

  for (const a of filteredAnswers) {
    const dk = formatLocalDateKey(a.createdAt, tz);
    if (dk) {
      const cur = accMap.get(dk) ?? { correct: 0, total: 0 };
      cur.total++;
      if (a.isCorrect) cur.correct++;
      accMap.set(dk, cur);
    }
    diffMap[a.difficulty].total++;
    if (a.isCorrect) diffMap[a.difficulty].correct++;

    const cc = conceptMap.get(a.conceptSlug) ?? { correct: 0, total: 0 };
    cc.total++;
    if (a.isCorrect) cc.correct++;
    conceptMap.set(a.conceptSlug, cc);
  }

  const studyMap = new Map<string, number>();
  for (const s of filteredStudy) {
    const dk = formatLocalDateKey(s.startedAt, tz);
    if (dk) {
      studyMap.set(dk, (studyMap.get(dk) ?? 0) + Math.max(0, s.activeSeconds));
    }
  }

  const prettyDay = (dk: string) => {
    const [y, m, d] = dk.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  };

  const accuracyByDay = Array.from(accMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, v]) => ({
      dateKey,
      label: prettyDay(dateKey),
      accuracy: Math.round((v.correct / v.total) * 100),
      answered: v.total,
    }));

  const studyByDay = Array.from(studyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, secs]) => ({
      dateKey,
      label: prettyDay(dateKey),
      minutes: Math.round(secs / 60),
      hours: Number((secs / 3600).toFixed(2)),
    }));

  const diffLabels: Array<{ key: Difficulty; difficulty: string }> = [
    { key: 'easy', difficulty: 'Beginner' },
    { key: 'medium', difficulty: 'Intermediate' },
    { key: 'hard', difficulty: 'Advanced' },
  ];
  const byDifficulty = diffLabels.map(({ key, difficulty }) => {
    const d = diffMap[key];
    return {
      key,
      difficulty,
      correct: d.correct,
      total: d.total,
      accuracy: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
    };
  });

  const byConcept = Array.from(conceptMap.entries())
    .map(([conceptSlug, v]) => {
      const accuracy = Math.round((v.correct / v.total) * 100);
      const status: 'Strong' | 'Developing' | 'Needs practice' =
        accuracy >= 75 ? 'Strong' : accuracy >= 50 ? 'Developing' : 'Needs practice';
      return {
        conceptSlug,
        label: conceptSlug.replace(/-/g, ' '),
        correct: v.correct,
        total: v.total,
        accuracy,
        status,
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy);

  return { accuracyByDay, studyByDay, byDifficulty, byConcept };
}
