import type { Difficulty } from './adaptiveEngine.js';

export type DimensionStatus = 'sufficient' | 'insufficient' | 'not_assessed';
export type EvidenceStrength = 'None' | 'Preliminary' | 'Developing' | 'Strong';
export type ConceptNodeState =
  | 'not_assessed'
  | 'developing'
  | 'practiced'
  | 'strong_evidence'
  | 'needs_review';

export interface EvidenceDimension {
  key:
    | 'conceptUnderstanding'
    | 'practicalApplication'
    | 'scenarioPerformance'
    | 'transferChallenges'
    | 'delayedRecall';
  label: string;
  scorePct: number | null;
  observations: number;
  passedCount: number;
  lastCollectedAt: string | null;
  status: DimensionStatus;
  formulaNote: string;
}

export interface EvidenceAnswerRecord {
  questionId: string;
  skillSlug: string;
  conceptSlug: string;
  difficulty: Difficulty;
  isCorrect: boolean;
  scorePct?: number;
  createdAt: string;
}

export interface EvidenceMissionAttempt {
  missionId: string;
  skillSlug: string;
  conceptSlug: string;
  passed: boolean;
  isWhatIf?: boolean;
  createdAt: string;
}

export interface EvidenceTransferAttempt {
  id: string;
  challengeId: string;
  skillSlug: string;
  conceptSlug: string;
  difficulty: Difficulty;
  submittedAnswer: string;
  scorePct: number;
  passed: boolean;
  createdAt: string;
}

export interface EvidenceRecallAttempt {
  id: string;
  skillSlug: string;
  conceptSlug: string;
  questionId: string;
  submittedAnswer: string;
  isCorrect: boolean;
  intervalDaysAtAttempt: number;
  createdAt: string;
}

export interface EvidenceCrossSkillAttempt {
  id: string;
  missionId: string;
  skillScores: Record<string, number>;
  overallScorePct: number;
  passed: boolean;
  createdAt: string;
}

export interface EvidenceSimulationAttempt {
  id: string;
  simulationId: string;
  skillSlug: string;
  inspectedClues: string[];
  outcomeId: string;
  scorePct: number;
  createdAt: string;
}

export interface EvidenceStudioProgress {
  lessonId: string;
  skillSlug: string;
  conceptSlug: string;
  completedSteps: string[];
  checkPassed: boolean;
  updatedAt: string;
}

export interface EvidenceRecallSchedule {
  skillSlug: string;
  conceptSlug: string;
  intervalDays: 1 | 3 | 7 | 14;
  nextReviewAt: string;
  postponedUntil: string | null;
  lastReviewedAt: string | null;
  consecutiveCorrect: number;
  previousAccuracyPct: number | null;
  recallAccuracyPct: number | null;
  status: 'due' | 'upcoming' | 'retained' | 'needs_review' | 'postponed';
}

export interface EvidenceBasedSkillScore {
  skillSlug: string;
  skillName: string;
  isSelfReportedOnly: boolean;
  evidenceStrength: EvidenceStrength;
  overallCompositePct: number | null;
  totalObservations: number;
  lastAssessedAt: string | null;
  dimensions: EvidenceDimension[];
  transferSummary: {
    familiarAccuracyPct: number | null;
    familiarCount: number;
    transferAccuracyPct: number | null;
    transferCount: number;
    transferredConcepts: string[];
    conceptsNeedingPractice: string[];
  };
  formulaExplanation: string;
  limitationsNote: string;
}

function maxIso(dates: Array<string | null | undefined>): string | null {
  const valid = dates.filter((d): d is string => Boolean(d) && !Number.isNaN(new Date(d!).getTime()));
  if (valid.length === 0) return null;
  return valid.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];
}

