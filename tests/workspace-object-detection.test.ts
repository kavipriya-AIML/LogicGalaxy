import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DETECTOR_UNAVAILABLE_MESSAGE,
  MULTIPLE_PEOPLE_MESSAGE,
  POSSIBLE_PHONE_MESSAGE,
  WorkspaceObservationTracker,
} from '../src/utils/workspaceObjectMonitor.js';
import { ABSENCE_WARNING_MESSAGE } from '../src/utils/facePresenceMonitor.js';

test('single or double uncertain phone frame never triggers reminder', () => {
  const tracker = new WorkspaceObservationTracker({
    consecutivePhoneFrames: 3,
    clearAfterCleanFrames: 2,
    dismissCooldownMs: 20_000,
  });

  const f1 = tracker.onFrame({
    faceCount: 1,
    phoneDetected: true,
    phoneScore: 0.55,
    objectPersonCount: 1,
    nowMs: 1000,
  });
  assert.equal(f1.phoneReminder, null);
  assert.equal(f1.newlyTriggeredPhone, false);
  assert.equal(f1.phoneStreak, 1);

  const f2 = tracker.onFrame({
    faceCount: 1,
    phoneDetected: true,
    phoneScore: 0.6,
    objectPersonCount: 1,
    nowMs: 1500,
  });
  assert.equal(f2.phoneReminder, null);
  assert.equal(f2.newlyTriggeredPhone, false);
  assert.equal(f2.phoneStreak, 2);

  // Brief clean frame resets streak — no false alarm
  const f3 = tracker.onFrame({
    faceCount: 1,
    phoneDetected: false,
    phoneScore: 0,
    objectPersonCount: 1,
    nowMs: 2000,
  });
  assert.equal(f3.phoneReminder, null);
  assert.equal(f3.phoneStreak, 0);
});

test('three consecutive phone frames emit neutral reminder once without logout/pause', () => {
  const tracker = new WorkspaceObservationTracker({ consecutivePhoneFrames: 3 });

  tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.61, objectPersonCount: 1, nowMs: 1000 });
  tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.64, objectPersonCount: 1, nowMs: 1500 });
  const f3 = tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.72, objectPersonCount: 1, nowMs: 2000 });

  assert.equal(f3.newlyTriggeredPhone, true);
  assert.equal(f3.phoneReminder?.message, POSSIBLE_PHONE_MESSAGE);
  assert.equal(f3.phoneReminder?.score, 0.72);
  assert.equal(/cheat/i.test(POSSIBLE_PHONE_MESSAGE), false);

  // Fourth consecutive frame stays visible without spamming newlyTriggeredPhone
  const f4 = tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.7, objectPersonCount: 1, nowMs: 2500 });
  assert.equal(f4.newlyTriggeredPhone, false);
  assert.ok(f4.phoneReminder);
});

test('ordinary head movement (1 face, no phone) produces zero false reminders', () => {
  const tracker = new WorkspaceObservationTracker();
  for (let i = 0; i < 10; i++) {
    const res = tracker.onFrame({
      faceCount: i % 4 === 0 ? 0 : 1, // temporary tilt/movement
      phoneDetected: false,
      phoneScore: 0,
      objectPersonCount: 1,
      nowMs: 1000 + i * 500,
    });
    assert.equal(res.phoneReminder, null);
    assert.equal(res.multiPersonReminder, null);
  }
});

test('dismiss applies cooldown and recheck clears cooldown immediately', () => {
  const tracker = new WorkspaceObservationTracker({
    consecutivePhoneFrames: 2,
    dismissCooldownMs: 10_000,
  });

  tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.7, objectPersonCount: 1, nowMs: 1000 });
  const hit = tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.7, objectPersonCount: 1, nowMs: 1500 });
  assert.ok(hit.phoneReminder);

  tracker.dismiss('phone', 2000);
  // Still inside 10s cooldown -> suppressed
  const cooled1 = tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.8, objectPersonCount: 1, nowMs: 3000 });
  const cooled2 = tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.8, objectPersonCount: 1, nowMs: 4000 });
  assert.equal(cooled1.phoneReminder, null);
  assert.equal(cooled2.phoneReminder, null);

  // Explicit re-check clears cooldown immediately
  tracker.recheck('phone');
  tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.8, objectPersonCount: 1, nowMs: 5000 });
  const afterRecheck = tracker.onFrame({ faceCount: 1, phoneDetected: true, phoneScore: 0.8, objectPersonCount: 1, nowMs: 5500 });
  assert.ok(afterRecheck.phoneReminder);
});

