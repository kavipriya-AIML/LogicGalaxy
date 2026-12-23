import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { computeSkillMetrics, type MetricAnswerInput } from '../shared/learningMetrics.js';

test('TEST A & B: five registered skills maintain independent sessions, progress, and metrics', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  const answers: MetricAnswerInput[] = [
    // Logical Reasoning: 5 diagnostic + 2 practice answered
    { questionId: 'logic-q1', skillSlug: 'logical-reasoning', conceptSlug: 'ordering', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T10:00:00Z' },
    { questionId: 'logic-q2', skillSlug: 'logical-reasoning', conceptSlug: 'patterns', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T10:01:00Z' },
    { questionId: 'logic-q3', skillSlug: 'logical-reasoning', conceptSlug: 'deduction', difficulty: 'medium', isCorrect: false, hintsUsed: 0, createdAt: '2026-12-19T10:02:00Z' },
    { questionId: 'logic-q4', skillSlug: 'logical-reasoning', conceptSlug: 'constraints', difficulty: 'medium', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T10:03:00Z' },
    { questionId: 'logic-q5', skillSlug: 'logical-reasoning', conceptSlug: 'syllogisms', difficulty: 'hard', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-19T10:04:00Z' },
    { questionId: 'logic-p01', skillSlug: 'logical-reasoning', conceptSlug: 'ordering', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-20T09:00:00Z' },
    { questionId: 'logic-p02', skillSlug: 'logical-reasoning', conceptSlug: 'patterns', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-20T09:01:00Z' },
    // Python: 1 diagnostic started independently
    { questionId: 'py-q1', skillSlug: 'python', conceptSlug: 'variables', difficulty: 'easy', isCorrect: true, hintsUsed: 0, createdAt: '2026-12-20T09:10:00Z' },
  ];

  const lr = computeSkillMetrics({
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
  const py = computeSkillMetrics({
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
  const comm = computeSkillMetrics({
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

  // Switching to Python NEVER resets or overwrites Logical Reasoning
  assert.equal(lr.diagnosticCompleted, true);
  assert.equal(lr.practiceUniqueAnswered, 2);
  assert.equal(lr.practiceRemaining, 48);
  assert.equal(py.diagnosticAnsweredCount, 1);
  assert.equal(py.practiceUniqueAnswered, 0);
  assert.equal(comm.totalAnswered, 0);
  assert.equal(comm.estimatedLevel, 'More Evidence Needed');
  assert.equal(comm.estimatedProficiencyPct, null);
});

test('TEST C & D: Escape / fullscreen exit pauses, saves, and returns to /dashboard WITHOUT calling signOut or redirecting to /login', () => {
  const assessmentSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'),
    'utf8'
  );
  const monitorSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useFocusMonitor.ts'),
    'utf8'
  );
  const preflightSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/assessment/AssessmentPreflightModal.tsx'),
    'utf8'
  );

  // AssessmentPage must NEVER call signOut() or redirect to /login on fullscreen exit
  assert.equal(assessmentSrc.includes('await signOut('), false);
  assert.equal(assessmentSrc.includes("navigate('/login'"), false);
  assert.ok(assessmentSrc.includes("setStatus('paused')"));
  assert.ok(assessmentSrc.includes('Assessment paused because you exited fullscreen. Your progress has been saved.'));
  assert.ok(assessmentSrc.includes("navigate('/dashboard', { replace: true, state: { pausedAssessment } })"));
  assert.ok(assessmentSrc.includes('suppressInterrupts'));
  assert.ok(assessmentSrc.includes("reviewOnlyParam"));

  // Focus monitor keeps camera separate, stops tracks cleanly, and supports suppressing intentional switches
  assert.ok(monitorSrc.includes('suppressInterrupts'));
  assert.ok(monitorSrc.includes('stopAllCameraTracks'));
  assert.equal(monitorSrc.includes('signOut'), false);

  // Preflight accurately describes pause-and-return-to-Dashboard policy
  assert.ok(preflightSrc.includes('return me to the Dashboard'));
  assert.ok(preflightSrc.includes('stay\n              signed in') || preflightSrc.includes('stay signed in'));
});

test('TEST E & F: Webcam remains optional, video-only, and never forces logout on denial', () => {
  const preflightSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/assessment/AssessmentPreflightModal.tsx'),
    'utf8'
  );
  const cameraUtilsSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/cameraDevices.ts'),
    'utf8'
  );
  assert.ok(preflightSrc.includes('buildCameraConstraints'));
  assert.ok(cameraUtilsSrc.includes('audio: false'));
  assert.ok(preflightSrc.includes('Standard Accessible Mode'));
  assert.equal(preflightSrc.includes('signOut'), false);
});

test('TEST G: Explicit manual Sign Out still lives on Navbar and routes to /login', () => {
  const navSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf8');
  assert.ok(navSrc.includes('await signOut()'));
  assert.ok(navSrc.includes("navigate('/login', { replace: true })"));
});

test('TEST H: Skill Switcher, independent SkillCards, Dashboard paused banner, and neutral Session History exist', () => {
  const assessmentSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'), 'utf8');
  const cardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/SkillCard.tsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DashboardPage.tsx'), 'utf8');
  const histSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AssessmentSessionHistory.tsx'), 'utf8');

  assert.ok(assessmentSrc.includes('Select Skill'));
  assert.ok(assessmentSrc.includes('handleSwitchSkill'));

  assert.ok(cardSrc.includes('Start Initial Assessment'));
  assert.ok(cardSrc.includes('Continue Assessment'));
  assert.ok(cardSrc.includes('Start 50 Practice Questions'));
  assert.ok(cardSrc.includes('Continue Practice'));
  assert.ok(cardSrc.includes('View Progress'));
  assert.ok(cardSrc.includes('Review Answers'));
  assert.ok(cardSrc.includes('Last practiced'));
  assert.ok(cardSrc.includes('Not Started'));
  assert.ok(cardSrc.includes('In Progress'));
  assert.ok(cardSrc.includes('Paused'));
  assert.ok(cardSrc.includes('Completed'));

  assert.ok(dashSrc.includes('Continue Assessment'));
  assert.ok(dashSrc.includes('Choose Another Skill'));
  assert.ok(dashSrc.includes('Back to Dashboard'));
  assert.ok(dashSrc.includes('Retry Save'));
  assert.ok(dashSrc.includes('my-skills-section'));

  assert.ok(histSrc.includes('Paused'));
  assert.ok(histSrc.includes('ID {sess.id.slice(0, 8)}'));
  assert.equal(/cheater|cheating confirmed|failed test/i.test(histSrc), false);
});
