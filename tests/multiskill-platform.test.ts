import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SKILLS_CATALOG, SKILL_CATEGORIES, SUPPORTED_SKILLS } from '../src/data/skillsCatalog.js';
import { SKILL_COVERAGE_MAP } from '../src/data/skillCoverage.js';
import { QUESTIONS_DATA } from '../src/data/questionsData.js';
import { MULTI_SKILL_ANSWER_KEYS } from '../backend/src/data/multiSkillAnswerKeys.js';
import { gradeScenarioAnswer } from '../shared/scenarioGrader.js';
import { selectNextQuestion, estimateSkillLevel } from '../shared/adaptiveEngine.js';
import { analyzeMistake } from '../shared/mistakeDetective.js';
import { validateGeneratedScenario, generateValidatedScenario } from '../backend/src/ai/scenarioGenerator.js';

test('14 skill categories and 110+ skills with exact 18 ready assessments', () => {
  assert.equal(SKILL_CATEGORIES.length, 14);
  assert.ok(SKILLS_CATALOG.length >= 114, `Expected >=114 skills, got ${SKILLS_CATALOG.length}`);
  assert.equal(SUPPORTED_SKILLS.length, 18);

  const expectedReady = [
    'python',
    'sql',
    'communication',
    'quantitative-aptitude',
    'logical-reasoning',
    'problem-solving',
    'teamwork',
    'leadership',
    'javascript',
    'java',
    'time-management',
    'data-science',
    'active-listening',
    'strategic-prioritization',
    'interview-problem-walkthroughs',
    'graphql',
    'pandas-dataframes',
    'business-analytics',
  ];
  for (const slug of expectedReady) {
    assert.equal(SKILL_COVERAGE_MAP[slug]?.assessmentAvailable, true, `${slug} should be ready`);
    assert.ok(
      (SKILL_COVERAGE_MAP[slug]?.availableQuestionCount ?? 0) >= 8,
      `${slug} should have >=8 questions`
    );
  }
  assert.equal(SKILL_COVERAGE_MAP['cybersecurity-fundamentals']?.reviewedStatus, 'coming_soon');
});

test('non-technical skills never receive Python/coding questions', () => {
  const nonTech = [
    'communication',
    'quantitative-aptitude',
    'logical-reasoning',
    'problem-solving',
    'teamwork',
    'leadership',
    'time-management',
    'data-science',
  ];
  for (const slug of nonTech) {
    const qs = QUESTIONS_DATA.filter((q) => q.skillSlug === slug);
    assert.ok(qs.length >= 8, `${slug} needs >=8 scenario questions`);
    for (const q of qs) {
      assert.ok(q.questionType !== 'code_output' && q.questionType !== 'debugging', `No coding type in ${slug}: ${q.id}`);
      assert.equal(q.codeSnippet, undefined, `No codeSnippet in non-tech question ${q.id}`);
    }
  }
});

test('scenario grading validates MCQ, multi_select, numerical, ordering, and short_written rubrics', () => {
  // Numerical exact budget check: 12,000 - 35% (4,200) - 4,200 = 3,600
  const aptRes = gradeScenarioAnswer('3,600', MULTI_SKILL_ANSWER_KEYS['apt-q1']);
  assert.equal(aptRes.isCorrect, true);
  assert.equal(aptRes.scorePct, 100);

  const aptWrong = gradeScenarioAnswer('4200', MULTI_SKILL_ANSWER_KEYS['apt-q1']);
  assert.equal(aptWrong.isCorrect, false);

  // Multi-select
  const msGood = gradeScenarioAnswer(
    'State the specific reason clearly without blaming others||Propose a concrete revised submission date||Thank them for their time and stay open to alternatives',
    MULTI_SKILL_ANSWER_KEYS['comm-q3']
  );
  assert.equal(msGood.isCorrect, true);

  const msPartial = gradeScenarioAnswer(
    'State the specific reason clearly without blaming others||Write in all caps so the mentor notices the urgency',
    MULTI_SKILL_ANSWER_KEYS['comm-q3']
  );
  assert.equal(msPartial.isCorrect, false);

  // Ordering constraints
  const orderGood = gradeScenarioAnswer('Asha||Ben||Dev||Cara', MULTI_SKILL_ANSWER_KEYS['logic-q1']);
  assert.equal(orderGood.isCorrect, true);

  const orderBad = gradeScenarioAnswer('Dev||Asha||Ben||Cara', MULTI_SKILL_ANSWER_KEYS['logic-q1']);
  assert.equal(orderBad.isCorrect, false);

  // Short written rubric + uncertainty note
  const writtenGood = gradeScenarioAnswer(
    'Today I will show how this simple app solves a real problem by helping students track skills and save time every class.',
    MULTI_SKILL_ANSWER_KEYS['comm-q4']
  );
  assert.equal(writtenGood.isCorrect, true);
  assert.ok(writtenGood.rubricBreakdown && writtenGood.rubricBreakdown.length >= 3);
  assert.ok(writtenGood.uncertaintyNote?.toLowerCase().includes('rubric'));
});

