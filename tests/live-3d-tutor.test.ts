import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
  buildUnsupportedTopicReply,
  findBestGuidedLesson,
  GUIDED_LESSONS,
} from '../shared/guidedLessons.js';
import { buildBilingualGuidedTutorResponse } from '../shared/bilingualTutor.js';
import { GuidedLessonTutorProvider } from '../backend/src/ai/tutorProvider.js';
import { validateVisualizationData } from '../src/components/assessment/visualizationValidator.js';
import aiRouter from '../backend/src/routes/ai.js';

const require = createRequire(import.meta.url);
const express = require('../backend/node_modules/express');

test('all 16 built-in Guided Lessons have en/ta/tanglish content and valid skill-specific visuals', () => {
  assert.equal(GUIDED_LESSONS.length, 16);

  const ids = new Set<string>();
  for (const lesson of GUIDED_LESSONS) {
    assert.equal(ids.has(lesson.id), false, `Duplicate lesson id: ${lesson.id}`);
    ids.add(lesson.id);

    const visual = lesson.buildVisual();
    assert.equal(
      validateVisualizationData(visual.type, visual.data).valid,
      true,
      `Invalid visual for ${lesson.id}`
    );
    assert.ok(visual.accessibleDescription.length > 10);

    if (lesson.skillSlug === 'python') {
      assert.ok(visual.codeTrace, 'Python lesson must include a real executePython trace');
      assert.equal(visual.codeTrace!.finalOutput.length, 3);
      assert.ok(visual.codeTrace!.finalOutput[2].includes('total = 3'));
    }

    for (const lang of ['en', 'ta', 'tanglish'] as const) {
      const c = lesson.content[lang];
      assert.ok(c.conceptSummary.length > 15, `${lesson.id}/${lang} conceptSummary`);
      assert.ok(c.workedExample.length > 10, `${lesson.id}/${lang} workedExample`);
      assert.ok(c.commonMistakes.length >= 2, `${lesson.id}/${lang} commonMistakes`);
      assert.ok(c.steps.length >= 3, `${lesson.id}/${lang} steps`);
      assert.ok(c.practiceHint.length > 10, `${lesson.id}/${lang} practiceHint`);
      assert.ok(c.understandingCheck.length > 8, `${lesson.id}/${lang} understandingCheck`);
      assert.ok(c.followUpSuggestions.length >= 2, `${lesson.id}/${lang} followUpSuggestions`);
    }
  }
});

test('unsupported topic replies honestly and offers related available lessons', () => {
  const res = buildBilingualGuidedTutorResponse({
    skillSlug: 'general',
    skillName: 'LogicGalaxy',
    mode: 'general',
    languageMode: 'en',
    userMessage: 'Explain quantum thermodynamics astrophysics equations',
  });
  assert.equal(res.source, 'guided-lesson');
  assert.equal(res.isFallback, true);
  assert.match(res.modelLabel, /Guided Lesson/i);
  assert.match(res.reply, /do not have a built-in Guided Lesson/i);
  assert.ok(res.steps.length >= 3);

  const direct = buildUnsupportedTopicReply('cooking pasta', 'ta');
  assert.match(direct.reply, /built-in Guided Lesson இல்லை/);
  assert.ok(findBestGuidedLesson('python', 'Python loop epdi work aguthu?')?.skillSlug === 'python');
});

test('completed practice walkthrough includes submittedAnswer without modifying it; active diagnostic stays non-spoiler', () => {
  const reviewRes = buildBilingualGuidedTutorResponse({
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    questionId: 'logic-q1',
    conceptSlug: 'ordering',
    scenario: 'Dev before Anu.',
    prompt: 'Which order works?',
    mode: 'practice',
    isAnswered: true,
    submittedAnswer: 'Anu → Dev',
    availableExplanation: 'Dev must come before Anu, so Dev → Anu is required.',
    languageMode: 'en',
    userMessage: 'Explain why my answer was wrong',
  });
  assert.equal(reviewRes.source, 'guided-lesson');
  assert.match(reviewRes.reply, /already submitted and locked/i);
  assert.ok(reviewRes.reply.includes('Anu → Dev'));

  const scoredRes = buildBilingualGuidedTutorResponse({
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    questionId: 'logic-q1',
    conceptSlug: 'ordering',
    scenario: 'Dev before Anu.',
    prompt: 'Which order works?',
    mode: 'initial',
    isAnswered: false,
    submittedAnswer: 'SHOULD_NOT_LEAK',
    availableExplanation: 'SECRET_EXPLANATION_MUST_NOT_LEAK',
    languageMode: 'en',
    userMessage: 'Give me the answer please',
  });
  assert.equal(scoredRes.reply.includes('SECRET_EXPLANATION_MUST_NOT_LEAK'), false);
  assert.match(scoredRes.policyNote, /conceptual help only/i);
});

test('GuidedLessonTutorProvider labels itself honestly and /api/ai/tutor/status requires auth', async () => {
  const provider = new GuidedLessonTutorProvider();
  const out = await provider.answerDoubt({
    skillSlug: 'active-listening',
    skillName: 'Active Listening',
    mode: 'general',
    languageMode: 'en',
    userMessage: 'Explain active listening',
  });
  assert.equal(out.source, 'guided-lesson');
  assert.equal(out.isFallback, true);
  assert.match(out.modelLabel, /Guided Lesson/);

  const app = express();
  app.use(express.json());
  app.use('/api/ai', aiRouter);
  const server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  try {
    const r = await fetch(`http://127.0.0.1:${port}/api/ai/tutor/status`);
    assert.equal(r.status, 401);
  } finally {
    server.close();
  }
});

