import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLearningStreak,
  computeSkillMetrics,
  buildContinueLearningTarget,
  buildSkillDetailGraphs,
  formatStudyDuration,
  type MetricAnswerInput,
  type StudySessionRecord,
} from '../shared/learningMetrics.js';

test('computeLearningStreak counts only qualifying activities, once per local day, and tracks best streak', () => {
  const now = new Date('2026-12-20T12:00:00Z');

  // Empty state
  const empty = computeLearningStreak({ answers: [], sessions: [], attempts: [], timeZone: 'UTC', now });
  assert.equal(empty.currentStreak, 0);
  assert.equal(empty.bestStreak, 0);
  assert.equal(empty.totalActiveDays, 0);
  assert.equal(empty.todayCompleted, false);
  assert.equal(empty.weeklyCalendar.length, 7);

  // Old 4-day streak (Dec 10-13), gap, then current 2-day streak (Dec 19-20) with duplicates on Dec 20
  const answers: MetricAnswerInput[] = [
    { questionId: 'a1', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-10T09:00:00Z' },
    { questionId: 'a2', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-11T09:00:00Z' },
    { questionId: 'a3', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-12T09:00:00Z' },
    { questionId: 'a4', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-13T09:00:00Z' },
    { questionId: 'a5', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'medium', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T15:00:00Z' },
    { questionId: 'a6', skillSlug: 'python', conceptSlug: 'lists', difficulty: 'medium', isCorrect: false, hintsUsed: 1, createdAt: '2026-12-20T08:00:00Z' },
    { questionId: 'a7', skillSlug: 'python', conceptSlug: 'lists', difficulty: 'medium', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-20T10:30:00Z' },
  ];

  // In-progress session alone does NOT count as a qualifying activity
  const sessions = [
    { id: 's1', skillSlug: 'python', mode: 'practice', status: 'in_progress', score: null, estimatedLevel: 'More Evidence Needed' as const, startedAt: '2026-12-17T10:00:00Z', completedAt: null },
    { id: 's2', skillSlug: 'python', mode: 'initial', status: 'completed', score: 80, estimatedLevel: 'Intermediate' as const, startedAt: '2026-12-19T15:00:00Z', completedAt: '2026-12-19T15:10:00Z' },
  ];

  const streak = computeLearningStreak({ answers, sessions, attempts: [], timeZone: 'UTC', now });
  assert.equal(streak.currentStreak, 2);
  assert.equal(streak.bestStreak, 4);
  assert.equal(streak.totalActiveDays, 6);
  assert.equal(streak.todayCompleted, true);
  assert.equal(streak.todayActivityCount, 2);
  assert.equal(streak.nextMilestoneDays, 3);
});

test('computeSkillMetrics separates accuracy, completion, and proficiency and returns null below 3 answers', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  const diagIds = new Set(['d1', 'd2', 'd3', 'd4', 'd5']);

  const study: StudySessionRecord[] = [
    { id: 'st1', skillSlug: 'logical-reasoning', activityType: 'practice', startedAt: '2026-12-20T09:00:00Z', endedAt: '2026-12-20T09:15:00Z', activeSeconds: 900 },
    { id: 'st2', skillSlug: 'logical-reasoning', activityType: 'practice', startedAt: '2026-12-15T09:00:00Z', endedAt: '2026-12-15T09:20:00Z', activeSeconds: 1200 },
  ];

  // Fewer than 3 answers -> More Evidence Needed (null proficiency)
  const sparse = computeSkillMetrics({
    skillSlug: 'logical-reasoning',
    answers: [
      { questionId: 'd1', skillSlug: 'logical-reasoning', conceptSlug: 'ordering', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-20T09:05:00Z' },
      { questionId: 'd2', skillSlug: 'logical-reasoning', conceptSlug: 'ordering', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-20T09:10:00Z' },
    ],
    sessions: [],
    attempts: [],
    studySessions: study,
    practiceBankTotal: 50,
    diagnosticQuestionIds: diagIds,
    timeZone: 'UTC',
    now,
  });
  assert.equal(sparse.accuracyPct, 100);
  assert.equal(sparse.estimatedProficiencyPct, null);
  assert.equal(sparse.estimatedLevel, 'More Evidence Needed');
  assert.equal(sparse.todayStudySeconds, 900);
  assert.equal(sparse.weekStudySeconds, 2100);

  // Harder correct answers produce higher proficiency than only easy correct answers
  const easyOnly = computeSkillMetrics({
    skillSlug: 'logical-reasoning',
    answers: [
      { questionId: 'p1', skillSlug: 'logical-reasoning', conceptSlug: 'ordering', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T09:00:00Z' },
      { questionId: 'p2', skillSlug: 'logical-reasoning', conceptSlug: 'patterns', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T09:05:00Z' },
      { questionId: 'p3', skillSlug: 'logical-reasoning', conceptSlug: 'deduction', difficulty: 'easy', isCorrect: false, hintsUsed: 0, createdAt: '2026-12-19T09:10:00Z' },
    ],
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: diagIds,
    timeZone: 'UTC',
    now,
  });

  const hardMix = computeSkillMetrics({
    skillSlug: 'logical-reasoning',
    answers: [
      { questionId: 'p1', skillSlug: 'logical-reasoning', conceptSlug: 'ordering', difficulty: 'hard', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T09:00:00Z' },
      { questionId: 'p2', skillSlug: 'logical-reasoning', conceptSlug: 'patterns', difficulty: 'hard', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T09:05:00Z' },
      { questionId: 'p3', skillSlug: 'logical-reasoning', conceptSlug: 'deduction', difficulty: 'easy', isCorrect: false, hintsUsed: 0, createdAt: '2026-12-19T09:10:00Z' },
    ],
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: diagIds,
    timeZone: 'UTC',
    now,
  });

  assert.ok(easyOnly.estimatedProficiencyPct !== null && hardMix.estimatedProficiencyPct !== null);
  assert.ok(hardMix.estimatedProficiencyPct > easyOnly.estimatedProficiencyPct);
  assert.equal(hardMix.practiceUniqueAnswered, 3);
  assert.equal(hardMix.practiceRemaining, 47);
  assert.equal(hardMix.mistakeCount, 1);
  assert.equal(formatStudyDuration(3900), '1h 5m');
});

test('buildContinueLearningTarget and buildSkillDetailGraphs respect ranges and empty states', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  const diagIds = new Set(['d1', 'd2', 'd3', 'd4', 'd5']);
  const answers: MetricAnswerInput[] = [
    { questionId: 'p1', skillSlug: 'sql', conceptSlug: 'joins', difficulty: 'medium', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T12:00:00Z' },
    { questionId: 'p2', skillSlug: 'sql', conceptSlug: 'filters', difficulty: 'easy', isCorrect: false, hintsUsed: 0, createdAt: '2026-12-01T12:00:00Z' },
  ];
  const study: StudySessionRecord[] = [
    { id: 's1', skillSlug: 'sql', activityType: 'practice', startedAt: '2026-12-19T11:50:00Z', endedAt: '2026-12-19T12:00:00Z', activeSeconds: 600 },
  ];

  const metrics = computeSkillMetrics({
    skillSlug: 'sql',
    answers,
    sessions: [{ id: 'sess1', skillSlug: 'sql', mode: 'initial', status: 'completed', score: 80, estimatedLevel: 'Intermediate', startedAt: '2026-12-18T10:00:00Z', completedAt: '2026-12-18T10:15:00Z' }],
    attempts: [],
    studySessions: study,
    practiceBankTotal: 50,
    diagnosticQuestionIds: diagIds,
    timeZone: 'UTC',
    now,
  });

  const target = buildContinueLearningTarget({
    skillSummaries: [{ name: 'SQL', isSupported: true, metrics }],
    timeZone: 'UTC',
    now,
  });
  assert.ok(target);
  assert.equal(target.skillSlug, 'sql');
  assert.equal(target.resumeMode, 'practice');
  assert.equal(target.currentQuestionNumber, 3);
  assert.equal(target.totalQuestions, 50);
  assert.equal(target.lastWorkedLabel, 'yesterday');

  const g7 = buildSkillDetailGraphs({ skillSlug: 'sql', answers, studySessions: study, range: '7d', timeZone: 'UTC', now });
  const gAll = buildSkillDetailGraphs({ skillSlug: 'sql', answers, studySessions: study, range: 'all', timeZone: 'UTC', now });
  assert.equal(g7.accuracyByDay.length, 1);
  assert.equal(gAll.accuracyByDay.length, 2);
  assert.equal(g7.studyByDay[0].minutes, 10);
  assert.equal(gAll.byDifficulty.length, 3);
  assert.equal(gAll.byConcept.length, 2);

  const gEmpty = buildSkillDetailGraphs({ skillSlug: 'python', answers, studySessions: study, range: '30d', timeZone: 'UTC', now });
  assert.equal(gEmpty.accuracyByDay.length, 0);
  assert.equal(gEmpty.studyByDay.length, 0);
});
