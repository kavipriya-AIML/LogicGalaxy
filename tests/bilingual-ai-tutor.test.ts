import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
  buildBilingualGuidedTutorResponse,
  detectTutorLanguage,
  resolveTutorLanguage,
} from '../shared/bilingualTutor.js';
import {
  computeEffectiveRate,
  getPreviewSampleText,
  inspectVoiceCapabilities,
  pickBestVoiceForLanguage,
} from '../src/utils/tutorVoice.js';
import { validateVisualizationData } from '../src/components/assessment/visualizationValidator.js';
import aiRouter from '../backend/src/routes/ai.js';

const require = createRequire(import.meta.url);
const express = require('../backend/node_modules/express');

test('language detection accurately distinguishes English, Tamil, and Tanglish', () => {
  assert.equal(detectTutorLanguage('What does this logical reasoning question mean?'), 'en');
  assert.equal(detectTutorLanguage('இந்த கேள்வி என்ன கேட்கிறது?'), 'ta');
  assert.equal(detectTutorLanguage('எனக்கு Python loop புரியல'), 'ta');
  assert.equal(detectTutorLanguage('Indha question enna kekkudhu? Explain pannunga.'), 'tanglish');
  assert.equal(detectTutorLanguage('Python loop epdi work aguthu?'), 'tanglish');
  assert.equal(detectTutorLanguage('Explain SQL joins in Tamil'), 'ta');
  assert.equal(detectTutorLanguage('Explain in Tanglish please'), 'tanglish');
  assert.equal(resolveTutorLanguage('ta', 'Hello'), 'ta');
  assert.equal(resolveTutorLanguage('en', 'வணக்கம்'), 'en');
});

test('bilingual Python tutor preserves identifiers and attaches a REAL executePython trace', () => {
  const res = buildBilingualGuidedTutorResponse({
    skillSlug: 'python',
    skillName: 'Python',
    mode: 'general',
    languageMode: 'auto',
    userMessage: 'Python loop epdi work aguthu?',
  });

  assert.equal(res.resolvedLanguage, 'tanglish');
  assert.equal(res.isFallback, true);
  assert.match(res.modelLabel, /Guided Lesson|Rule-Based/i);
  assert.ok(res.reply.includes('for'), 'Preserves Python `for` keyword');
  assert.ok(res.reply.includes('range('), 'Preserves Python `range(...)` identifier');
  assert.ok(res.visualSpec?.codeTrace, 'Includes real executePython trace');
  assert.ok(res.visualSpec!.codeTrace!.steps.length >= 3, 'Trace has real steps');
  assert.equal(res.visualSpec!.codeTrace!.finalOutput.length, 3, 'Actual loop outputs 3 lines');
  assert.ok(res.visualSpec!.codeTrace!.finalOutput[2].includes('total = 3'), 'Verified real output');
});

test('Tamil and English explanations include validated non-spoiler visuals and honor scored mode', () => {
  const taRes = buildBilingualGuidedTutorResponse({
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    questionId: 'logic-q1',
    conceptSlug: 'ordering',
    scenario: 'Four students present. Dev presents before Anu.',
    prompt: 'Which order satisfies all conditions?',
    visualizationType: 'ordering',
    visualizationData: { items: ['Dev', 'Anu', 'Ravi', 'Meera'], constraints: ['Dev before Anu'] },
    mode: 'initial',
    isAnswered: false,
    languageMode: 'ta',
    userMessage: 'இந்த கேள்வி என்ன கேட்கிறது?',
  });
  assert.equal(taRes.resolvedLanguage, 'ta');
  assert.match(taRes.policyNote, /மதிப்பீட்டு முறை|கருத்து உதவி/);
  assert.ok(taRes.steps.length >= 2);

  // Ordering "before" question uses actual constraint snippet
  const beforeRes = buildBilingualGuidedTutorResponse({
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    questionId: 'logic-q1',
    scenario: 'Four students present. Dev presents before Anu.',
    prompt: 'Which order satisfies all conditions?',
    visualizationType: 'ordering',
    visualizationData: { items: ['Dev', 'Anu', 'Ravi', 'Meera'], constraints: ['Dev before Anu'] },
    mode: 'practice',
    languageMode: 'en',
    userMessage: 'What does before mean?',
  });
  assert.equal(beforeRes.highlightSentence, 'Dev before Anu');

  // General SQL & Percentage questions return schema-valid visualSpecs
  const sqlRes = buildBilingualGuidedTutorResponse({
    skillSlug: 'sql',
    skillName: 'SQL',
    mode: 'general',
    languageMode: 'auto',
    userMessage: 'Explain SQL joins in Tamil',
  });
  assert.equal(sqlRes.resolvedLanguage, 'ta');
  assert.equal(validateVisualizationData(sqlRes.visualSpec?.type, sqlRes.visualSpec?.data).valid, true);

  const pctRes = buildBilingualGuidedTutorResponse({
    skillSlug: 'quantitative-aptitude',
    skillName: 'Quantitative Aptitude',
    mode: 'general',
    languageMode: 'en',
    userMessage: 'Explain percentages',
  });
  assert.equal(validateVisualizationData(pctRes.visualSpec?.type, pctRes.visualSpec?.data).valid, true);
});

