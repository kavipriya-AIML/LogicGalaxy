import type {
  EvidenceAnswerRecord,
  EvidenceRecallAttempt,
  EvidenceRecallSchedule,
  EvidenceStudioProgress,
} from './evidenceEngine.js';

export const RECALL_INTERVALS: Array<1 | 3 | 7 | 14> = [1, 3, 7, 14];

export interface RecallQueueItem {
  skillSlug: string;
  conceptSlug: string;
  intervalDays: 1 | 3 | 7 | 14;
  nextReviewAt: string;
  postponedUntil: string | null;
  lastPracticedAt: string | null;
  daysSinceLastPractice: number;
  previousAccuracyPct: number | null;
  recallAccuracyPct: number | null;
  status: 'due' | 'upcoming' | 'retained' | 'needs_review' | 'postponed';
}

export interface RecallDashboardSummary {
  dueToday: RecallQueueItem[];
  upcoming: RecallQueueItem[];
  retainedConcepts: RecallQueueItem[];
  needsReviewConcepts: RecallQueueItem[];
  totalDueCount: number;
}

const DAY_MS = 86400_000;

/**
 * Advances or gently resets the spaced-review schedule based on recall correctness.
 * Never auto-penalizes a learner for missing a day.
 */
export function computeNextRecallSchedule(
  prev: EvidenceRecallSchedule | null,
  skillSlug: string,
  conceptSlug: string,
  isCorrect: boolean,
  previousAccuracyPct: number | null,
  recentRecallAttempts: EvidenceRecallAttempt[],
  now = new Date()
): EvidenceRecallSchedule {
  const prevInterval = prev?.intervalDays ?? 1;
  const prevIdx = RECALL_INTERVALS.indexOf(prevInterval);
  let nextInterval: 1 | 3 | 7 | 14 = 1;
  let consecutiveCorrect = prev?.consecutiveCorrect ?? 0;

  if (isCorrect) {
    consecutiveCorrect += 1;
    const nextIdx = Math.min(RECALL_INTERVALS.length - 1, Math.max(0, prevIdx + 1));
    nextInterval = RECALL_INTERVALS[nextIdx];
  } else {
    consecutiveCorrect = 0;
    nextInterval = prevInterval >= 7 ? 3 : 1;
  }

  const conceptRecalls = recentRecallAttempts.filter(
    (r) => r.skillSlug === skillSlug && r.conceptSlug === conceptSlug
  );
  const totalRecalls = conceptRecalls.length + 1;
  const correctRecalls =
    conceptRecalls.filter((r) => r.isCorrect).length + (isCorrect ? 1 : 0);
  const recallAccuracyPct = Math.round((correctRecalls / totalRecalls) * 100);

  const nextReviewAt = new Date(now.getTime() + nextInterval * DAY_MS).toISOString();
  const status: EvidenceRecallSchedule['status'] = !isCorrect
    ? 'needs_review'
    : nextInterval === 14 && consecutiveCorrect >= 3
    ? 'retained'
    : 'upcoming';

  return {
    skillSlug,
    conceptSlug,
    intervalDays: nextInterval,
    nextReviewAt,
    postponedUntil: null,
    lastReviewedAt: now.toISOString(),
    consecutiveCorrect,
    previousAccuracyPct,
    recallAccuracyPct,
    status,
  };
}

/**
 * Postpones a concept recall reminder cleanly without marking it wrong.
 */
export function postponeRecallSchedule(
  prev: EvidenceRecallSchedule,
  days = 1,
  now = new Date()
): EvidenceRecallSchedule {
  const safeDays = Math.max(1, Math.min(14, Math.round(days)));
  const until = new Date(now.getTime() + safeDays * DAY_MS).toISOString();
  return {
    ...prev,
    postponedUntil: until,
    nextReviewAt: until,
    status: 'postponed',
  };
}

/**
 * Combines saved recall schedules with studied concepts from answers/studio progress.
 * Returns up to 3 short due review items for Today's Recall Challenge.
 */
