import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildCameraConstraints,
  classifyCameraLabel,
  mapCameraError,
  normalizeVideoInputs,
  pickPreferredCamera,
} from '../src/utils/cameraDevices.js';
import { QUESTIONS_DATA } from '../src/data/questionsData.js';
import { QUESTION_ANSWER_KEYS } from '../backend/src/data/authoritativeContent.js';
import { validateVisualizationData } from '../src/components/assessment/visualizationValidator.js';
import { gradeScenarioAnswer } from '../shared/scenarioGrader.js';
import { SKILL_COVERAGE_MAP } from '../src/data/skillCoverage.js';

const NEW_THREE_SKILLS = [
  'active-listening',
  'strategic-prioritization',
  'interview-problem-walkthroughs',
] as const;

test('camera classifier distinguishes integrated laptop webcams from phone/virtual cameras', () => {
  assert.equal(classifyCameraLabel('Integrated Webcam (04f2:b71a)'), 'integrated');
  assert.equal(classifyCameraLabel('HP TrueVision HD Camera'), 'integrated');
  assert.equal(classifyCameraLabel('HD User Facing'), 'integrated');
  assert.equal(classifyCameraLabel('Pixel 8 (Windows Virtual Camera)'), 'phone_or_virtual');
  assert.equal(classifyCameraLabel('Phone Link Integrated Virtual Camera'), 'phone_or_virtual');
  assert.equal(classifyCameraLabel('DroidCam Source 3'), 'phone_or_virtual');
  assert.equal(classifyCameraLabel('OBS Virtual Camera'), 'phone_or_virtual');
  assert.equal(classifyCameraLabel('Logitech C920 HD Pro Webcam'), 'external');
  assert.equal(classifyCameraLabel('Logitech Brio 4K'), 'external');
  assert.equal(classifyCameraLabel('USB2.0 HD UVC WebCam'), 'integrated');
  assert.equal(classifyCameraLabel(''), 'unknown');
});

test('desktop camera preference selects integrated webcam over phone/virtual camera and honors saved ID', () => {
  const mixed = normalizeVideoInputs([
    { deviceId: 'phone-1', kind: 'videoinput', label: 'Phone Link Virtual Camera', groupId: 'g1', toJSON: () => ({}) },
    { deviceId: 'laptop-1', kind: 'videoinput', label: 'Integrated HD Webcam', groupId: 'g2', toJSON: () => ({}) },
  ] as MediaDeviceInfo[]);

  const desktopPick = pickPreferredCamera(mixed, false, null);
  assert.equal(desktopPick.device?.deviceId, 'laptop-1');
  assert.equal(desktopPick.needsManualSelection, false);

  // Saved device ID wins when still available
  const savedPick = pickPreferredCamera(mixed, false, 'phone-1');
  assert.equal(savedPick.device?.deviceId, 'phone-1');

  // If only phone/virtual camera exists, never silently auto-select it
  const phoneOnly = normalizeVideoInputs([
    { deviceId: 'phone-1', kind: 'videoinput', label: 'Android Phone Link Camera', groupId: 'g1', toJSON: () => ({}) },
  ] as MediaDeviceInfo[]);
  const phoneOnlyPick = pickPreferredCamera(phoneOnly, false, null);
  assert.equal(phoneOnlyPick.device, null);
  assert.equal(phoneOnlyPick.needsManualSelection, true);

  // Ambiguous unknown cameras require manual selection rather than guessing
  const ambiguous = normalizeVideoInputs([
    { deviceId: 'cam-a', kind: 'videoinput', label: 'Video Capture Device A', groupId: 'g1', toJSON: () => ({}) },
    { deviceId: 'cam-b', kind: 'videoinput', label: 'Video Capture Device B', groupId: 'g2', toJSON: () => ({}) },
  ] as MediaDeviceInfo[]);
  const ambiguousPick = pickPreferredCamera(ambiguous, false, null);
  assert.equal(ambiguousPick.device, null);
  assert.equal(ambiguousPick.needsManualSelection, true);
});

test('buildCameraConstraints uses exact deviceId and video-only (never requests microphone)', () => {
  const constraints = buildCameraConstraints('laptop-exact-id', false);
  assert.equal(constraints.audio, false);
  assert.deepEqual((constraints.video as MediaTrackConstraints).deviceId, { exact: 'laptop-exact-id' });
});

test('mapCameraError gives clear guidance for permission, busy, missing, and overconstrained failures', () => {
  assert.match(mapCameraError({ name: 'NotAllowedError' }).title, /Permission Denied/i);
  assert.match(mapCameraError({ name: 'NotFoundError' }).title, /No Camera Found/i);
  assert.match(mapCameraError({ name: 'NotReadableError' }).title, /Busy/i);
  assert.match(mapCameraError({ name: 'OverconstrainedError' }).guidance, /will not silently switch/i);
  assert.match(mapCameraError({ name: 'SecurityError' }).message, /HTTPS/i);
});