test('Unified LiveTutorClassroom is shared by AITutorDrawer and LiveTutorPage with question context, scroll preservation, and no cartoon popup', () => {
  const teacherSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/scenes/LiveTutorTeacher3D.tsx'), 'utf8');
  const classroomSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/LiveTutorClassroom.tsx'), 'utf8');
  const drawerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/AITutorDrawer.tsx'), 'utf8');
  const launcherSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/GlobalTutorLauncher.tsx'), 'utf8');
  const pageSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LiveTutorPage.tsx'), 'utf8');
  const assessSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DashboardPage.tsx'), 'utf8');
  const navSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Navbar.tsx'), 'utf8');
  const migSrc = fs.readFileSync(path.resolve(process.cwd(), 'database/migrations/011_tutor_progress.sql'), 'utf8');
  const boardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/TutorVisualBoard.tsx'), 'utf8');
  const docsSrc = fs.readFileSync(path.resolve(process.cwd(), 'docs/LIVE_TUTOR_SETUP.md'), 'utf8');

  assert.ok(teacherSrc.includes('WebGLErrorBoundary'));
  assert.ok(teacherSrc.includes('lowGraphics'));
  assert.ok(teacherSrc.includes('reducedMotion'));
  assert.ok(teacherSrc.includes('RobotTeacherRig'));

  // Unified component wiring: BOTH entry points wrap LiveTutorClassroom
  assert.ok(drawerSrc.includes('LiveTutorClassroom'));
  assert.ok(drawerSrc.includes('variant="overlay"'));
  assert.ok(pageSrc.includes('LiveTutorClassroom'));
  assert.ok(pageSrc.includes('variant="page"'));

  // Old cartoon / human avatar popup UI must NOT exist in AITutorDrawer or LiveTutorClassroom
  assert.equal(drawerSrc.includes('TutorAvatar'), false);
  assert.equal(drawerSrc.includes("avatarMode === 'human'"), false);
  assert.equal(classroomSrc.includes('TutorAvatar'), false);
  assert.equal(classroomSrc.includes("avatarMode === 'human'"), false);

  // Scroll preservation & Escape close handling in overlay shell
  assert.ok(drawerSrc.includes('window.scrollY'));
  assert.ok(drawerSrc.includes('window.scrollTo'));
  assert.ok(drawerSrc.includes("e.key === 'Escape'"));
  assert.ok(drawerSrc.includes('onClose()'));

  // Hide floating button on /live-tutor
  assert.ok(launcherSrc.includes("'/live-tutor'"));

  // Classroom feature checks
  assert.ok(classroomSrc.includes('LiveTutorTeacher3D'));
  assert.ok(classroomSrc.includes('TutorVisualBoard'));
  assert.ok(classroomSrc.includes('Speak Explanation'));
  assert.ok(classroomSrc.includes('Explain in Tamil'));
  assert.ok(classroomSrc.includes('Explain in English'));
  assert.ok(classroomSrc.includes('Explain Simply'));
  assert.ok(classroomSrc.includes('Show a Visual Example'));
  assert.ok(classroomSrc.includes('Show Another Scenario'));
  assert.ok(classroomSrc.includes('Give a Hint'));
  assert.ok(classroomSrc.includes('Check My Understanding'));
  assert.ok(classroomSrc.includes('Explain My Mistake'));
  assert.ok(classroomSrc.includes('Local demo mode'));
  assert.ok(classroomSrc.includes('Pitch'));
  assert.ok(classroomSrc.includes('New Chat'));
  assert.ok(classroomSrc.includes('ta-IN'));
  assert.ok(classroomSrc.includes('online service'));

  assert.ok(boardSrc.includes('Concept Summary'));
  assert.ok(boardSrc.includes('Common Mistakes to Watch For'));
  assert.ok(boardSrc.includes('Check Your Understanding'));

  assert.ok(assessSrc.includes('Ask AI Tutor'));
  assert.ok(assessSrc.includes('questionNumber:'));
  assert.ok(assessSrc.includes('totalQuestions:'));
  assert.ok(assessSrc.includes('submittedAnswer: isReviewMode ? activeReviewItem?.submittedAnswer'));
  assert.ok(assessSrc.includes('availableExplanation: isReviewMode ? activeReviewItem?.explanation'));

  assert.ok(dashSrc.includes('Start Live Tutor'));
  assert.ok(dashSrc.includes('Continue Last Lesson'));
  assert.ok(dashSrc.includes('Sessions Completed'));
  assert.ok(dashSrc.includes('Language Preference'));

  assert.ok(navSrc.includes("'/live-tutor'"));
  assert.ok(migSrc.includes('CREATE TABLE IF NOT EXISTS public.tutor_progress'));
  assert.ok(migSrc.includes('ENABLE ROW LEVEL SECURITY'));
  assert.ok(migSrc.includes('public.is_verified_login_session()'));
  assert.ok(docsSrc.includes('qwen3:4b'));
  assert.ok(docsSrc.includes('hosting costs'));
});
