import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ABSENCE_WARNING_MESSAGE,
  PRESENCE_STATUS_LABELS,
  PRESENCE_UNCONFIRMED_REASON,
  PresenceAbsenceTracker,
} from '../src/utils/facePresenceMonitor.js';

test('Case A: visible face sets Face detected with zero warning or pause', () => {
  const tracker = new PresenceAbsenceTracker({ graceSeconds: 10 });
  const eval1 = tracker.onFrameResult({ faceCount: 1, nowMs: 1000 });
  assert.equal(eval1.status, 'face_detected');
  assert.equal(PRESENCE_STATUS_LABELS[eval1.status], 'Face detected');
  assert.equal(eval1.graceCountdown, null);
  assert.equal(eval1.warningMessage, null);
  assert.equal(eval1.shouldPause, false);
});

test('Case B & E: moving out of view or empty bright room (0 faces) triggers Face not detected and 10s countdown', () => {
  const tracker = new PresenceAbsenceTracker({ graceSeconds: 10 });

  // First empty frame starts the 10-second timer
  const t0 = tracker.onFrameResult({ faceCount: 0, nowMs: 10_000 });
  assert.equal(t0.status, 'face_not_detected');
  assert.equal(PRESENCE_STATUS_LABELS[t0.status], 'Face not detected');
  assert.equal(t0.warningMessage, ABSENCE_WARNING_MESSAGE);
  assert.equal(t0.graceCountdown, 10);
  assert.equal(t0.shouldPause, false);

  // 4 seconds later in an empty bright room — still not detected, 6s left
  const t4 = tracker.onFrameResult({ faceCount: 0, nowMs: 14_000 });
  assert.equal(t4.status, 'face_not_detected');
  assert.equal(t4.graceCountdown, 6);
  assert.equal(t4.shouldPause, false);
});

test('Case C: returning within 10 seconds clears warning and resets the absence timer', () => {
  const tracker = new PresenceAbsenceTracker({ graceSeconds: 10 });

  tracker.onFrameResult({ faceCount: 0, nowMs: 1000 });
  const at6s = tracker.onFrameResult({ faceCount: 0, nowMs: 7000 });
  assert.equal(at6s.status, 'face_not_detected');
  assert.equal(at6s.graceCountdown, 4);
  assert.equal(at6s.shouldPause, false);

  // Face returns at 7.5s
  const back = tracker.onFrameResult({ faceCount: 1, nowMs: 7500 });
  assert.equal(back.status, 'face_detected');
  assert.equal(back.graceCountdown, null);
  assert.equal(back.warningMessage, null);
  assert.equal(back.shouldPause, false);

  // Moving away again later starts a FRESH 10-second grace period
  const awayAgain = tracker.onFrameResult({ faceCount: 0, nowMs: 20_000 });
  assert.equal(awayAgain.graceCountdown, 10);
  assert.equal(awayAgain.shouldPause, false);
});

test('Case D: sustained absence >= 10 seconds triggers neutral pause with "Camera presence unconfirmed"', () => {
  const tracker = new PresenceAbsenceTracker({ graceSeconds: 10 });

  tracker.onFrameResult({ faceCount: 0, nowMs: 5_000 });
  const at9_9s = tracker.onFrameResult({ faceCount: 0, nowMs: 14_900 });
  assert.equal(at9_9s.shouldPause, false);
  assert.equal(at9_9s.graceCountdown, 1);

  const at10s = tracker.onFrameResult({ faceCount: 0, nowMs: 15_000 });
  assert.equal(at10s.status, 'face_not_detected');
  assert.equal(at10s.graceCountdown, 0);
  assert.equal(at10s.shouldPause, true);
  assert.equal(PRESENCE_UNCONFIRMED_REASON, 'Camera presence unconfirmed');
  assert.equal(/cheat/i.test(PRESENCE_UNCONFIRMED_REASON), false);
});

test('Cases F, G, H & regression: no brightness/contrast heuristic, real status labels, accessible camera-free mode, no signOut', () => {
  const hookSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useFocusMonitor.ts'),
    'utf8'
  );
  const pageSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'),
    'utf8'
  );

  // Brightness/contrast/luma fallback MUST be completely removed
  assert.equal(hookSrc.includes('baselineLumaRef'), false);
  assert.equal(hookSrc.includes('spread > 12'), false);
  assert.equal(hookSrc.includes('avg > 10'), false);
  assert.equal(hookSrc.includes('presenceLikely = true'), false);

  // Real MediaPipe detector integration + honest error states
  assert.ok(hookSrc.includes('createMediaPipeFacePresenceDetector'));
  assert.ok(hookSrc.includes("'detector_unavailable'"));
  assert.ok(hookSrc.includes("'camera_disconnected'"));
  assert.ok(hookSrc.includes("'initializing'"));
  assert.ok(hookSrc.includes('PRESENCE_UNCONFIRMED_REASON'));
  assert.ok(hookSrc.includes('closeDetector'));
  assert.equal(hookSrc.includes('signOut'), false);

  // UI renders real states, accessible camera-free mode fallback, and preflight re-consent on resume
  assert.ok(pageSrc.includes('videoElementRef: cameraPreviewRef'));
  assert.ok(pageSrc.includes('Continue in Accessible Camera-Free Mode'));
  assert.ok(pageSrc.includes('focusMonitor.presenceStatusLabel'));
  assert.ok(pageSrc.includes('focusMonitor.absenceWarning'));
  assert.ok(pageSrc.includes('setPreflightOpen(true)'));

  // All required status labels exist verbatim
  assert.equal(PRESENCE_STATUS_LABELS.initializing, 'Initializing detector');
  assert.equal(PRESENCE_STATUS_LABELS.face_detected, 'Face detected');
  assert.equal(PRESENCE_STATUS_LABELS.face_not_detected, 'Face not detected');
  assert.equal(PRESENCE_STATUS_LABELS.camera_disconnected, 'Camera disconnected');
  assert.equal(PRESENCE_STATUS_LABELS.detector_unavailable, 'Detector unavailable');
});

test('local MediaPipe WASM and BlazeFace model assets exist under public/mediapipe/', () => {
  const wasmFile = path.resolve(process.cwd(), 'public/mediapipe/wasm/vision_wasm_internal.wasm');
  const modelFile = path.resolve(process.cwd(), 'public/mediapipe/models/blaze_face_short_range.tflite');
  assert.ok(fs.existsSync(wasmFile), 'Missing public/mediapipe/wasm/vision_wasm_internal.wasm');
  assert.ok(fs.statSync(wasmFile).size > 100_000, 'vision_wasm_internal.wasm looks truncated');
  assert.ok(fs.existsSync(modelFile), 'Missing public/mediapipe/models/blaze_face_short_range.tflite');
  assert.ok(fs.statSync(modelFile).size > 100_000, 'blaze_face_short_range.tflite looks truncated');
});
