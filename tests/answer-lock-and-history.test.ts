import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('migration 013 permanently locks assessment_answers against UPDATE/DELETE and adds assessment_ended/paused events', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'database/migrations/013_permanent_answer_lock_and_end_event.sql'),
    'utf8'
  );
  assert.ok(sql.includes('CREATE OR REPLACE FUNCTION public.prevent_assessment_answer_mutation()'));
  assert.ok(sql.includes('BEFORE UPDATE OR DELETE ON public.assessment_answers'));
  assert.ok(sql.includes("RAISE EXCEPTION 'Submitted assessment answers are permanently locked"));
  assert.ok(sql.includes("'assessment_paused'"));
  assert.ok(sql.includes("'assessment_ended'"));
  assert.ok(sql.includes("'ended'"));
});

test('interactive Mistakes mode links are removed from Dashboard, SkillCard, SkillDetailPage, and AssessmentPage', () => {
  const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DashboardPage.tsx'), 'utf8');
  const cardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SkillCard.tsx'), 'utf8');
  const detailSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/SkillDetailPage.tsx'), 'utf8');
  const assessSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'), 'utf8');

  assert.equal(dashSrc.includes('?mode=mistakes'), false);
  assert.equal(cardSrc.includes('?mode=mistakes'), false);
  assert.equal(detailSrc.includes('?mode=mistakes'), false);
  assert.equal(assessSrc.includes("beginSession('mistakes'"), false);

  // Replaced with read-only Answer History / Review Results links & redirect
  assert.ok(dashSrc.includes('/answer-history?skill='));
  assert.ok(cardSrc.includes('/answer-history?skill='));
  assert.ok(detailSrc.includes('/answer-history?skill='));
  assert.ok(assessSrc.includes('/answer-history?skill='));
  assert.ok(assessSrc.includes("initialModeParam === 'mistakes'"));
});

test('AnswerHistoryPage is strictly read-only with Previous/Next, filters, and Ask AI Tutor (zero Submit/Edit buttons)', () => {
  const histSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AnswerHistoryPage.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  assert.ok(appSrc.includes('path="/answer-history"'));
  assert.ok(histSrc.includes('Read-Only · Locked Results'));
  assert.ok(histSrc.includes('Original Submitted Answer'));
  assert.ok(histSrc.includes('Correct Answer / Target'));
  assert.ok(histSrc.includes('Explanation'));
  assert.ok(histSrc.includes('Previous'));
  assert.ok(histSrc.includes('Next'));
  assert.ok(histSrc.includes('Ask AI Tutor'));
  assert.ok(histSrc.includes('Filter by skill'));
  assert.ok(histSrc.includes('Filter by date range'));

  // Zero interactive submit/edit/change controls allowed
  assert.equal(/>Submit Answer</.test(histSrc), false);
  assert.equal(/>Edit Answer</.test(histSrc), false);
  assert.equal(/>Change Answer</.test(histSrc), false);
  assert.equal(histSrc.includes('submitAssessmentAnswer'), false);
});

test('phone confirmation end flow, backend /interrupt end action, ProgressGraph metrics, and Session Event Log are wired', () => {
  const assessSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'), 'utf8');
  const backendSrc = fs.readFileSync(path.resolve(process.cwd(), 'backend/src/routes/assessments.ts'), 'utf8');
  const edgeSrc = fs.readFileSync(path.resolve(process.cwd(), 'supabase/functions/assessments/index.ts'), 'utf8');
  const graphSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ProgressGraph.tsx'), 'utf8');
  const sessionHistSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AssessmentSessionHistory.tsx'), 'utf8');

  // Phone confirmation flow saves answers, logs assessment_ended, keeps user signed in
  assert.ok(assessSrc.includes('Possible Phone Detected'));
  assert.ok(assessSrc.includes('Face Visible'));
  assert.ok(assessSrc.includes('Face Outside Camera View'));
  assert.ok(assessSrc.includes('Detection Unavailable'));
  assert.ok(assessSrc.includes('Camera Active'));
  assert.ok(assessSrc.includes("'assessment_ended'"));
  assert.equal(assessSrc.includes('signOut('), false);

  // Backend & Edge Function support action: 'end' | 'pause'
  assert.ok(backendSrc.includes("req.body?.action === 'end'"));
  assert.ok(backendSrc.includes("'assessment_ended'"));
  assert.ok(edgeSrc.includes("body.action === 'end'"));
  assert.ok(edgeSrc.includes("'assessment_ended'"));

  // ProgressGraph displays real metrics + daily performance + skill/date filters
  assert.ok(graphSrc.includes('Daily Performance (Correct vs Incorrect)'));
  assert.ok(graphSrc.includes('Filter dashboard graphs by skill'));
  assert.ok(graphSrc.includes('Date filter'));
  assert.ok(graphSrc.includes('Study Time'));
  assert.ok(graphSrc.includes('Answer History'));

  // Session & Event history displays uncertain observation badges & expandable detailed log
  assert.ok(sessionHistSrc.includes('Detailed Assessment Event Log'));
  assert.ok(sessionHistSrc.includes('Uncertain'));
  assert.ok(sessionHistSrc.includes('Ended'));
  assert.ok(sessionHistSrc.includes('Paused'));
});