test('weak concepts and last mistake never invent data when evidence is empty', () => {
  const empty = buildBilingualGuidedTutorResponse({
    skillSlug: 'general',
    skillName: 'LogicGalaxy',
    mode: 'general',
    languageMode: 'en',
    learnerContext: { weakConcepts: [], lastMistakeSummary: undefined },
    userMessage: 'Explain my weak concepts',
  });
  assert.match(empty.reply, /not enough saved assessment evidence/i);

  const withEvidence = buildBilingualGuidedTutorResponse({
    skillSlug: 'general',
    skillName: 'LogicGalaxy',
    mode: 'general',
    languageMode: 'en',
    learnerContext: { weakConcepts: ['ordering constraints'] },
    userMessage: 'Explain my weak concepts',
  });
  assert.ok(withEvidence.reply.includes('ordering constraints'));
});

test('voice capabilities honestly detect missing Tamil voices and keep gentle pacing', () => {
  const enOnly = [
    { name: 'Microsoft Ravi - English (India)', lang: 'en-IN', localService: true, default: false, isTamil: false, isIndianEnglish: true },
  ];
  const caps = inspectVoiceCapabilities(enOnly);
  assert.equal(caps.hasTamilVoice, false);
  assert.equal(caps.hasIndianEnglishVoice, true);
  assert.equal(pickBestVoiceForLanguage(enOnly, 'ta'), null);
  assert.equal(pickBestVoiceForLanguage(enOnly, 'en')?.name, 'Microsoft Ravi - English (India)');

  const rateSoft = computeEffectiveRate('soft', 'normal');
  assert.ok(rateSoft >= 0.85 && rateSoft <= 1.0, `Expected gentle rate, got ${rateSoft}`);
  assert.match(getPreviewSampleText('ta'), /[\u0B80-\u0BFF]/);
  assert.match(getPreviewSampleText('tanglish'), /Vanakkam/i);
});

test('migration 010 enforces owner-only RLS on tutor_preferences and tutor_messages', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'database/migrations/010_bilingual_tutor.sql'),
    'utf8'
  );
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.tutor_preferences'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.tutor_messages'));
  assert.ok(sql.includes('ENABLE ROW LEVEL SECURITY'));
  assert.ok(sql.includes('public.is_verified_login_session()'));
});

test('express /api/ai/tutor and /api/ai/tts reject unauthenticated requests with 401', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/ai', aiRouter);
  const server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  try {
    const r1 = await fetch(`http://127.0.0.1:${port}/api/ai/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skillSlug: 'python', skillName: 'Python', userMessage: 'hi' }),
    });
    assert.equal(r1.status, 401);

    const r2 = await fetch(`http://127.0.0.1:${port}/api/ai/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello', language: 'en' }),
    });
    assert.equal(r2.status, 401);
  } finally {
    server.close();
  }
});

test('UI components include 3D classroom, bilingual controls, mic consent, and dashboard shortcut', () => {
  const avatarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/TutorAvatar.tsx'), 'utf8');
  const classroomSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/LiveTutorClassroom.tsx'), 'utf8');
  const drawerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/AITutorDrawer.tsx'), 'utf8');
  const boardSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tutor/TutorVisualBoard.tsx'), 'utf8');
  const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/DashboardPage.tsx'), 'utf8');

  assert.ok(avatarSrc.includes("avatarMode === 'human'"));
  assert.ok(avatarSrc.includes("avatarMode === 'lightweight'"));
  assert.ok(avatarSrc.includes("avatarMode === 'text'"));
  assert.ok(avatarSrc.includes('AI Tutor'));

  assert.ok(drawerSrc.includes('LiveTutorClassroom'));
  assert.ok(classroomSrc.includes('LogicGalaxy AI Tutor'));
  assert.ok(classroomSrc.includes('Preview Voice'));
  assert.ok(classroomSrc.includes('Save Preferences'));
  assert.ok(classroomSrc.includes('Microphone Consent'));
  assert.ok(classroomSrc.includes('ta-IN'));
  assert.ok(classroomSrc.includes('Translate to Tamil'));
  assert.ok(classroomSrc.includes('Translate to English'));

  assert.ok(boardSrc.includes('Next Explanation Step'));
  assert.ok(boardSrc.includes('Previous Step'));
  assert.ok(boardSrc.includes('Explain More Simply'));
  assert.ok(boardSrc.includes('Show Another Example'));
  assert.ok(boardSrc.includes('Verified Python Execution Trace'));

  assert.ok(dashSrc.includes('Need Help? Ask LogicGalaxy AI Tutor'));
  assert.ok(dashSrc.includes('Explain my weak concepts'));
  assert.ok(dashSrc.includes('Teach a skill in Tamil'));
});
