import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getSkillCoverage } from '../src/data/skillCoverage.js';
import { normalizeAndResolveSkill, SKILLS_CATALOG } from '../src/data/skillsCatalog.js';
import { computeSkillMetrics, type MetricAnswerInput } from '../shared/learningMetrics.js';

test('all 9 requested skills (including GraphQL, Pandas & DataFrames, Business Analytics) are immediately ready with 5+50 banks', () => {
  const nineSkills = [
    'javascript',
    'graphql',
    'pandas-dataframes',
    'business-analytics',
    'communication',
    'logical-reasoning',
    'python',
    'quantitative-aptitude',
    'leadership',
  ];

  for (const slug of nineSkills) {
    const cov = getSkillCoverage(slug);
    assert.ok(cov, `Missing coverage for ${slug}`);
    assert.equal(cov!.assessmentAvailable, true, `${slug} must be immediately accessible`);
    assert.equal(cov!.diagnosticCount, 5, `${slug} diagnostic count`);
    assert.equal(cov!.practiceCount, 50, `${slug} practice count`);
    assert.equal(cov!.beginnerPracticeCount, 15);
    assert.equal(cov!.intermediatePracticeCount, 20);
    assert.equal(cov!.advancedPracticeCount, 15);
    assert.equal(cov!.isFullPracticeBank, true);
  }
});

test('fresh account switches independently across skills, adds new skills, and preserves progress without leakage', () => {
  const now = new Date('2026-12-21T10:00:00Z');
  const answers: MetricAnswerInput[] = [
    { questionId: 'js-q1', skillSlug: 'javascript', conceptSlug: 'events', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:00:00Z' },
    { questionId: 'js-q2', skillSlug: 'javascript', conceptSlug: 'async', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:01:00Z' },
    { questionId: 'js-q3', skillSlug: 'javascript', conceptSlug: 'arrays', difficulty: 'medium', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:02:00Z' },
    { questionId: 'js-q4', skillSlug: 'javascript', conceptSlug: 'nullish', difficulty: 'medium', isCorrect: false, hintsUsed: 0, createdAt: '2026-12-21T09:03:00Z' },
    { questionId: 'js-q5', skillSlug: 'javascript', conceptSlug: 'events', difficulty: 'hard', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:04:00Z' },
    { questionId: 'js-p01', skillSlug: 'javascript', conceptSlug: 'arrays', difficulty: 'medium', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:05:00Z' },
    { questionId: 'gql-q1', skillSlug: 'graphql', conceptSlug: 'queries', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:10:00Z' },
  ];

  const jsMetrics = computeSkillMetrics({
    skillSlug: 'javascript',
    answers,
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: new Set(['js-q1', 'js-q2', 'js-q3', 'js-q4', 'js-q5']),
    timeZone: 'UTC',
    now,
  });
  const gqlMetrics = computeSkillMetrics({
    skillSlug: 'graphql',
    answers,
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: new Set(['gql-q1', 'gql-q2', 'gql-q3', 'gql-q4', 'gql-q5']),
    timeZone: 'UTC',
    now,
  });
  const pdMetrics = computeSkillMetrics({
    skillSlug: 'pandas-dataframes',
    answers,
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: new Set(['pd-q1', 'pd-q2', 'pd-q3', 'pd-q4', 'pd-q5']),
    timeZone: 'UTC',
    now,
  });

  assert.equal(jsMetrics.diagnosticCompleted, true);
  assert.equal(jsMetrics.practiceUniqueAnswered, 1);
  assert.equal(gqlMetrics.diagnosticAnsweredCount, 1);
  assert.equal(gqlMetrics.diagnosticCompleted, false);
  assert.equal(pdMetrics.totalAnswered, 0);

  // Unbanked skill stays honestly marked 0/50
  const mlSkill = SKILLS_CATALOG.find((s) => s.slug === 'machine-learning');
  assert.ok(mlSkill);
  const mlCov = getSkillCoverage('machine-learning');
  assert.equal(mlCov?.assessmentAvailable, false);
  assert.equal(mlCov?.practiceCount, 0);
});

test('normalizeAndResolveSkill reuses existing banks for aliases and creates clean custom slugs otherwise', () => {
  const pandas = normalizeAndResolveSkill('  Pandas  ');
  assert.equal(pandas?.slug, 'pandas-dataframes');
  assert.equal(pandas?.isSupported, true);
  assert.equal(pandas?.matchedExisting, true);

  const gql = normalizeAndResolveSkill('GraphQL');
  assert.equal(gql?.slug, 'graphql');
  assert.equal(gql?.isSupported, true);

  const ba = normalizeAndResolveSkill('business analytics');
  assert.equal(ba?.slug, 'business-analytics');
  assert.equal(ba?.isSupported, true);

  const apt = normalizeAndResolveSkill('Aptitude');
  assert.equal(apt?.slug, 'quantitative-aptitude');
  assert.equal(apt?.isSupported, true);

  const js = normalizeAndResolveSkill('JS');
  assert.equal(js?.slug, 'javascript');
  assert.equal(js?.isSupported, true);

  const excel = normalizeAndResolveSkill('Excel');
  assert.equal(excel?.slug, 'spreadsheet-modeling-excel-sheets');
  assert.equal(excel?.matchedExisting, true);

  const custom = normalizeAndResolveSkill('Quantum Underwater Weaving');
  assert.equal(custom?.isCustom, true);
  assert.equal(custom?.isSupported, false);
  assert.equal(custom?.slug, 'custom-quantum-underwater-weaving');
});

test('SkillCard, MySkillsPage, AssessmentPage, and Onboarding use exact progress-based assessment CTAs without redirecting to AI Tutor', () => {
  const onboardingSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/OnboardingPage.tsx'), 'utf8');
  const addModalSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AddSkillModal.tsx'), 'utf8');
  const skillCardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SkillCard.tsx'), 'utf8');
  const mySkillsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/MySkillsPage.tsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DashboardPage.tsx'), 'utf8');
  const assessSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'), 'utf8');

  assert.ok(onboardingSrc.includes('normalizeAndResolveSkill'));
  assert.ok(addModalSrc.includes('normalizeAndResolveSkill'));

  assert.ok(skillCardSrc.includes('Start Initial Assessment'));
  assert.ok(skillCardSrc.includes('Continue Assessment'));
  assert.ok(skillCardSrc.includes('Start 50 Practice Questions'));
  assert.ok(skillCardSrc.includes('Continue Practice'));
  assert.ok(skillCardSrc.includes('Review Answers'));
  assert.ok(skillCardSrc.includes('View Progress'));
  assert.ok(skillCardSrc.includes('Ask AI Tutor'));
  assert.ok(skillCardSrc.includes('0/50 Scored Bank'));

  assert.ok(dashSrc.includes('onAskTutor={'));
  assert.ok(mySkillsSrc.includes('Start Initial Assessment'));
  assert.ok(mySkillsSrc.includes('Start 50 Practice Questions'));
  assert.ok(mySkillsSrc.includes('Continue Practice'));
  assert.ok(mySkillsSrc.includes('Ask AI Tutor'));

  assert.ok(assessSrc.includes('Continue to 50 Practice Questions'));
  assert.ok(assessSrc.includes('0/50 Scored Bank · Questions Not Published Yet'));
  assert.ok(assessSrc.includes('Ask AI Tutor (Optional Study)'));
});
