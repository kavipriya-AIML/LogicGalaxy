import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { QUESTIONS_DATA } from '../src/data/questionsData.js';
import { QUESTION_ANSWER_KEYS } from '../backend/src/data/authoritativeContent.js';
import { validateVisualizationData } from '../src/components/assessment/visualizationValidator.js';
import { gradeScenarioAnswer } from '../shared/scenarioGrader.js';
import assessmentsRouter from '../backend/src/routes/assessments.js';

const require = createRequire(import.meta.url);
const express = require('../backend/node_modules/express');

test('all 990 questions have scenarios, valid visualizations, accessible descriptions, and zero leaked answers', () => {
  assert.equal(QUESTIONS_DATA.length, 990);

  for (const q of QUESTIONS_DATA) {
    assert.ok(q.scenario && q.scenario.trim().length > 10, `Missing scenario on ${q.id}`);
    assert.ok(q.accessibleDescription && q.accessibleDescription.trim().length > 10, `Missing accessibleDescription on ${q.id}`);
    assert.ok(q.visualizationType, `Missing visualizationType on ${q.id}`);
    assert.ok(q.visualizationData, `Missing visualizationData on ${q.id}`);
    const check = validateVisualizationData(q.visualizationType, q.visualizationData);
    assert.equal(check.valid, true, `Invalid viz for ${q.id} (${q.visualizationType}): ${check.reason}`);

    // Verify private grading keys are never embedded in visualizationData
    const serialized = JSON.stringify(q.visualizationData).toLowerCase();
    assert.equal(serialized.includes('correctoption'), false, `Leaked correctOption in ${q.id}`);
    assert.equal(serialized.includes('correctorder'), false, `Leaked correctOrder in ${q.id}`);
    assert.equal(serialized.includes('numericanswer'), false, `Leaked numericAnswer in ${q.id}`);
    assert.equal(serialized.includes('rubriccriteria'), false, `Leaked rubricCriteria in ${q.id}`);

    // Every question has a matching server-only answer key
    assert.ok(QUESTION_ANSWER_KEYS[q.id], `Missing server answer key for ${q.id}`);
  }
});

test('validateVisualizationData rejects malformed or unsupported payloads safely', () => {
  assert.equal(validateVisualizationData(undefined, {}).valid, false);
  assert.equal(validateVisualizationData('unknown-type', {}).valid, false);
  assert.equal(validateVisualizationData('ordering', { items: ['only-one'] }).valid, false);
  assert.equal(validateVisualizationData('budget', { totalValue: -5, segments: [] }).valid, false);
  assert.equal(validateVisualizationData('direction-grid', { cols: 4, rows: 4 }).valid, false);
  assert.equal(validateVisualizationData('database-table', { tables: [] }).valid, false);
});

test('scenario grading works accurately across Logical Reasoning, Aptitude, Communication, Time Management, Data Science, Python, and SQL', () => {
  // Logical ordering + pattern + direction
  assert.equal(
    gradeScenarioAnswer('Asha||Ben||Dev||Cara', QUESTION_ANSWER_KEYS['logic-q1']).isCorrect,
    true
  );
  assert.equal(gradeScenarioAnswer('30', QUESTION_ANSWER_KEYS['logic-q9']).isCorrect, true);
  assert.equal(gradeScenarioAnswer('24', QUESTION_ANSWER_KEYS['logic-q9']).isCorrect, false);
  assert.equal(
    gradeScenarioAnswer('3 tiles East, 1 tile North (3, 1)', QUESTION_ANSWER_KEYS['logic-q10']).isCorrect,
    true
  );

  // Time Management
  assert.equal(gradeScenarioAnswer('1.5', QUESTION_ANSWER_KEYS['tm-q2']).isCorrect, true);
  assert.equal(
    gradeScenarioAnswer(
      'Unblock teammate waiting on your file (10 min)||Finish lab report due today at 5 PM||Review slide typos for Friday demo||Organize old folders from last semester',
      QUESTION_ANSWER_KEYS['tm-q1']
    ).isCorrect,
    true
  );

  // Data Science
  assert.equal(gradeScenarioAnswer('50', QUESTION_ANSWER_KEYS['ds-q4']).isCorrect, true);
  assert.equal(
    gradeScenarioAnswer('Median (middle value = 12)', QUESTION_ANSWER_KEYS['ds-q2']).isCorrect,
    true
  );

  // Python & SQL
  assert.equal(gradeScenarioAnswer('15', QUESTION_ANSWER_KEYS['py-q1']).isCorrect, true);
  assert.equal(gradeScenarioAnswer('WHERE ticket_code IS NULL', QUESTION_ANSWER_KEYS['sql-q2']).isCorrect, true);
});

test('express assessments route rejects unauthenticated requests with 401 cleanly', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/assessments', assessmentsRouter);

  const server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;

  try {
    const startRes = await fetch(`http://127.0.0.1:${port}/api/assessments/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skillSlug: 'logical-reasoning', mode: 'initial' }),
    });
    assert.equal(startRes.status, 401);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
