import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { analyzeMistake } from '../shared/mistakeDetective.js';

test('Mistake Detective predicts specific causes for syllogisms and logical reasoning MCQs', () => {
  const overgen = analyzeMistake({
    language: 'logic',
    skillSlug: 'logical-reasoning',
    concept: 'syllogisms',
    questionType: 'scenario_mcq',
    actual: 'All researchers must be published authors',
    expected: 'Some researchers may not be published authors',
    reasoningSteps: ['"All A are B" does not reverse into "All B are A".'],
    confidenceRating: 5,
    isCorrect: false,
  });
  assert.ok(overgen);
  assert.equal(overgen.category, 'Overgeneralization / converse fallacy');
  assert.match(overgen.explanation, /reverse a rule/i);
  assert.match(overgen.evidence, /High-confidence miss \(5\/5\)/i);

  const missed = analyzeMistake({
    language: 'logic',
    skillSlug: 'logical-reasoning',
    concept: 'syllogisms',
    questionType: 'scenario_mcq',
    actual: 'Cannot be determined from the clues',
    expected: 'Maya carries a humidity wristband',
    reasoningSteps: ['Inside greenhouse implies humidity wristband.'],
    isCorrect: false,
  });
  assert.ok(missed);
  assert.equal(missed.category, 'Missed valid deduction');
  assert.match(missed.explanation, /chaining the premises/i);

  const flipped = analyzeMistake({
    language: 'logic',
    skillSlug: 'logical-reasoning',
    concept: 'conditional-logic',
    questionType: 'scenario_mcq',
    actual: 'If the server is fast, then the cache is enabled',
    expected: 'If the cache is not enabled, then the server is not fast',
    isCorrect: false,
  });
  assert.ok(flipped);
  assert.equal(flipped.category, 'Flipped conditional');
  assert.match(flipped.explanation, /contrapositive/i);
});

test('Mistake Detective pinpoints reversed order, adjacent swap, and broken ordering pairs', () => {
  const rev = analyzeMistake({
    language: 'logic',
    skillSlug: 'logical-reasoning',
    concept: 'ordering',
    questionType: 'ordering',
    actual: 'Dictionary||Atlas||Cookbook||Biography',
    correctOrder: ['Biography', 'Cookbook', 'Atlas', 'Dictionary'],
    expected: 'Biography → Cookbook → Atlas → Dictionary',
    isCorrect: false,
  });
  assert.equal(rev?.category, 'Reversed order');

  const swap = analyzeMistake({
    language: 'logic',
    skillSlug: 'logical-reasoning',
    concept: 'ordering',
    questionType: 'ordering',
    actual: 'Biography||Atlas||Cookbook||Dictionary',
    correctOrder: ['Biography', 'Cookbook', 'Atlas', 'Dictionary'],
    expected: 'Biography → Cookbook → Atlas → Dictionary',
    isCorrect: false,
  });
  assert.equal(swap?.category, 'Missing constraint');
  assert.match(swap!.explanation, /swapped/i);
  assert.match(swap!.explanation, /Atlas/);
  assert.match(swap!.explanation, /Cookbook/);
});

test('Mistake Detective detects complement, sign inversion, decimal shift, and off-by-one in numerical answers', () => {
  const complement = analyzeMistake({
    language: 'aptitude',
    skillSlug: 'quantitative-aptitude',
    questionType: 'numerical',
    scenario: 'A school club has a budget of 12,000 units and spends 8,400 units.',
    prompt: 'How much budget remains?',
    actual: '8400',
    numericAnswer: 3600,
    expected: '3600',
    isCorrect: false,
  });
  assert.equal(complement?.category, 'Solved for complement');
  assert.match(complement!.explanation, /12000/);

  const sign = analyzeMistake({
    language: 'aptitude',
    skillSlug: 'quantitative-aptitude',
    questionType: 'numerical',
    actual: '-42',
    numericAnswer: 42,
    expected: '42',
    isCorrect: false,
  });
  assert.equal(sign?.category, 'Sign inversion');

  const off1 = analyzeMistake({
    language: 'aptitude',
    skillSlug: 'quantitative-aptitude',
    questionType: 'numerical',
    actual: '24',
    numericAnswer: 25,
    expected: '25',
    isCorrect: false,
  });
  assert.equal(off1?.category, 'Off-by-one boundary error');

  const decShift = analyzeMistake({
    language: 'aptitude',
    skillSlug: 'quantitative-aptitude',
    questionType: 'numerical',
    actual: '350',
    numericAnswer: 3500,
    expected: '3500',
    isCorrect: false,
  });
  assert.equal(decShift?.category, 'Incorrect units');
});