function makeDimension(
  key: EvidenceDimension['key'],
  label: string,
  scores: number[],
  passedCount: number,
  lastCollectedAt: string | null,
  minSufficient: number,
  formulaNote: string
): EvidenceDimension {
  const observations = scores.length;
  if (observations === 0) {
    return {
      key,
      label,
      scorePct: null,
      observations: 0,
      passedCount: 0,
      lastCollectedAt: null,
      status: 'not_assessed',
      formulaNote,
    };
  }
  const avg = Math.round(scores.reduce((s, n) => s + n, 0) / observations);
  return {
    key,
    label,
    scorePct: avg,
    observations,
    passedCount,
    lastCollectedAt,
    status: observations >= minSufficient ? 'sufficient' : 'insufficient',
    formulaNote,
  };
}

/**
 * Computes transparent 5-dimension evidence-based skill scores strictly from saved learner attempts.
 * Never invents percentages and never treats 5 diagnostic questions as complete mastery.
 */
export function computeEvidenceBasedSkillScore(params: {
  skillSlug: string;
  skillName: string;
  isSupported: boolean;
  answers: EvidenceAnswerRecord[];
  missionAttempts: EvidenceMissionAttempt[];
  transferAttempts: EvidenceTransferAttempt[];
  recallAttempts: EvidenceRecallAttempt[];
  crossSkillAttempts: EvidenceCrossSkillAttempt[];
  simulationAttempts: EvidenceSimulationAttempt[];
}): EvidenceBasedSkillScore {
  const slug = params.skillSlug;
  const skillAnswers = params.answers.filter((a) => a.skillSlug === slug);
  const skillMissions = params.missionAttempts.filter((m) => m.skillSlug === slug);
  const skillTransfers = params.transferAttempts.filter((t) => t.skillSlug === slug);
  const skillRecalls = params.recallAttempts.filter((r) => r.skillSlug === slug);
  const skillSims = params.simulationAttempts.filter((s) => s.skillSlug === slug);
  const skillCross = params.crossSkillAttempts.filter(
    (c) => typeof c.skillScores?.[slug] === 'number'
  );

  // 1. Concept Understanding: objective assessment/practice answers
  const conceptScores = skillAnswers.map((a) =>
    typeof a.scorePct === 'number' ? a.scorePct : a.isCorrect ? 100 : 0
  );
  const conceptDim = makeDimension(
    'conceptUnderstanding',
    'Concept understanding',
    conceptScores,
    skillAnswers.filter((a) => a.isCorrect).length,
    maxIso(skillAnswers.map((a) => a.createdAt)),
    5,
    'Mean score across locked assessment and practice answers.'
  );

  // 2. Practical Application: coding labs, Robot Lab, Bug Detective, SQL missions
  const practicalScores = skillMissions.map((m) => (m.passed ? 100 : 0));
  const practicalDim = makeDimension(
    'practicalApplication',
    'Practical application',
    practicalScores,
    skillMissions.filter((m) => m.passed).length,
    maxIso(skillMissions.map((m) => m.createdAt)),
    2,
    'Pass rate across hands-on lab, mission, and debugging attempts.'
  );

  // 3. Scenario Performance: branching decision simulations + cross-skill mission scores
  const scenarioScores: number[] = [
    ...skillSims.map((s) => Math.max(0, Math.min(100, s.scorePct))),
    ...skillCross.map((c) => Math.max(0, Math.min(100, Number(c.skillScores[slug])))),
  ];
  const scenarioPassed =
    skillSims.filter((s) => s.scorePct >= 60).length +
    skillCross.filter((c) => Number(c.skillScores[slug]) >= 60).length;
  const scenarioDim = makeDimension(
    'scenarioPerformance',
    'Scenario performance',
    scenarioScores,
    scenarioPassed,
    maxIso([...skillSims.map((s) => s.createdAt), ...skillCross.map((c) => c.createdAt)]),
    1,
    'Mean score across multi-step decision simulations and cross-skill missions.'
  );

  // 4. Transfer Challenges: applying known concepts in new settings
  const transferScores = skillTransfers.map((t) => Math.max(0, Math.min(100, t.scorePct)));
  const transferDim = makeDimension(
    'transferChallenges',
    'Transfer challenges',
    transferScores,
    skillTransfers.filter((t) => t.passed).length,
    maxIso(skillTransfers.map((t) => t.createdAt)),
    1,
    'Mean score across Skill Transfer Challenges (new unseen contexts).'
  );

  // 5. Delayed Recall: spaced-review retention checks
  const recallScores = skillRecalls.map((r) => (r.isCorrect ? 100 : 0));
  const recallDim = makeDimension(
    'delayedRecall',
    'Delayed recall',
    recallScores,
    skillRecalls.filter((r) => r.isCorrect).length,
    maxIso(skillRecalls.map((r) => r.createdAt)),
    1,
    'Accuracy on spaced-review recall checks scheduled 1, 3, 7, and 14 days later.'
  );

  const dimensions = [conceptDim, practicalDim, scenarioDim, transferDim, recallDim];
  const totalObservations = dimensions.reduce((sum, d) => sum + d.observations, 0);
  const assessedDimensions = dimensions.filter((d) => d.scorePct !== null);
  const isSelfReportedOnly = !params.isSupported && totalObservations === 0;

  // Transparent weighted composite across ONLY assessed dimensions (no fabricated zeros)
  const WEIGHTS: Record<EvidenceDimension['key'], number> = {
    conceptUnderstanding: 0.30,
    practicalApplication: 0.25,
    scenarioPerformance: 0.15,
    transferChallenges: 0.15,
    delayedRecall: 0.15,
  };
  let overallCompositePct: number | null = null;
  if (totalObservations >= 3 && assessedDimensions.length > 0) {
    let weightedSum = 0;
    let totalWeight = 0;
    for (const d of assessedDimensions) {
      const w = WEIGHTS[d.key];
      weightedSum += (d.scorePct ?? 0) * w;
      totalWeight += w;
    }
    overallCompositePct = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : null;
  }

  // Never treat 5 diagnostic questions alone as Strong mastery
  let evidenceStrength: EvidenceStrength = 'None';
  if (totalObservations > 0 && totalObservations <= 5) {
    evidenceStrength = 'Preliminary';
  } else if (totalObservations >= 6 && assessedDimensions.length >= 2 && totalObservations >= 15) {
    evidenceStrength = 'Strong';
  } else if (totalObservations >= 6) {
    evidenceStrength = 'Developing';
  }

  // Transfer summary comparing familiar assessment answers vs new transfer scenarios
  const conceptsByTransfer = new Map<string, { passed: number; total: number }>();
  for (const t of skillTransfers) {
    const cur = conceptsByTransfer.get(t.conceptSlug) ?? { passed: 0, total: 0 };
    cur.total++;
    if (t.passed) cur.passed++;
    conceptsByTransfer.set(t.conceptSlug, cur);
  }
  const transferredConcepts: string[] = [];
  const conceptsNeedingPractice: string[] = [];
  for (const [concept, stats] of conceptsByTransfer.entries()) {
    if (stats.passed > 0 && stats.passed / stats.total >= 0.6) {
      transferredConcepts.push(concept);
    } else {
      conceptsNeedingPractice.push(concept);
    }
  }

  const lastAssessedAt = maxIso(dimensions.map((d) => d.lastCollectedAt));
  const limitationsNote =
    totalObservations === 0
      ? 'No assessed evidence collected yet. Self-reported skills stay separate from assessed scores.'
      : totalObservations <= 5
      ? 'Five or fewer observations provide only a preliminary estimate — not proof of complete mastery.'
      : assessedDimensions.length < 3
      ? 'Additional evidence from Transfer Challenges, Practical Labs, or Delayed Recall will broaden this estimate.'
      : 'Scores summarize recorded LogicGalaxy practice evidence and are not an accredited certification.';

  return {
    skillSlug: slug,
    skillName: params.skillName,
    isSelfReportedOnly,
    evidenceStrength,
    overallCompositePct,
    totalObservations,
    lastAssessedAt,
    dimensions,
    transferSummary: {
      familiarAccuracyPct: conceptDim.scorePct,
      familiarCount: conceptDim.observations,
      transferAccuracyPct: transferDim.scorePct,
      transferCount: transferDim.observations,
      transferredConcepts,
      conceptsNeedingPractice,
    },
    formulaExplanation:
      'Composite = weighted average over assessed dimensions only (Concept 30%, Practical 25%, Scenario 15%, Transfer 15%, Delayed Recall 15%), re-normalized when dimensions are unassessed. Requires at least 3 observations.',
    limitationsNote,
  };
}

