import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import aiRouter from '../backend/src/routes/ai.js';
import assessmentsRouter from '../backend/src/routes/assessments.js';

const require = createRequire(import.meta.url);
const express = require('../backend/node_modules/express');

test('migration 009 adds skill archive columns, interrupted session status, and RLS-locked focus events table', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'database/migrations/009_skills_archive_focus_history_tutor.sql'),
    'utf8'
  );
  assert.ok(sql.includes('is_archived BOOLEAN NOT NULL DEFAULT FALSE'));
  assert.ok(sql.includes('archived_at TIMESTAMPTZ'));
  assert.ok(sql.includes("CHECK (focus_mode IN ('standard', 'fullscreen', 'fullscreen_camera'))"));
  assert.ok(sql.includes("'interrupted'"));
  assert.ok(sql.includes('assisted_by_tutor'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.assessment_focus_events'));
  assert.ok(sql.includes('ENABLE ROW LEVEL SECURITY'));
  assert.ok(sql.includes('public.is_verified_login_session()'));
});

test('Smart Auth preserves Clerk password recovery and displays interruption notices', () => {
  const loginSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LoginPage.tsx'), 'utf8');
  const forgotSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ForgotPasswordPage.tsx'), 'utf8');
  assert.ok(loginSrc.includes('lg_interruption_notice'));
  assert.ok(loginSrc.includes("dashboard.profile.onboardingCompleted ? '/dashboard' : '/onboarding'"));
  assert.ok(loginSrc.includes('signIn.password('));
  assert.equal(loginSrc.includes('signIn.emailCode.sendCode'), false);
  assert.ok(forgotSrc.includes('resetPasswordEmailCode'));
  assert.ok(forgotSrc.includes('SupabaseForgotPasswordView'));
});

test('My Skills, Add Skill modal, and archive/restore preserve historical evidence', () => {
  const addModal = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AddSkillModal.tsx'), 'utf8');
  const mySkills = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/MySkillsPage.tsx'), 'utf8');
  const dataSvc = fs.readFileSync(path.resolve(process.cwd(), 'src/services/dataService.ts'), 'utf8');
  assert.ok(addModal.includes('Registered'));
  assert.ok(addModal.includes('Will Restore'));
  assert.ok(mySkills.includes('archiveTrackedSkill'));
  assert.ok(mySkills.includes('restoreTrackedSkill'));
  assert.ok(mySkills.includes('More Evidence Needed'));
  assert.ok(dataSvc.includes('is_archived: true'));
  assert.ok(dataSvc.includes('is_archived: false'));
});

test('Fullscreen preflight and webcam monitor respect consent, video-only, no biometrics, and cleanup', () => {
  const preflight = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/assessment/AssessmentPreflightModal.tsx'),
    'utf8'
  );
  const monitor = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useFocusMonitor.ts'),
    'utf8'
  );
  const cameraUtils = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/cameraDevices.ts'),
    'utf8'
  );
  assert.ok(preflight.includes('Prepare for Your Assessment'));
  assert.ok(preflight.includes('I agree to enter fullscreen during this assessment.'));
  assert.ok(preflight.includes('buildCameraConstraints'));
  assert.ok(cameraUtils.includes('audio: false'));
  assert.ok(preflight.includes('Standard Accessible Mode'));
  assert.ok(/no facial recognition/i.test(preflight));

  assert.ok(monitor.includes('fullscreenchange'));
  assert.ok(monitor.includes('visibilitychange'));
  assert.ok(monitor.includes('pagehide'));
  assert.ok(monitor.includes('stopAllCameraTracks'));
  // Never store frames or call external upload endpoints from focus monitor
  assert.equal(monitor.includes('fetch('), false);
});

test('AI Tutor Edge Function and UI enforce honest fallback labeling, voice controls, and non-spoiler policy', () => {
  const tutorEdge = fs.readFileSync(
    path.resolve(process.cwd(), 'supabase/functions/ai-tutor/index.ts'),
    'utf8'
  );
  const tutorDrawer = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/tutor/AITutorDrawer.tsx'),
    'utf8'
  );
  const classroom = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/tutor/LiveTutorClassroom.tsx'),
    'utf8'
  );
  assert.equal(tutorEdge.includes('question_answer_keys'), false);
  assert.ok(tutorEdge.includes('checkRateLimit'));
  assert.ok(tutorEdge.includes('Guided Tutor (Rule-Based'));
  assert.ok(tutorEdge.includes('NEVER reveal the final answer'));

  assert.ok(tutorDrawer.includes('LiveTutorClassroom'));
  assert.ok(classroom.includes('LogicGalaxy AI Tutor'));
  assert.ok(classroom.includes('speechSynthesis'));
  assert.ok(classroom.includes('LiveTutorTeacher3D'));
  assert.ok(classroom.includes('TutorVisualBoard'));
  assert.ok(classroom.includes('Microphone Consent'));
  assert.ok(classroom.includes('Start Listening'));
});

test('Express /api/ai/tutor and /api/assessments/interrupt reject unauthenticated requests', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/ai', aiRouter);
  app.use('/api/assessments', assessmentsRouter);
  const server = app.listen(0);
  try {
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : 0;
    const r1 = await fetch(`http://127.0.0.1:${port}/api/ai/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skillSlug: 'python', skillName: 'Python', userMessage: 'Help' }),
    });
    assert.ok(r1.status === 401 || r1.status === 503);
    const r2 = await fetch(`http://127.0.0.1:${port}/api/assessments/interrupt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: '00000000-0000-0000-0000-000000000000' }),
    });
    assert.ok(r2.status === 401 || r2.status === 503);
  } finally {
    server.close();
  }
});
