import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

import { executePython } from '../shared/pythonEngine.ts';
import { selectNextQuestion } from '../shared/adaptiveEngine.ts';
import { executeReadOnlySql, validateReadOnlySql } from '../backend/src/engines/sqlEngine.ts';
import { createApp } from '../backend/src/app.ts';
import { sanitizeReportSnapshot } from '../backend/src/routes/reports.ts';

test('Adaptive difficulty uses correctness, hints, and self-reported confidence transparently', () => {
  const pool = [
    { id: 'q1', conceptSlug: 'loops', difficulty: 'easy' as const, isInitial: false },
    { id: 'q2', conceptSlug: 'lists', difficulty: 'medium' as const, isInitial: false },
    { id: 'q3', conceptSlug: 'functions', difficulty: 'hard' as const, isInitial: false },
  ];

  // Correct + 0 hints + high confidence => escalate easy -> medium
  const esc = selectNextQuestion({
    pool,
    answered: [
      { questionId: 'a1', conceptSlug: 'v', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a2', conceptSlug: 'w', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a3', conceptSlug: 'x', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a4', conceptSlug: 'y', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a5', conceptSlug: 'z', difficulty: 'easy', isCorrect: true, hintsUsed: 0, confidenceRating: 5 },
    ],
  });
  assert.equal(esc.chosenDifficulty, 'medium');
  assert.match(esc.reason, /confidence 5\/5/i);

  // Correct + 0 hints + low confidence => reinforce same difficulty
  const reinforce = selectNextQuestion({
    pool,
    answered: [
      { questionId: 'a1', conceptSlug: 'v', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a2', conceptSlug: 'w', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a3', conceptSlug: 'x', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a4', conceptSlug: 'y', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a5', conceptSlug: 'z', difficulty: 'easy', isCorrect: true, hintsUsed: 0, confidenceRating: 2 },
    ],
  });
  assert.equal(reinforce.chosenDifficulty, 'easy');
  assert.match(reinforce.reason, /low self-reported confidence/i);

  // Incorrect + high confidence => targeted review
  const review = selectNextQuestion({
    pool,
    answered: [
      { questionId: 'a1', conceptSlug: 'v', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a2', conceptSlug: 'w', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a3', conceptSlug: 'x', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a4', conceptSlug: 'y', difficulty: 'easy', isCorrect: true, hintsUsed: 0 },
      { questionId: 'a5', conceptSlug: 'loops', difficulty: 'medium', isCorrect: false, hintsUsed: 0, confidenceRating: 5 },
    ],
  });
  assert.equal(review.chosenDifficulty, 'easy');
  assert.match(review.reason, /high confidence/i);
});

test('Code execution emits real branch traces, accurate errorLine, and blocks SQL writes', async () => {
  const demo = executePython(
    [
      'scores = [18, 0, 24, 30]',
      'total = 0',
      'for s in scores:',
      '    if s > 0:',
      '        total += s',
      'print("Total:", total)',
    ].join('\n')
  );
  assert.equal(demo.supported, true);
  assert.equal(demo.success, true);
  assert.deepEqual(demo.output, ['Total: 72']);
  assert.ok(demo.steps.some((s) => s.branchTaken === true));
  assert.ok(demo.steps.some((s) => s.branchTaken === false));

  const zeroDiv = executePython('a = 10\nb = 0\nprint(a / b)');
  assert.equal(zeroDiv.success, false);
  assert.equal(zeroDiv.errorLine, 3);
  assert.match(zeroDiv.error ?? '', /ZeroDivisionError/i);

  const badSql = validateReadOnlySql('DELETE FROM passengers WHERE id = 1;');
  assert.equal(badSql.valid, false);
  const okSql = await executeReadOnlySql(
    'CREATE TABLE items (id INT, qty INT); INSERT INTO items VALUES (1, 5), (2, 10);',
    'WITH high AS (SELECT id FROM items WHERE qty > 6) SELECT id FROM high;'
  );
  assert.equal(okSql.success, true);
  assert.deepEqual(okSql.rows, [[2]]);
});

test('Report snapshot sanitizer strips email and user_id fields', () => {
  const cleaned = sanitizeReportSnapshot({
    displayName: 'Alex',
    email: 'alex@secret.edu',
    user_id: 'uuid-123',
    userId: 'uuid-123',
    skillsAssessed: [],
  });
  assert.equal('email' in cleaned, false);
  assert.equal('user_id' in cleaned, false);
  assert.equal('userId' in cleaned, false);
  assert.equal(cleaned.displayName, 'Alex');
});

test('Auth middleware rejects missing/invalid tokens and server-side sandbox grading works', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const protectedEndpoints: Array<[string, string]> = [
      ['POST', '/api/ai/mentor'],
      ['POST', '/api/assessments/start'],
      ['POST', '/api/assessments/answer'],
      ['POST', '/api/missions/submit'],
      ['POST', '/api/reports'],
      ['POST', '/api/reports/fake-id/revoke'],
      ['DELETE', '/api/account'],
      ['GET', '/api/admin/overview'],
    ];

    for (const [method, endpoint] of protectedEndpoints) {
      const r = await fetch(`${base}${endpoint}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'GET' || method === 'DELETE' ? undefined : '{}',
      });
      assert.equal(r.status, 401, `${method} ${endpoint} should require Bearer token`);
    }

    // Unknown public report fails safely (404 or 503 when DB unconfigured)
    const unknownRep = await fetch(`${base}/api/reports/nonexistent-token`);
    assert.ok([404, 503].includes(unknownRep.status));

    // Server-side sandbox assessment grading (no keys shipped to browser)
    const gradeQ = await fetch(`${base}/api/sandbox/assessments/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: 'py-q1', submittedAnswer: '15', conceptSlug: 'variables' }),
    });
    assert.equal(gradeQ.status, 200);
    const gradeQJson = (await gradeQ.json()) as { isCorrect: boolean };
    assert.equal(gradeQJson.isCorrect, true);

    // Server-side sandbox Python mission grading
    const gradePy = await fetch(`${base}/api/sandbox/missions/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        missionId: 'py-m1',
        code: 'def count_working(cells):\n    return len([c for c in cells if c > 0])',
        isWhatIf: false,
      }),
    });
    assert.equal(gradePy.status, 200);
    const gradePyJson = (await gradePy.json()) as { passed: boolean; feedback: { isFallback: boolean } };
    assert.equal(gradePyJson.passed, true);
    assert.equal(gradePyJson.feedback.isFallback, true);

    // Server-side sandbox SQL mission grading
    const gradeSql = await fetch(`${base}/api/sandbox/missions/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        missionId: 'sql-m1',
        code: 'SELECT id, name, cabin FROM passengers WHERE ticket_code IS NULL ORDER BY id ASC;',
        isWhatIf: false,
      }),
    });
    assert.equal(gradeSql.status, 200);
    const gradeSqlJson = (await gradeSql.json()) as { passed: boolean };
    assert.equal(gradeSqlJson.passed, true);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Production dist/ bundle contains zero answer keys, hidden test harnesses, or server secrets', () => {
  const distDir = path.resolve(process.cwd(), 'dist');
  assert.ok(fs.existsSync(distDir), 'dist/ must exist before running bundle security scan');

  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else files.push(full);
    }
  };
  walk(distDir);

  assert.equal(
    files.some((f) => /localSandboxGrader|authoritativeContent/i.test(path.basename(f))),
    false,
    'No grader or authoritative content chunk may exist in dist/'
  );

  const forbiddenMarkers = [
    '__VERIFY__:',
    'QUESTION_ANSWER_KEYS',
    'MISSION_TEST_SUITES',
    'SUPABASE_SERVICE_ROLE_KEY',
    'AI_API_KEY',
    'standardExpectedRows',
    'whatIfHarness',
  ];

  for (const file of files) {
    if (!/\.(js|css|html|json|webmanifest)$/i.test(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    for (const marker of forbiddenMarkers) {
      assert.equal(
        content.includes(marker),
        false,
        `Forbidden secret/answer-key marker "${marker}" found in ${path.relative(distDir, file)}`
      );
    }
  }
});