test('multiple people reminder triggers neutrally after 3 consecutive frames', () => {
  const tracker = new WorkspaceObservationTracker({ consecutiveMultiPersonFrames: 3 });

  const a = tracker.onFrame({ faceCount: 2, phoneDetected: false, phoneScore: 0, objectPersonCount: 1, nowMs: 1000 });
  const b = tracker.onFrame({ faceCount: 1, phoneDetected: false, phoneScore: 0, objectPersonCount: 2, nowMs: 1500 });
  assert.equal(a.multiPersonReminder, null);
  assert.equal(b.multiPersonReminder, null);

  const c = tracker.onFrame({ faceCount: 2, phoneDetected: false, phoneScore: 0, objectPersonCount: 2, nowMs: 2000 });
  assert.equal(c.newlyTriggeredMultiPerson, true);
  assert.equal(c.multiPersonReminder?.message, MULTIPLE_PEOPLE_MESSAGE);
  assert.equal(c.multiPersonReminder?.personCount, 2);
});

test('local EfficientDet-Lite0 model exists and UI enforces neutral messages, Test Detection, and privacy', () => {
  const modelPath = path.resolve(process.cwd(), 'public/mediapipe/models/efficientdet_lite0.tflite');
  assert.ok(fs.existsSync(modelPath), 'Missing public/mediapipe/models/efficientdet_lite0.tflite');
  assert.ok(fs.statSync(modelPath).size > 1_000_000, 'efficientdet_lite0.tflite looks truncated');

  assert.equal(ABSENCE_WARNING_MESSAGE, 'Your camera cannot currently see your face.');
  assert.equal(POSSIBLE_PHONE_MESSAGE, 'A possible phone is visible. Please check your workspace.');
  assert.equal(DETECTOR_UNAVAILABLE_MESSAGE, 'Camera detection is temporarily unavailable.');

  const objSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/workspaceObjectMonitor.ts'), 'utf8');
  const hookSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useFocusMonitor.ts'), 'utf8');
  const preflightSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/assessment/AssessmentPreflightModal.tsx'),
    'utf8'
  );
  const assessSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AssessmentPage.tsx'), 'utf8');
  const histSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AssessmentSessionHistory.tsx'), 'utf8');
  const migSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'database/migrations/012_workspace_observations.sql'),
    'utf8'
  );

  // Never include the learner's own laptop in the MediaPipe categoryAllowlist
  assert.ok(objSrc.includes("categoryAllowlist: ['cell phone', 'person', 'remote']"));
  assert.ok(objSrc.includes("'cell phone'"));

  // Hook wires object detection separately and never signs out or interrupts for phone observations
  assert.ok(hookSrc.includes('createMediaPipeWorkspaceObjectDetector'));
  assert.ok(hookSrc.includes('WorkspaceObservationTracker'));
  assert.ok(hookSrc.includes('dismissPhoneReminder'));
  assert.ok(hookSrc.includes('recheckPhoneReminder'));
  assert.equal(hookSrc.includes('signOut'), false);
  assert.equal(hookSrc.includes('fetch('), false);

  // Preflight includes Test Camera Detection, honest field-of-view disclosure, and detector cleanup
  assert.ok(preflightSrc.includes('Test Camera Detection'));
  assert.ok(preflightSrc.includes('Stop Detection Test'));
  assert.ok(preflightSrc.includes('field of view'));
  assert.ok(preflightSrc.includes('stopDetectionTest'));
  assert.ok(preflightSrc.includes('no biometric templates') || preflightSrc.includes('screenshots or biometric templates'));

  // AssessmentPage shows neutral dismissible reminder, device confirmation end flow, & logs metadata without logout
  assert.ok(assessSrc.includes('focusMonitor.phoneReminder'));
  assert.ok(assessSrc.includes('Not a Phone / Dismiss'));
  assert.ok(assessSrc.includes('I Used Another Device · End &amp; Save'));
  assert.ok(assessSrc.includes('Re-check'));
  assert.ok(assessSrc.includes('recordWorkspaceObservation'));

  // Session history describes uncertain observations and stays clearable
  assert.ok(/observations are uncertain/i.test(histSrc));
  assert.ok(histSrc.includes('Clear Focus Events'));

  // Migration 012 allows the two new neutral observation event types
  assert.ok(migSrc.includes("'possible_phone_visible'"));
  assert.ok(migSrc.includes("'multiple_people_visible'"));
});