test('Mistake Detective diagnoses multi-select gaps, coding slips, and soft-skill choices', () => {
  const under = analyzeMistake({
    language: 'javascript',
    skillSlug: 'javascript',
    questionType: 'multi_select',
    actual: 'Batch DOM updates||Separate reads and writes',
    correctOptions: ['Batch DOM updates', 'Separate reads and writes', 'Debounce filters'],
    expected: 'All three',
    isCorrect: false,
  });
  assert.equal(under?.category, 'Incomplete selection');
  assert.match(under!.evidence, /Debounce filters/);

  const over = analyzeMistake({
    language: 'javascript',
    skillSlug: 'javascript',
    questionType: 'multi_select',
    actual: 'A||B||C',
    correctOptions: ['A', 'B'],
    expected: 'A and B',
    isCorrect: false,
  });
  assert.equal(over?.category, 'Over-inclusive selection');

  const pyRange = analyzeMistake({
    language: 'python',
    skillSlug: 'python',
    questionType: 'code_output',
    actual: '1, 2, 3',
    expected: '0, 1, 2',
    isCorrect: false,
  });
  assert.equal(pyRange?.category, 'Off-by-one boundary error');

  const pyStr = analyzeMistake({
    language: 'python',
    skillSlug: 'python',
    questionType: 'code_output',
    actual: '105',
    expected: '15',
    isCorrect: false,
  });
  assert.equal(pyStr?.category, 'Type coercion or division slip');

  const sqlHaving = analyzeMistake({
    language: 'sql',
    skillSlug: 'sql',
    questionType: 'multiple_choice',
    actual: 'WHERE COUNT(*) > 5',
    expected: 'HAVING COUNT(*) > 5',
    isCorrect: false,
  });
  assert.equal(sqlHaving?.category, 'Join or clause mismatch');

  const avoid = analyzeMistake({
    language: 'communication',
    skillSlug: 'communication',
    questionType: 'situational_judgment',
    actual: 'Ignore the question and keep reading the slides',
    expected: 'Ask what was unclear and explain with an example',
    isCorrect: false,
  });
  assert.equal(avoid?.category, 'Avoidant or unilateral choice');

  const written = analyzeMistake({
    language: 'communication',
    skillSlug: 'communication',
    questionType: 'short_written',
    actual: 'I will send you a message later about the project timeline and we can talk.',
    expected: 'Clear update with cause and revised date',
    rubricBreakdown: [
      { label: 'Explains delay clearly', matched: true },
      { label: 'Provides revised deadline', matched: false },
    ],
    isCorrect: false,
  });
  assert.equal(written?.category, 'Missing information');
  assert.match(written!.evidence, /Provides revised deadline/);
});

test('Edge Function assessments/index.ts no longer contains the generic concept-gap stub', () => {
  const edgeSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/functions/assessments/index.ts'),
    'utf8'
  );
  assert.equal(edgeSrc.includes("category: 'concept-gap'"), false);
  assert.equal(edgeSrc.includes('Overgeneralization / converse fallacy'), true);
  assert.equal(edgeSrc.includes('Solved for complement'), true);
  assert.equal(edgeSrc.includes('Missed valid deduction'), true);
});