export function buildRecallQueue(params: {
  schedules: EvidenceRecallSchedule[];
  answers: EvidenceAnswerRecord[];
  studioProgress: EvidenceStudioProgress[];
  recallAttempts: EvidenceRecallAttempt[];
  now?: Date;
}): RecallDashboardSummary {
  const now = params.now ?? new Date();
  const nowMs = now.getTime();
  const itemsByKey = new Map<string, RecallQueueItem>();

  const getPrevAccuracy = (skillSlug: string, conceptSlug: string): { pct: number | null; lastAt: string | null } => {
    const ans = params.answers.filter(
      (a) => a.skillSlug === skillSlug && a.conceptSlug === conceptSlug
    );
    const lastStudio = params.studioProgress
      .filter((s) => s.skillSlug === skillSlug && s.conceptSlug === conceptSlug)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];

    const latestAns = [...ans].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
    const lastAt = latestAns?.createdAt ?? lastStudio?.updatedAt ?? null;
    if (ans.length === 0) return { pct: null, lastAt };
    return {
      pct: Math.round((ans.filter((a) => a.isCorrect).length / ans.length) * 100),
      lastAt,
    };
  };

  // Seed from existing schedules first
  for (const s of params.schedules) {
    const key = `${s.skillSlug}::${s.conceptSlug}`;
    const prev = getPrevAccuracy(s.skillSlug, s.conceptSlug);
    const lastPracticedAt = s.lastReviewedAt ?? prev.lastAt;
    const daysSince = lastPracticedAt
      ? Math.max(0, Math.floor((nowMs - new Date(lastPracticedAt).getTime()) / DAY_MS))
      : 0;
    const effectiveDueMs = new Date(s.postponedUntil ?? s.nextReviewAt).getTime();
    const isDueNow = effectiveDueMs <= nowMs;

    let derivedStatus: RecallQueueItem['status'] = s.status;
    if (s.postponedUntil && new Date(s.postponedUntil).getTime() > nowMs) {
      derivedStatus = 'postponed';
    } else if (isDueNow) {
      derivedStatus = s.status === 'needs_review' ? 'needs_review' : 'due';
    }

    itemsByKey.set(key, {
      skillSlug: s.skillSlug,
      conceptSlug: s.conceptSlug,
      intervalDays: s.intervalDays,
      nextReviewAt: s.nextReviewAt,
      postponedUntil: s.postponedUntil,
      lastPracticedAt,
      daysSinceLastPractice: daysSince,
      previousAccuracyPct: s.previousAccuracyPct ?? prev.pct,
      recallAccuracyPct: s.recallAccuracyPct,
      status: derivedStatus,
    });
  }

  // Automatically surface previously studied concepts not yet scheduled (without penalizing)
  const studiedConcepts = new Set<string>();
  for (const a of params.answers) studiedConcepts.add(`${a.skillSlug}::${a.conceptSlug}`);
  for (const st of params.studioProgress) studiedConcepts.add(`${st.skillSlug}::${st.conceptSlug}`);

  for (const key of studiedConcepts) {
    if (itemsByKey.has(key)) continue;
    const [skillSlug, conceptSlug] = key.split('::');
    const prev = getPrevAccuracy(skillSlug, conceptSlug);
    const lastMs = prev.lastAt ? new Date(prev.lastAt).getTime() : nowMs;
    const daysSince = Math.max(0, Math.floor((nowMs - lastMs) / DAY_MS));
    // Default next-day interval (+1d)
    const nextReviewAt = new Date(lastMs + DAY_MS).toISOString();
    const isDueNow = lastMs + DAY_MS <= nowMs;

    itemsByKey.set(key, {
      skillSlug,
      conceptSlug,
      intervalDays: 1,
      nextReviewAt,
      postponedUntil: null,
      lastPracticedAt: prev.lastAt,
      daysSinceLastPractice: daysSince,
      previousAccuracyPct: prev.pct,
      recallAccuracyPct: null,
      status: isDueNow ? 'due' : 'upcoming',
    });
  }

  const all = [...itemsByKey.values()].sort(
    (a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime()
  );

  const dueAll = all.filter((i) => i.status === 'due' || i.status === 'needs_review');
  const upcoming = all.filter((i) => i.status === 'upcoming' || i.status === 'postponed');
  const retainedConcepts = all.filter((i) => i.status === 'retained');
  const needsReviewConcepts = all.filter((i) => i.status === 'needs_review');

  return {
    dueToday: dueAll.slice(0, 3),
    upcoming,
    retainedConcepts,
    needsReviewConcepts,
    totalDueCount: dueAll.length,
  };
}