export interface ConceptMapNodeEvidence {
  conceptSlug: string;
  conceptName: string;
  description: string;
  state: ConceptNodeState;
  accuracyPct: number | null;
  observations: number;
  passedCount: number;
  transferPassed: number;
  transferTotal: number;
  recallDue: boolean;
  lastPracticedAt: string | null;
}

/**
 * Computes real Personal Concept Map node states strictly from saved evidence.
 */
export function computePersonalConceptMap(params: {
  skillSlug: string;
  concepts: Array<{ slug: string; name: string; description: string }>;
  answers: EvidenceAnswerRecord[];
  missionAttempts: EvidenceMissionAttempt[];
  transferAttempts: EvidenceTransferAttempt[];
  recallSchedules: EvidenceRecallSchedule[];
  studioProgress: EvidenceStudioProgress[];
}): ConceptMapNodeEvidence[] {
  const slug = params.skillSlug;
  return params.concepts.map((c) => {
    const ans = params.answers.filter((a) => a.skillSlug === slug && a.conceptSlug === c.slug);
    const mis = params.missionAttempts.filter((m) => m.skillSlug === slug && m.conceptSlug === c.slug);
    const tr = params.transferAttempts.filter((t) => t.skillSlug === slug && t.conceptSlug === c.slug);
    const studio = params.studioProgress.filter((s) => s.skillSlug === slug && s.conceptSlug === c.slug);
    const sched = params.recallSchedules.find((r) => r.skillSlug === slug && r.conceptSlug === c.slug);

    const observations = ans.length + mis.length + tr.length;
    const passedCount =
      ans.filter((a) => a.isCorrect).length +
      mis.filter((m) => m.passed).length +
      tr.filter((t) => t.passed).length;
    const accuracyPct = observations > 0 ? Math.round((passedCount / observations) * 100) : null;
    const recallDue = Boolean(sched && (sched.status === 'due' || sched.status === 'needs_review'));
    const lastPracticedAt = maxIso([
      ...ans.map((a) => a.createdAt),
      ...mis.map((m) => m.createdAt),
      ...tr.map((t) => t.createdAt),
      ...studio.map((s) => s.updatedAt),
    ]);

    let state: ConceptNodeState = 'not_assessed';
    if (observations === 0 && studio.length === 0) {
      state = 'not_assessed';
    } else if (observations === 0 && studio.length > 0) {
      state = 'developing';
    } else if (recallDue || (accuracyPct !== null && accuracyPct < 55)) {
      state = 'needs_review';
    } else if (observations >= 4 && accuracyPct !== null && accuracyPct >= 80) {
      state = 'strong_evidence';
    } else if (observations >= 2 && accuracyPct !== null && accuracyPct >= 60) {
      state = 'practiced';
    } else {
      state = 'developing';
    }

    return {
      conceptSlug: c.slug,
      conceptName: c.name,
      description: c.description,
      state,
      accuracyPct,
      observations,
      passedCount,
      transferPassed: tr.filter((t) => t.passed).length,
      transferTotal: tr.length,
      recallDue,
      lastPracticedAt,
    };
  });
}

