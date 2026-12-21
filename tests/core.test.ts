import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

import { executePython, runPythonWithHarness } from '../shared/pythonEngine.ts';
import {
  estimateSkillLevel,
  selectNextQuestion,
  validateAISuggestedFollowUp,
} from '../shared/adaptiveEngine.ts';
import { analyzeMistake } from '../shared/mistakeDetective.ts';
import { SKILLS_CATALOG, SKILL_CATEGORIES } from '../src/data/skillsCatalog.ts';
import { COURSES_CATALOG } from '../src/data/coursesCatalog.ts';
import { QUESTIONS_DATA } from '../src/data/questionsData.ts';
import { MISSIONS_DATA } from '../src/data/missionsData.ts';
import { executeReadOnlySql, validateReadOnlySql } from '../backend/src/engines/sqlEngine.ts';
import { createApp } from '../backend/src/app.ts';

test('Python engine executes loops, variables, lists, and emits real trace steps', () => {
  const code = `cells = [12, 0, 8]\nworking = 0\nfor c in cells:\n    if c > 0:\n        working += 1\nprint(working)`;
  const res = executePython(code);
  assert.equal(res.supported, true);
  assert.equal(res.success, true);
  assert.deepEqual(res.output, ['2']);
  assert.ok(res.steps.length >= 6);
  assert.equal(res.finalVariables.working, 2);
});

test('Python engine rejects unsupported syntax honestly without fake trace', () => {
  const res1 = executePython('import os\nprint("hi")');
  assert.equal(res1.supported, false);
  assert.match(res1.unsupportedReason ?? '', /import/i);

  const res2 = executePython('class Ship:\n    pass');
  assert.equal(res2.supported, false);
  assert.match(res2.unsupportedReason ?? '', /class/i);
});

test('Python engine stops runaway infinite loops cleanly', () => {
  const res = executePython('x = 0\nwhile True:\n    x += 1', { maxSteps: 50 });
  assert.equal(res.supported, true);
  assert.equal(res.success, false);
  assert.equal(res.truncated, true);
});

test('Python mission harness grades count_working accurately', () => {
  const student = `def count_working(cells):\n    c = 0\n    for x in cells:\n        if x is not None and x > 0:\n            c += 1\n    return c`;
  const res = runPythonWithHarness(student, 'print(count_working([10, None, 5, 0]))');
  assert.equal(res.success, true);
  assert.deepEqual(res.output, ['2']);
});

test('Adaptive engine handles <3 answers, level estimation, and AI validation', () => {
  const few = estimateSkillLevel([
    { questionId: 'q1', conceptSlug: 'loops', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
  ]);
  assert.equal(few.level, 'More Evidence Needed');

  const adv = estimateSkillLevel([
    { questionId: 'q1', conceptSlug: 'variables', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
    { questionId: 'q2', conceptSlug: 'loops', difficulty: 'medium', isCorrect: true, hintsUsed: 0 },
    { questionId: 'q3', conceptSlug: 'lists', difficulty: 'hard', isCorrect: true, hintsUsed: 0 },
    { questionId: 'q4', conceptSlug: 'functions', difficulty: 'medium', isCorrect: true, hintsUsed: 0 },
    { questionId: 'q5', conceptSlug: 'conditionals', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
  ]);
  assert.equal(adv.level, 'Advanced');
  assert.equal(adv.score, 100);
  assert.equal(adv.isPreliminary, true);

  const valid = validateAISuggestedFollowUp({ conceptSlug: 'loops', difficulty: 'hard' }, ['loops', 'lists']);
  assert.equal(valid.valid, true);
  const invalid = validateAISuggestedFollowUp({ conceptSlug: 'quantum-magic', difficulty: 'hard' }, ['loops', 'lists']);
  assert.equal(invalid.valid, false);

  const next = selectNextQuestion({
    pool: [
      { id: '1', conceptSlug: 'variables', difficulty: 'easy', isInitial: true, initialOrder: 1 },
      { id: '2', conceptSlug: 'loops', difficulty: 'medium', isInitial: false },
      { id: '3', conceptSlug: 'loops', difficulty: 'hard', isInitial: false },
    ],
    answered: [
      { questionId: '1', conceptSlug: 'variables', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'x1', conceptSlug: 'a', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'x2', conceptSlug: 'b', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'x3', conceptSlug: 'c', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'x4', conceptSlug: 'd', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
    ],
  });
  assert.equal(next.chosenDifficulty, 'medium');
});

test('Mistake Detective detects SQL NULL mistake and uses cautious language', () => {
  const m = analyzeMistake({
    language: 'sql',
    code: 'SELECT * FROM passengers WHERE ticket_code = NULL;',
    isCorrect: false,
  });
  assert.ok(m);
  assert.equal(m.category, 'Concept misunderstanding');
  assert.match(m.explanation, /suggests/i);
});

test('Catalogs contain >=100 skills across >=10 categories, >=100 courses, and Python/SQL content', () => {
  assert.ok(SKILLS_CATALOG.length >= 100, `Expected >=100 skills, got ${SKILLS_CATALOG.length}`);
  assert.ok(SKILL_CATEGORIES.length >= 10, `Expected >=10 categories, got ${SKILL_CATEGORIES.length}`);
  for (const cat of SKILL_CATEGORIES) {
    assert.ok(SKILLS_CATALOG.some((s) => s.category === cat), `Missing category ${cat}`);
  }
  assert.ok(COURSES_CATALOG.length >= 100, `Expected >=100 courses, got ${COURSES_CATALOG.length}`);

  const pyInit = QUESTIONS_DATA.filter((q) => q.skillSlug === 'python' && q.isInitial);
  const sqlInit = QUESTIONS_DATA.filter((q) => q.skillSlug === 'sql' && q.isInitial);
  assert.equal(pyInit.length, 5);
  assert.equal(sqlInit.length, 5);

  const pyMissions = MISSIONS_DATA.filter((m) => m.skillSlug === 'python' && !m.comingSoon);
  const sqlMissions = MISSIONS_DATA.filter((m) => m.skillSlug === 'sql' && !m.comingSoon);
  assert.equal(pyMissions.length, 5);
  assert.equal(sqlMissions.length, 5);
});

test('SQL engine executes read-only SELECT and blocks mutations', async () => {
  const blocked = validateReadOnlySql('DROP TABLE passengers;');
  assert.equal(blocked.valid, false);

  const multi = validateReadOnlySql('SELECT 1; SELECT 2;');
  assert.equal(multi.valid, false);

  const res = await executeReadOnlySql(
    'CREATE TABLE t (id INTEGER, name TEXT); INSERT INTO t VALUES (1, "Nova"), (2, NULL);',
    'SELECT id FROM t WHERE name IS NULL;'
  );
  assert.equal(res.success, true);
  assert.deepEqual(res.columns, ['id']);
  assert.deepEqual(res.rows, [[2]]);
});

test('Express backend exposes /api/health and rejects unauthenticated requests', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const healthResp = await fetch(`${base}/api/health`);
    assert.equal(healthResp.status, 200);
    const healthJson = (await healthResp.json()) as { status: string };
    assert.equal(healthJson.status, 'ok');

    const aiResp = await fetch(`${base}/api/ai/mentor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skillSlug: 'python' }),
    });
    assert.equal(aiResp.status, 401);

    const adminResp = await fetch(`${base}/api/admin/overview`);
    assert.equal(adminResp.status, 401);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
