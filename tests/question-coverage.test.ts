import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { QUESTIONS_DATA } from '../src/data/questionsData.js';
import { QUESTION_ANSWER_KEYS } from '../backend/src/data/authoritativeContent.js';
import { SKILL_COVERAGE_LIST } from '../src/data/skillCoverage.js';
import { validateVisualizationData } from '../src/components/assessment/visualizationValidator.js';

const SUPPORTED_18 = [
  'logical-reasoning',
  'quantitative-aptitude',
  'communication',
  'problem-solving',
  'teamwork',
  'leadership',
  'time-management',
  'python',
  'sql',
  'javascript',
  'java',
  'data-science',
  'active-listening',
  'strategic-prioritization',
  'interview-problem-walkthroughs',
  'graphql',
  'pandas-dataframes',
  'business-analytics',
];

test('all 18 supported skills have exact 5 diagnostic + 50 practice (15/20/15) = 990 unique reviewed questions', () => {
  assert.equal(QUESTIONS_DATA.length, 990);

  const seenIds = new Set<string>();
  const seenNormalized = new Set<string>();

  for (const slug of SUPPORTED_18) {
    const qs = QUESTIONS_DATA.filter((q) => q.skillSlug === slug);
    const diag = qs.filter((q) => q.isInitial);
    const prac = qs.filter((q) => !q.isInitial);

    assert.equal(diag.length, 5, `${slug}: expected 5 diagnostic questions, got ${diag.length}`);
    assert.equal(prac.length, 50, `${slug}: expected 50 practice questions, got ${prac.length}`);
    assert.equal(prac.filter((q) => q.difficulty === 'easy').length, 15, `${slug}: easy count`);
    assert.equal(prac.filter((q) => q.difficulty === 'medium').length, 20, `${slug}: medium count`);
    assert.equal(prac.filter((q) => q.difficulty === 'hard').length, 15, `${slug}: hard count`);

    for (const q of qs) {
      assert.equal(seenIds.has(q.id), false, `Duplicate ID: ${q.id}`);
      seenIds.add(q.id);

      const norm = `${q.skillSlug}|${q.scenario ?? ''}|${q.prompt}`.toLowerCase().replace(/\s+/g, ' ').trim();
      assert.equal(seenNormalized.has(norm), false, `Duplicate scenario+prompt on ${q.id}`);
      seenNormalized.add(norm);

      const vis = validateVisualizationData(q.visualizationType, q.visualizationData);
      assert.equal(vis.valid, true, `Invalid viz for ${q.id}: ${vis.reason}`);
      assert.ok(QUESTION_ANSWER_KEYS[q.id], `Missing server key for ${q.id}`);
    }
  }
});

test('SKILL_COVERAGE_LIST honestly marks the 18 full banks and keeps incomplete skills coming_soon', () => {
  const fullBanks = SKILL_COVERAGE_LIST.filter((s) => s.isFullPracticeBank);
  assert.equal(fullBanks.length, 18);
  for (const slug of SUPPORTED_18) {
    const entry = SKILL_COVERAGE_LIST.find((s) => s.skillSlug === slug);
    assert.ok(entry, `Missing coverage entry for ${slug}`);
    assert.equal(entry.diagnosticCount, 5);
    assert.equal(entry.practiceCount, 50);
    assert.equal(entry.beginnerPracticeCount, 15);
    assert.equal(entry.intermediatePracticeCount, 20);
    assert.equal(entry.advancedPracticeCount, 15);
    assert.equal(entry.visualizationCoverageCount, 55);
    assert.equal(entry.isFullPracticeBank, true);
  }

  const others = SKILL_COVERAGE_LIST.filter((s) => !SUPPORTED_18.includes(s.skillSlug));
  assert.ok(others.length >= 96);
  for (const o of others) {
    assert.equal(o.isFullPracticeBank, false, `Unexpected full bank flag on ${o.skillSlug}`);
  }
});

test('DashboardPage does not import or render SkillCityScene 3D canvas', () => {
  const dashboardSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/DashboardPage.tsx'),
    'utf8'
  );
  assert.equal(dashboardSrc.includes('SkillCityScene'), false);
});