test('AssessmentPreflightModal contains real camera controls, exact deviceId usage, and verified playback gating', () => {
  const src = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/assessment/AssessmentPreflightModal.tsx'),
    'utf8'
  );
  assert.ok(src.includes('enumerateDevices'), 'Must call enumerateDevices');
  assert.ok(src.includes('Select Camera'), 'Must render Select Camera dropdown');
  assert.ok(src.includes('Change Camera'), 'Must include Change Camera button');
  assert.ok(src.includes('Refresh Camera List'), 'Must include Refresh Camera List button');
  assert.ok(src.includes('Test Camera'), 'Must include Test Camera button');
  assert.ok(src.includes('Disable Camera'), 'Must include Disable Camera button');
  assert.ok(src.includes('devicechange'), 'Must listen for devicechange');
  assert.ok(src.includes('readyState >= 2 && video.videoWidth > 0'), 'Must verify video frames before Camera Active');
  assert.ok(src.includes('Phone Link'), 'Must include Windows Phone Link guidance');
});

test('Active Listening, Strategic Prioritization, and Interview Walkthroughs have complete 5+50 banks and server keys', () => {
  for (const slug of NEW_THREE_SKILLS) {
    const cov = SKILL_COVERAGE_MAP[slug];
    assert.ok(cov, `Missing coverage for ${slug}`);
    assert.equal(cov.assessmentAvailable, true, `${slug} should be available`);
    assert.equal(cov.isFullPracticeBank, true, `${slug} should be a full practice bank`);
    assert.equal(cov.diagnosticCount, 5);
    assert.equal(cov.practiceCount, 50);
    assert.equal(cov.beginnerPracticeCount, 15);
    assert.equal(cov.intermediatePracticeCount, 20);
    assert.equal(cov.advancedPracticeCount, 15);

    const qs = QUESTIONS_DATA.filter((q) => q.skillSlug === slug);
    assert.equal(qs.length, 55);

    const titles = new Set<string>();
    for (const q of qs) {
      assert.ok(q.scenarioTitle && !titles.has(q.scenarioTitle), `Duplicate or missing scenarioTitle on ${q.id}`);
      titles.add(q.scenarioTitle);
      assert.equal(q.hints.length, 3, `Expected 3 hints on ${q.id}`);
      assert.ok(
        q.questionType !== 'code_output' && q.questionType !== 'debugging',
        `No coding questions allowed in ${slug}: ${q.id}`
      );
      assert.ok(
        q.visualizationType !== 'robot-grid' && q.visualizationType !== 'database-table',
        `No code/SQL viz allowed in ${slug}: ${q.id}`
      );
      const vCheck = validateVisualizationData(q.visualizationType, q.visualizationData);
      assert.equal(vCheck.valid, true, `Invalid viz on ${q.id}: ${vCheck.reason}`);

      // Verify zero leaked key fields in frontend object
      const raw = q as unknown as Record<string, unknown>;
      assert.equal(raw.correctOption, undefined);
      assert.equal(raw.correctOptions, undefined);
      assert.equal(raw.correctOrder, undefined);
      assert.equal(raw.numericAnswer, undefined);
      assert.equal(raw.explanation, undefined);
      assert.equal(raw.reasoningSteps, undefined);

      // Verify server key exists and includes reasoningSteps
      const key = QUESTION_ANSWER_KEYS[q.id];
      assert.ok(key, `Missing server key for ${q.id}`);
      assert.ok(key.explanation && key.explanation.length > 10, `Missing explanation for ${q.id}`);
      assert.ok(Array.isArray(key.reasoningSteps) && key.reasoningSteps.length >= 2, `Missing reasoningSteps for ${q.id}`);

      // Smoke-test grading on positive answer for objective question types
      if (key.questionType === 'ordering' && key.correctOrder) {
        assert.equal(gradeScenarioAnswer(key.correctOrder.join('||'), key).isCorrect, true, `Ordering grade failed: ${q.id}`);
      } else if (key.questionType === 'multi_select' && key.correctOptions) {
        assert.equal(gradeScenarioAnswer(key.correctOptions.join('||'), key).isCorrect, true, `Multi-select grade failed: ${q.id}`);
      } else if (key.questionType === 'numerical' && typeof key.numericAnswer === 'number') {
        assert.equal(gradeScenarioAnswer(String(key.numericAnswer), key).isCorrect, true, `Numerical grade failed: ${q.id}`);
      } else if (key.questionType !== 'short_written') {
        assert.equal(gradeScenarioAnswer(key.correctOption, key).isCorrect, true, `MCQ/SJT grade failed: ${q.id}`);
      }
    }
  }
});