export interface ReplayMilestone {
  id: string;
  date: string;
  dateKey: string;
  dayNumber: number;
  skillSlug: string;
  activityType:
    | 'assessment'
    | 'practice'
    | 'studio'
    | 'transfer'
    | 'recall'
    | 'cross-skill'
    | 'simulation'
    | 'mission';
  title: string;
  resultLabel: string;
  scorePct: number | null;
  relatedConcepts: string[];
  evidenceSummary: string;
}

export interface ProgressReplayData {
  milestones: ReplayMilestone[];
  accuracyOverTime: Array<{ dateKey: string; label: string; accuracy: number; count: number }>;
  studyTimeOverTime: Array<{ dateKey: string; label: string; minutes: number }>;
  practiceCompletion: Array<{ dateKey: string; label: string; cumulative: number }>;
  conceptGrowth: Array<{ dateKey: string; label: string; conceptsSeen: number }>;
  transferPerformance: Array<{ dateKey: string; label: string; scorePct: number }>;
  recallPerformance: Array<{ dateKey: string; label: string; accuracy: number }>;
}

function toDayKey(iso: string): string {
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? '' : dt.toISOString().slice(0, 10);
}

/**
 * Builds chronological Learning Progress Replay strictly from real saved activity.
 * Never fabricates placeholder milestones.
 */
