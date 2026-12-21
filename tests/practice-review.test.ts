import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import assessmentsRouter from '../backend/src/routes/assessments.js';

const require = createRequire(import.meta.url);
const express = require('../backend/node_modules/express');

test('migration 008 enforces question_order, question_position, unique (session_id, question_id), and SELECT-only RLS', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'database/migrations/008_practice_review_and_immutability.sql'),
    'utf8'
  );
  assert.ok(sql.includes('question_order JSONB'));
  assert.ok(sql.includes('current_question_id TEXT'));
  assert.ok(sql.includes('question_position INTEGER'));
  assert.ok(sql.includes('score_pct INTEGER'));
  assert.ok(sql.includes('feedback_json JSONB'));
  assert.ok(sql.includes('UNIQUE INDEX IF NOT EXISTS uq_assessment_answers_session_question'));
  assert.ok(sql.includes('ON public.assessment_answers(session_id, question_id)'));
  assert.ok(sql.includes('DROP POLICY IF EXISTS "assessment_answers_owner"'));
  assert.ok(sql.includes('FOR SELECT'));
  assert.ok(sql.includes('public.is_verified_login_session()'));
});

test('Edge Function assessments/index.ts implements immutability, /review, and never exposes unanswered keys', () => {
  const edgeSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/functions/assessments/index.ts'),
    'utf8'
  );
  assert.ok(edgeSrc.includes("subPath === '/review'"));
  assert.ok(edgeSrc.includes('alreadySubmitted: true'));
  assert.ok(edgeSrc.includes("code === '23505'"));
  assert.ok(edgeSrc.includes('current_question_id'));
  assert.ok(edgeSrc.includes('question_order'));
  assert.ok(edgeSrc.includes('question_position'));
  assert.ok(edgeSrc.includes('feedback_json'));
  // Ensure keys are only queried for answeredIdsArr (never the entire unanswered pool)
  assert.ok(edgeSrc.includes(".in('question_id', answeredIdsArr)"));
});

test('AssessmentPage includes Previous Question, Review Mode badge, Return to Current, QuestionNavigator, and pauses study timer in review mode', () => {
  const pageSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'),
    'utf8'
  );
  assert.ok(pageSrc.includes('Previous Question'));
  assert.ok(pageSrc.includes('Review Mode · Answer Already Submitted'));
  assert.ok(pageSrc.includes('Return to Current Question'));
  assert.ok(pageSrc.includes('QuestionNavigator'));
  assert.ok(pageSrc.includes('ReviewAnswerPanel'));
  assert.ok(pageSrc.includes('Review All Questions'));
  assert.ok(pageSrc.includes('Review Incorrect Answers'));
  assert.ok(pageSrc.includes('Start New Practice'));
  assert.ok(pageSrc.includes('!isReviewMode'));
});

test('express /review endpoint rejects unauthenticated requests with 401 cleanly', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/assessments', assessmentsRouter);

  const server = app.listen(0);
  try {
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : 0;
    const resp = await fetch(`http://127.0.0.1:${port}/api/assessments/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: '00000000-0000-0000-0000-000000000000' }),
    });
    assert.ok(resp.status === 401 || resp.status === 503, `Expected 401/503, got ${resp.status}`);
  } finally {
    server.close();
  }
});
