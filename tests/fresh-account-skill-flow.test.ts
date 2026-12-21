import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getSkillCoverage } from '../src/data/skillCoverage.js';
import { SKILLS_CATALOG } from '../src/data/skillsCatalog.js';
import { computeSkillMetrics, type MetricAnswerInput } from '../shared/learningMetrics.js';

test('fresh account selects 5 skills, switches halfway, adds ready + guided skills without losing progress', () => {
  const initialFive = [
    'python',
    'logical-reasoning',
    'communication',
    'quantitative-aptitude',
    'leadership',
  ];

  // 1. All five initial skills are immediately ready (5Q diagnostic + 50Q practice)
  for (const slug of initialFive) {
    const cov = getSkillCoverage(slug);
    assert.ok(cov, `Missing coverage for ${slug}`);
    assert.equal(cov!.assessmentAvailable, true, `${slug} must be immediately accessible`);
    assert.equal(cov!.diagnosticCount, 5, `${slug} diagnostic count`);
    assert.equal(cov!.practiceCount, 50, `${slug} practice count`);
    assert.equal(cov!.beginnerPracticeCount, 15);
    assert.equal(cov!.intermediatePracticeCount, 20);
    assert.equal(cov!.advancedPracticeCount, 15);
  }

  // 2–5. Start Python halfway (2/5), switch to Logical Reasoning immediately, add SQL + Machine Learning
  const now = new Date('2026-12-21T10:00:00Z');
  const answers: MetricAnswerInput[] = [
    { questionId: 'py-q1', skillSlug: 'python', conceptSlug: 'variables', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:00:00Z' },
    { questionId: 'py-q2', skillSlug: 'python', conceptSlug: 'loops', difficulty: 'easy', isCorrect: false, hintsUsed: 1, createdAt: '2026-12-21T09:02:00Z' },
    { questionId: 'logic-q1', skillSlug: 'logical-reasoning', conceptSlug: 'ordering', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-21T09:10:00Z' },
  ];

  const pyMetrics = computeSkillMetrics({
    skillSlug: 'python',
    answers,
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: new Set(['py-q1', 'py-q2', 'py-q3', 'py-q4', 'py-q5']),
    timeZone: 'UTC',
    now,
  });
  const logicMetrics = computeSkillMetrics({
    skillSlug: 'logical-reasoning',
    answers,
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: new Set(['logic-q1', 'logic-q2', 'logic-q3', 'logic-q4', 'logic-q5']),
    timeZone: 'UTC',
    now,
  });
  const commMetrics = computeSkillMetrics({
    skillSlug: 'communication',
    answers,
    sessions: [],
    attempts: [],
    studySessions: [],
    practiceBankTotal: 50,
    diagnosticQuestionIds: new Set(['comm-q1', 'comm-q2', 'comm-q3', 'comm-q4', 'comm-q5']),
    timeZone: 'UTC',
    now,
  });

  // Saved progress stays completely independent
  assert.equal(pyMetrics.diagnosticAnsweredCount, 2);
  assert.equal(pyMetrics.diagnosticCompleted, false);
  assert.equal(logicMetrics.diagnosticAnsweredCount, 1);
  assert.equal(commMetrics.totalAnswered, 0);

  // Added ready skill (`sql`) is immediately accessible; unbanked (`machine-learning`) is honestly marked 0/50
  const sqlCov = getSkillCoverage('sql');
  assert.equal(sqlCov?.assessmentAvailable, true);
  assert.equal(sqlCov?.practiceCount, 50);

  const mlSkill = SKILLS_CATALOG.find((s) => s.slug === 'machine-learning');
  assert.ok(mlSkill);
  const mlCov = getSkillCoverage('machine-learning');
  assert.equal(mlCov?.assessmentAvailable, false);
  assert.equal(mlCov?.practiceCount, 0);
});

test('Onboarding, AddSkillModal, Dashboard, MySkills, SkillCard, and AssessmentPage provide immediate access + Guided Learning', () => {
  const onboardingSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/OnboardingPage.tsx'), 'utf8');
  const addModalSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AddSkillModal.tsx'), 'utf8');
  const skillCardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SkillCard.tsx'), 'utf8');
  const mySkillsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/MySkillsPage.tsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DashboardPage.tsx'), 'utf8');
  const assessSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'), 'utf8');

  // Ready skills sorted first & filterable
  assert.ok(onboardingSrc.includes('Assessment Ready ('));
  assert.ok(onboardingSrc.includes('Guided Learning Available'));
  assert.ok(addModalSrc.includes('Ready (5Q+50Q)'));
  assert.ok(addModalSrc.includes('Guided Learning · 0/50 Bank'));

  // SkillCard exposes required controls & honest guided fallback
  assert.ok(skillCardSrc.includes('Start Skill'));
  assert.ok(skillCardSrc.includes('Continue Practice'));
  assert.ok(skillCardSrc.includes('Continue Skill'));
  assert.ok(skillCardSrc.includes('View Progress'));
  assert.ok(skillCardSrc.includes('Ask AI Tutor'));
  assert.ok(skillCardSrc.includes('Start Guided Learning'));
  assert.ok(skillCardSrc.includes('0/50 Scored Bank'));

  // Dashboard and MySkills both wire Ask AI Tutor per skill card
  assert.ok(dashSrc.includes('onAskTutor={'));
  assert.ok(mySkillsSrc.includes('Ask AI Tutor'));
  assert.ok(mySkillsSrc.includes('Start Guided Learning'));
  assert.ok(mySkillsSrc.includes('Continue Practice'));

  // Unsupported skill route offers Guided Learning with Live AI Tutor + related ready skills instead of dead end
  assert.ok(assessSrc.includes('Start Guided Learning with Live AI Tutor'));
  assert.ok(assessSrc.includes('Related Ready Skills (5Q Diagnostic + 50Q Practice)'));
  assert.ok(assessSrc.includes('Guided Learning Available · 0/50 Scored Bank'));
});