export function buildLearningProgressReplay(params: {
  skillFilter?: string;
  daysRange?: number | 'all';
  answers: EvidenceAnswerRecord[];
  sessions: Array<{
    id: string;
    skillSlug: string;
    mode: string;
    status: string;
    score: number | null;
    estimatedLevel: string;
    startedAt: string;
    completedAt: string | null;
  }>;
  missionAttempts: EvidenceMissionAttempt[];
  transferAttempts: EvidenceTransferAttempt[];
  recallAttempts: EvidenceRecallAttempt[];
  crossSkillAttempts: EvidenceCrossSkillAttempt[];
  simulationAttempts: EvidenceSimulationAttempt[];
  studioProgress: EvidenceStudioProgress[];
  studySessions: Array<{ skillSlug: string; startedAt: string; activeSeconds: number }>;
}): ProgressReplayData {
  const sf = params.skillFilter && params.skillFilter !== 'all' ? params.skillFilter : null;
  const cutoffMs =
    params.daysRange && params.daysRange !== 'all'
      ? Date.now() - params.daysRange * 86400_000
      : 0;
  const keep = (skillSlug: string, iso: string | null | undefined) => {
    if (!iso) return false;
    if (sf && skillSlug !== sf) return false;
    if (cutoffMs && new Date(iso).getTime() < cutoffMs) return false;
    return true;
  };

  const rawMilestones: Array<Omit<ReplayMilestone, 'dayNumber'>> = [];

  for (const s of params.sessions) {
    const dt = s.completedAt ?? s.startedAt;
    if (s.status === 'completed' && keep(s.skillSlug, dt)) {
      rawMilestones.push({
        id: `sess-${s.id}`,
        date: dt,
        dateKey: toDayKey(dt),
        skillSlug: s.skillSlug,
        activityType: s.mode === 'initial' ? 'assessment' : 'practice',
        title: s.mode === 'initial' ? 'Completed Initial Assessment' : 'Completed Practice Session',
        resultLabel: s.score !== null ? `${s.score}% · ${s.estimatedLevel}` : s.estimatedLevel,
        scorePct: s.score,
        relatedConcepts: [],
        evidenceSummary: `Session status: ${s.status}. Estimated level: ${s.estimatedLevel}.`,
      });
    }
  }

  // Group practice answers by day+skill for readable timeline entries
  const ansByDay = new Map<string, EvidenceAnswerRecord[]>();
  for (const a of params.answers) {
    if (!keep(a.skillSlug, a.createdAt)) continue;
    const k = `${toDayKey(a.createdAt)}::${a.skillSlug}`;
    const arr = ansByDay.get(k) ?? [];
    arr.push(a);
    ansByDay.set(k, arr);
  }
  for (const [k, list] of ansByDay.entries()) {
    const [dateKey, skillSlug] = k.split('::');
    const correct = list.filter((a) => a.isCorrect).length;
    const pct = Math.round((correct / list.length) * 100);
    const concepts = [...new Set(list.map((a) => a.conceptSlug))];
    rawMilestones.push({
      id: `ans-${k}`,
      date: list[list.length - 1].createdAt,
      dateKey,
      skillSlug,
      activityType: 'practice',
      title: `Answered ${list.length} scenario question${list.length === 1 ? '' : 's'}`,
      resultLabel: `${correct}/${list.length} correct (${pct}%)`,
      scorePct: pct,
      relatedConcepts: concepts,
      evidenceSummary: `Concepts practiced: ${concepts.join(', ')}. Locked permanently.`,
    });
  }

  for (const m of params.missionAttempts) {
    if (!keep(m.skillSlug, m.createdAt)) continue;
    rawMilestones.push({
      id: `mis-${m.missionId}-${m.createdAt}`,
      date: m.createdAt,
      dateKey: toDayKey(m.createdAt),
      skillSlug: m.skillSlug,
      activityType: 'mission',
      title: `Lab / Mission: ${m.missionId}`,
      resultLabel: m.passed ? 'Passed' : 'Attempted',
      scorePct: m.passed ? 100 : 0,
      relatedConcepts: [m.conceptSlug],
      evidenceSummary: m.passed ? 'Passed verified checks.' : 'Recorded practice attempt.',
    });
  }

  for (const t of params.transferAttempts) {
    if (!keep(t.skillSlug, t.createdAt)) continue;
    rawMilestones.push({
      id: `tr-${t.id}`,
      date: t.createdAt,
      dateKey: toDayKey(t.createdAt),
      skillSlug: t.skillSlug,
      activityType: 'transfer',
      title: `Transfer Challenge: ${t.challengeId}`,
      resultLabel: `${t.scorePct}% · ${t.passed ? 'Transferred' : 'Needs Review'}`,
      scorePct: t.scorePct,
      relatedConcepts: [t.conceptSlug],
      evidenceSummary: `Applied "${t.conceptSlug}" in a new unseen scenario.`,
    });
  }

  for (const r of params.recallAttempts) {
    if (!keep(r.skillSlug, r.createdAt)) continue;
    rawMilestones.push({
      id: `rec-${r.id}`,
      date: r.createdAt,
      dateKey: toDayKey(r.createdAt),
      skillSlug: r.skillSlug,
      activityType: 'recall',
      title: `Recall Check (${r.intervalDaysAtAttempt}d interval)`,
      resultLabel: r.isCorrect ? 'Retained' : 'Needs Review',
      scorePct: r.isCorrect ? 100 : 0,
      relatedConcepts: [r.conceptSlug],
      evidenceSummary: `Spaced recall check on "${r.conceptSlug}".`,
    });
  }

  for (const c of params.crossSkillAttempts) {
    const firstSkill = sf ?? Object.keys(c.skillScores)[0] ?? 'general';
    if (sf && typeof c.skillScores[sf] !== 'number') continue;
    if (!keep(firstSkill, c.createdAt)) continue;
    rawMilestones.push({
      id: `cs-${c.id}`,
      date: c.createdAt,
      dateKey: toDayKey(c.createdAt),
      skillSlug: firstSkill,
      activityType: 'cross-skill',
      title: `Cross-Skill Mission: ${c.missionId}`,
      resultLabel: `${c.overallScorePct}% · ${c.passed ? 'Passed' : 'Completed'}`,
      scorePct: sf ? c.skillScores[sf] : c.overallScorePct,
      relatedConcepts: Object.keys(c.skillScores),
      evidenceSummary: `Combined skills: ${Object.entries(c.skillScores)
        .map(([k, v]) => `${k} ${v}%`)
        .join(', ')}.`,
    });
  }

  for (const s of params.simulationAttempts) {
    if (!keep(s.skillSlug, s.createdAt)) continue;
    rawMilestones.push({
      id: `sim-${s.id}`,
      date: s.createdAt,
      dateKey: toDayKey(s.createdAt),
      skillSlug: s.skillSlug,
      activityType: 'simulation',
      title: `Decision Simulation: ${s.simulationId}`,
      resultLabel: `${s.scorePct}% · Outcome: ${s.outcomeId}`,
      scorePct: s.scorePct,
      relatedConcepts: [],
      evidenceSummary: `Inspected ${s.inspectedClues.length} clues before deciding.`,
    });
  }

  for (const st of params.studioProgress) {
    if (!keep(st.skillSlug, st.updatedAt)) continue;
    rawMilestones.push({
      id: `stu-${st.lessonId}`,
      date: st.updatedAt,
      dateKey: toDayKey(st.updatedAt),
      skillSlug: st.skillSlug,
      activityType: 'studio',
      title: `Learning Studio: ${st.lessonId}`,
      resultLabel: st.checkPassed ? 'Check Passed' : `${st.completedSteps.length} steps explored`,
      scorePct: st.checkPassed ? 100 : null,
      relatedConcepts: [st.conceptSlug],
      evidenceSummary: `Interactive concept exploration for "${st.conceptSlug}".`,
    });
  }

  rawMilestones.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const firstDayMs =
    rawMilestones.length > 0 ? new Date(rawMilestones[0].dateKey).getTime() : 0;
  const milestones: ReplayMilestone[] = rawMilestones.map((m) => ({
    ...m,
    dayNumber: firstDayMs
      ? Math.max(1, Math.floor((new Date(m.dateKey).getTime() - firstDayMs) / 86400_000) + 1)
      : 1,
  }));

  // Chart series
  const accMap = new Map<string, { correct: number; total: number }>();
  const conceptsSeenSet = new Set<string>();
  const conceptGrowthMap = new Map<string, number>();
  let cumulativeAnswers = 0;
  const completionMap = new Map<string, number>();

  for (const a of [...params.answers].sort((x, y) => new Date(x.createdAt).getTime() - new Date(y.createdAt).getTime())) {
    if (!keep(a.skillSlug, a.createdAt)) continue;
    const dk = toDayKey(a.createdAt);
    const cur = accMap.get(dk) ?? { correct: 0, total: 0 };
    cur.total++;
    if (a.isCorrect) cur.correct++;
    accMap.set(dk, cur);

    cumulativeAnswers++;
    completionMap.set(dk, cumulativeAnswers);

    conceptsSeenSet.add(`${a.skillSlug}:${a.conceptSlug}`);
    conceptGrowthMap.set(dk, conceptsSeenSet.size);
  }

  const studyMap = new Map<string, number>();
  for (const st of params.studySessions) {
    if (!keep(st.skillSlug, st.startedAt)) continue;
    const dk = toDayKey(st.startedAt);
    studyMap.set(dk, (studyMap.get(dk) ?? 0) + Math.max(0, st.activeSeconds));
  }

  const trMap = new Map<string, { sum: number; n: number }>();
  for (const t of params.transferAttempts) {
    if (!keep(t.skillSlug, t.createdAt)) continue;
    const dk = toDayKey(t.createdAt);
    const cur = trMap.get(dk) ?? { sum: 0, n: 0 };
    cur.sum += t.scorePct;
    cur.n++;
    trMap.set(dk, cur);
  }

  const recMap = new Map<string, { ok: number; n: number }>();
  for (const r of params.recallAttempts) {
    if (!keep(r.skillSlug, r.createdAt)) continue;
    const dk = toDayKey(r.createdAt);
    const cur = recMap.get(dk) ?? { ok: 0, n: 0 };
    cur.n++;
    if (r.isCorrect) cur.ok++;
    recMap.set(dk, cur);
  }

  return {
    milestones,
    accuracyOverTime: [...accMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, v]) => ({
        dateKey,
        label: dateKey.slice(5),
        accuracy: Math.round((v.correct / v.total) * 100),
        count: v.total,
      })),
    studyTimeOverTime: [...studyMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, sec]) => ({
        dateKey,
        label: dateKey.slice(5),
        minutes: Math.round(sec / 60),
      })),
    practiceCompletion: [...completionMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, cumulative]) => ({
        dateKey,
        label: dateKey.slice(5),
        cumulative,
      })),
    conceptGrowth: [...conceptGrowthMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, conceptsSeen]) => ({
        dateKey,
        label: dateKey.slice(5),
        conceptsSeen,
      })),
    transferPerformance: [...trMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, v]) => ({
        dateKey,
        label: dateKey.slice(5),
        scorePct: Math.round(v.sum / v.n),
      })),
    recallPerformance: [...recMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, v]) => ({
        dateKey,
        label: dateKey.slice(5),
        accuracy: Math.round((v.ok / v.n) * 100),
      })),
  };
}
