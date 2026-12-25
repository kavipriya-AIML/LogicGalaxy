import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildLearningProgressReplay,
  computeEvidenceBasedSkillScore,
  computePersonalConceptMap,
} from '../shared/evidenceEngine.js';
import {
  buildRecallQueue,
  computeNextRecallSchedule,
  postponeRecallSchedule,
} from '../shared/recallEngine.js';
import { LEARNING_STUDIO_LESSONS } from '../src/data/learningStudioData.js';
import { TRANSFER_CHALLENGES } from '../src/data/transferChallengesData.js';
import { CROSS_SKILL_MISSIONS } from '../src/data/crossSkillMissionsData.js';
import { DECISION_SIMULATIONS } from '../src/data/decisionSimulationsData.js';

async function run() {
  console.log('1) Evidence-Based Skill Scores are transparent, never invent %, and never treat 5Q as Strong...');
  const emptyEv = computeEvidenceBasedSkillScore({
    skillSlug: 'python',
    skillName: 'Python',
    isSupported: true,
    answers: [],
    missionAttempts: [],
    transferAttempts: [],
    recallAttempts: [],
    crossSkillAttempts: [],
    simulationAttempts: [],
  });
  assert.equal(emptyEv.overallCompositePct, null);
  assert.equal(emptyEv.evidenceStrength, 'None');
  assert.equal(emptyEv.dimensions.length, 5);
  assert.ok(emptyEv.dimensions.every((d) => d.scorePct === null && d.status === 'not_assessed'));

  const fiveQ = computeEvidenceBasedSkillScore({
    skillSlug: 'python',
    skillName: 'Python',
    isSupported: true,
    answers: [1, 2, 3, 4, 5].map((n) => ({
      questionId: `q${n}`,
      skillSlug: 'python',
      conceptSlug: 'loops',
      difficulty: 'easy',
      isCorrect: true,
      createdAt: '2026-12-20T10:00:00Z',
    })),
    missionAttempts: [],
    transferAttempts: [],
    recallAttempts: [],
    crossSkillAttempts: [],
    simulationAttempts: [],
  });
  assert.equal(fiveQ.evidenceStrength, 'Preliminary', '5 questions must NEVER be treated as Strong mastery');
  assert.equal(fiveQ.dimensions.find((d) => d.key === 'conceptUnderstanding')?.scorePct, 100);
  assert.equal(fiveQ.dimensions.find((d) => d.key === 'delayedRecall')?.scorePct, null);

  const richEv = computeEvidenceBasedSkillScore({
    skillSlug: 'python',
    skillName: 'Python',
    isSupported: true,
    answers: Array.from({ length: 12 }).map((_, i) => ({
      questionId: `p${i}`,
      skillSlug: 'python',
      conceptSlug: 'loops',
      difficulty: 'medium',
      isCorrect: i < 9,
      createdAt: '2026-12-20T10:00:00Z',
    })),
    missionAttempts: [{ missionId: 'm1', skillSlug: 'python', conceptSlug: 'loops', passed: true, createdAt: '2026-12-21T10:00:00Z' }],
    transferAttempts: [
      { id: 't1', challengeId: 'tr-py-sales', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'medium', submittedAnswer: 'a', scorePct: 100, passed: true, createdAt: '2026-12-22T10:00:00Z' },
    ],
    recallAttempts: [
      { id: 'r1', skillSlug: 'python', conceptSlug: 'loops', questionId: 'q1', submittedAnswer: 'a', isCorrect: true, intervalDaysAtAttempt: 1, createdAt: '2026-12-23T10:00:00Z' },
    ],
    crossSkillAttempts: [],
    simulationAttempts: [],
  });
  assert.equal(richEv.evidenceStrength, 'Strong');
  assert.equal(richEv.transferSummary.transferredConcepts[0], 'loops');
  assert.ok(richEv.overallCompositePct !== null && richEv.overallCompositePct >= 75);

  console.log('2) Spaced Recall Engine handles 1->3->7->14 intervals, postpone, and no missed-day penalty...');
  const now = new Date('2026-12-24T10:00:00Z');
  const s1 = computeNextRecallSchedule(null, 'python', 'loops', true, 80, [], now);
  assert.equal(s1.intervalDays, 3);
  const s2 = computeNextRecallSchedule(s1, 'python', 'loops', true, 80, [], now);
  assert.equal(s2.intervalDays, 7);
  const sWrong = computeNextRecallSchedule(s2, 'python', 'loops', false, 80, [], now);
  assert.equal(sWrong.intervalDays, 3);
  assert.equal(sWrong.status, 'needs_review');
  const sPostponed = postponeRecallSchedule(sWrong, 2, now);
  assert.equal(sPostponed.status, 'postponed');
  assert.ok(sPostponed.postponedUntil && new Date(sPostponed.postponedUntil).getTime() > now.getTime());

  const q = buildRecallQueue({
    schedules: [sPostponed],
    answers: [{ questionId: 'q1', skillSlug: 'sql', conceptSlug: 'joins', difficulty: 'easy', isCorrect: true, createdAt: '2026-12-20T10:00:00Z' }],
    studioProgress: [],
    recallAttempts: [],
    now,
  });
  assert.equal(q.totalDueCount, 1);
  assert.equal(q.dueToday[0].conceptSlug, 'joins');

  console.log('3) Personal Concept Map computes real states from evidence...');
  const cmap = computePersonalConceptMap({
    skillSlug: 'javascript',
    concepts: [
      { slug: 'variables', name: 'Variables', description: 'let/const' },
      { slug: 'arrays', name: 'Arrays', description: 'map/filter' },
      { slug: 'promises', name: 'Promises', description: 'async' },
    ],
    answers: [1, 2, 3, 4].map((n) => ({
      questionId: `j${n}`,
      skillSlug: 'javascript',
      conceptSlug: 'arrays',
      difficulty: 'medium',
      isCorrect: true,
      createdAt: '2026-12-23T10:00:00Z',
    })),
    missionAttempts: [],
    transferAttempts: [],
    recallSchedules: [],
    studioProgress: [{ lessonId: 's1', skillSlug: 'javascript', conceptSlug: 'promises', completedSteps: ['explain'], checkPassed: false, updatedAt: '2026-12-23T10:00:00Z' }],
  });
  assert.equal(cmap.find((n) => n.conceptSlug === 'variables')?.state, 'not_assessed');
  assert.equal(cmap.find((n) => n.conceptSlug === 'arrays')?.state, 'strong_evidence');
  assert.equal(cmap.find((n) => n.conceptSlug === 'promises')?.state, 'developing');

  console.log('4) Learning Progress Replay uses ONLY real records...');
  const emptyReplay = buildLearningProgressReplay({
    answers: [],
    sessions: [],
    missionAttempts: [],
    transferAttempts: [],
    recallAttempts: [],
    crossSkillAttempts: [],
    simulationAttempts: [],
    studioProgress: [],
    studySessions: [],
  });
  assert.equal(emptyReplay.milestones.length, 0);
  const fullReplay = buildLearningProgressReplay({
    skillFilter: 'python',
    answers: [{ questionId: 'p1', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'easy', isCorrect: true, createdAt: '2026-12-20T10:00:00Z' }],
    sessions: [],
    missionAttempts: [],
    transferAttempts: [{ id: 't1', challengeId: 'tr-py-sales', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'medium', submittedAnswer: 'a', scorePct: 100, passed: true, createdAt: '2026-12-22T10:00:00Z' }],
    recallAttempts: [],
    crossSkillAttempts: [],
    simulationAttempts: [],
    studioProgress: [],
    studySessions: [{ skillSlug: 'python', startedAt: '2026-12-20T10:00:00Z', activeSeconds: 600 }],
  });
  assert.equal(fullReplay.milestones.length, 2);
  assert.equal(fullReplay.studyTimeOverTime[0].minutes, 10);

  console.log('5) Curated data banks meet required coverage...');
  assert.ok(LEARNING_STUDIO_LESSONS.length >= 12);
  assert.ok(TRANSFER_CHALLENGES.length >= 12);
  assert.ok(CROSS_SKILL_MISSIONS.length >= 6);
  assert.ok(DECISION_SIMULATIONS.length >= 7);

  console.log('6) Migration 014 RLS policies & Portfolio consent/privacy guards verified...');
  const mig14 = fs.readFileSync(
    path.resolve(process.cwd(), 'database/migrations/014_innovative_learning_platform.sql'),
    'utf8'
  );
  for (const tbl of [
    'transfer_attempts',
    'recall_schedules',
    'recall_attempts',
    'cross_skill_mission_attempts',
    'decision_simulation_attempts',
    'studio_lesson_progress',
    'generated_practice_challenges',
    'challenge_reports',
  ]) {
    assert.ok(mig14.includes(`CREATE TABLE IF NOT EXISTS public.${tbl}`));
    assert.ok(mig14.includes(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY`));
  }
  assert.ok(mig14.includes('public.is_verified_login_session()'));

  const reportsSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/ReportsPage.tsx'),
    'utf8'
  );
  assert.ok(reportsSrc.includes('not an accredited certification'));
  assert.ok(reportsSrc.includes('consentPublic'));
  assert.ok(reportsSrc.includes('Download Report'));

  const netlifySrc = fs.readFileSync(path.resolve(process.cwd(), 'netlify.toml'), 'utf8');
  assert.ok(netlifySrc.includes('to = "/index.html"'));

  console.log('ALL_INNOVATIVE_PLATFORM_TESTS_PASSED');
}

run().catch((err) => {
  console.error('INNOVATIVE_PLATFORM_TEST_FAILED:', err);
  process.exit(1);
});