test('adaptive selection works across non-coding skills and explains difficulty steps', () => {
  const commPool = QUESTIONS_DATA.filter((q) => q.skillSlug === 'communication');
  const first = selectNextQuestion({ pool: commPool, answered: [] });
  assert.equal(first.question?.id, 'comm-q1');

  const answered = commPool.slice(0, 5).map((q) => ({
    questionId: q.id,
    conceptSlug: q.conceptSlug,
    difficulty: q.difficulty,
    isCorrect: true,
    hintsUsed: 0,
    confidenceRating: 4,
  }));
  const next = selectNextQuestion({ pool: commPool, answered });
  assert.ok(next.question !== null);
  assert.ok(next.reason.length > 10);

  const est = estimateSkillLevel(answered);
  assert.equal(est.isPreliminary, true);
  assert.match(est.explanation, /preliminary/i);
});

test('extended mistake detective covers aptitude, communication, and logic', () => {
  const aptMistake = analyzeMistake({
    language: 'aptitude',
    actual: '360',
    expected: '3600',
    concept: 'percentages',
    isCorrect: false,
  });
  assert.equal(aptMistake?.category, 'Incorrect units');

  const commMistake = analyzeMistake({
    language: 'communication',
    actual: 'ok',
    concept: 'presentation',
    isCorrect: false,
  });
  assert.equal(commMistake?.category, 'Missing information');

  const logicMistake = analyzeMistake({
    language: 'logic',
    actual: 'Dev||Asha||Ben||Cara',
    expected: 'Asha||Ben||Dev||Cara',
    concept: 'ordering',
    isCorrect: false,
  });
  assert.equal(logicMistake?.category, 'Missing constraint');
});

test('AI scenario generator validates deterministic math and labels template fallback honestly', async () => {
  const badDraft = validateGeneratedScenario({
    skillSlug: 'quantitative-aptitude',
    conceptSlug: 'percentages',
    difficulty: 'medium',
    scenarioType: 'numerical',
    scenario: 'A budget of 12,000 has 35% travel and 4,200 fixed supplies.',
    prompt: 'How much remains?',
    correctAnswer: '5000',
    numericVerification: { base: 12000, percent: 35, fixedDeduction: 4200, expectedRemaining: 3600 },
    explanation: 'Incorrect claim should fail validation.',
    conceptTags: ['percentages'],
    hints: ['Hint 1', 'Hint 2', 'Hint 3'],
    source: 'reviewed-template-fallback',
  });
  assert.equal(badDraft.passed, false);
  assert.ok(badDraft.issues.some((i) => i.includes('mismatch')));

  const goodFallback = await generateValidatedScenario({
    skillSlug: 'quantitative-aptitude',
    conceptSlug: 'percentages',
    difficulty: 'medium',
    scenarioType: 'numerical',
  });
  assert.equal(goodFallback.validationPassed, true);
  assert.equal(goodFallback.source, 'reviewed-template-fallback');
  assert.equal(goodFallback.correctAnswer, '3600');
});

test('production dist bundle never leaks server answer keys or rubrics', () => {
  const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');
  if (!fs.existsSync(assetsDir)) return; // verified after vite build runs
  const files = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
  const combined = files.map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8')).join('\n');

  assert.equal(combined.includes('QUESTION_ANSWER_KEYS'), false, 'Leaked QUESTION_ANSWER_KEYS');
  assert.equal(combined.includes('MULTI_SKILL_ANSWER_KEYS'), false, 'Leaked MULTI_SKILL_ANSWER_KEYS');
  assert.equal(combined.includes('MISSION_TEST_SUITES'), false, 'Leaked MISSION_TEST_SUITES');
  assert.equal(combined.includes('localSandboxGrader'), false, 'Leaked localSandboxGrader');
  assert.equal(combined.includes('numericTolerance'), false, 'Leaked numericTolerance answer keys');
});
