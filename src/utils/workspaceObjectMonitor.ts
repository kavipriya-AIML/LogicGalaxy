export const POSSIBLE_PHONE_MESSAGE =
  'A possible phone is visible. Please check your workspace.';

export const MULTIPLE_PEOPLE_MESSAGE =
  'More than one person may be visible in the camera view.';

export const DETECTOR_UNAVAILABLE_MESSAGE =
  'Camera detection is temporarily unavailable.';

export type ObjectDetectorStatus = 'inactive' | 'initializing' | 'active' | 'unavailable';

export interface WorkspaceDetectionLabel {
  categoryName: string;
  score: number;
}

export interface WorkspaceObjectFrameResult {
  phoneDetected: boolean;
  phoneScore: number;
  tabletNote: boolean;
  personCount: number;
  labels: WorkspaceDetectionLabel[];
}

export interface WorkspaceObservationEvaluation {
  phoneReminder: { message: string; score: number } | null;
  multiPersonReminder: { message: string; personCount: number } | null;
  newlyTriggeredPhone: boolean;
  newlyTriggeredMultiPerson: boolean;
  phoneStreak: number;
  multiPersonStreak: number;
}

export interface WorkspaceObservationTrackerOptions {
  consecutivePhoneFrames?: number;
  consecutiveMultiPersonFrames?: number;
  clearAfterCleanFrames?: number;
  dismissCooldownMs?: number;
}

/**
 * Pure, deterministic multi-frame hysteresis tracker for neutral local camera observations.
 * - Requires consecutive positive frames before displaying a reminder (avoids single-frame glitches).
 * - Never triggers logout, cheating accusations, or automatic session interruption.
 * - Supports explicit dismissal with cooldown and manual re-check.
 */
export class WorkspaceObservationTracker {
  private readonly consecutivePhoneFrames: number;
  private readonly consecutiveMultiPersonFrames: number;
  private readonly clearAfterCleanFrames: number;
  private readonly dismissCooldownMs: number;

  private phoneStreak = 0;
  private phoneCleanStreak = 0;
  private phoneActive = false;
  private phoneBestScore = 0;
  private phoneDismissedUntilMs = 0;

  private multiStreak = 0;
  private multiCleanStreak = 0;
  private multiActive = false;
  private multiMaxCount = 0;
  private multiDismissedUntilMs = 0;

  constructor(options: WorkspaceObservationTrackerOptions = {}) {
    this.consecutivePhoneFrames = options.consecutivePhoneFrames ?? 3;
    this.consecutiveMultiPersonFrames = options.consecutiveMultiPersonFrames ?? 3;
    this.clearAfterCleanFrames = options.clearAfterCleanFrames ?? 2;
    this.dismissCooldownMs = options.dismissCooldownMs ?? 20_000;
  }

  onFrame(params: {
    faceCount: number;
    phoneDetected: boolean;
    phoneScore: number;
    objectPersonCount: number;
    nowMs: number;
  }): WorkspaceObservationEvaluation {
    const { faceCount, phoneDetected, phoneScore, objectPersonCount, nowMs } = params;
    let newlyTriggeredPhone = false;
    let newlyTriggeredMultiPerson = false;

    // 1. Mobile phone consecutive-frame tracking
    if (phoneDetected) {
      this.phoneCleanStreak = 0;
      if (nowMs >= this.phoneDismissedUntilMs) {
        this.phoneStreak += 1;
        this.phoneBestScore = Math.max(this.phoneBestScore, phoneScore);
        if (!this.phoneActive && this.phoneStreak >= this.consecutivePhoneFrames) {
          this.phoneActive = true;
          newlyTriggeredPhone = true;
        }
      }
    } else {
      this.phoneStreak = 0;
      this.phoneCleanStreak += 1;
      if (this.phoneActive && this.phoneCleanStreak >= this.clearAfterCleanFrames) {
        this.phoneActive = false;
        this.phoneBestScore = 0;
      }
    }

    // 2. Additional person consecutive-frame tracking (never triggered by ordinary head movement)
    const combinedPeople = Math.max(faceCount, objectPersonCount);
    if (combinedPeople >= 2) {
      this.multiCleanStreak = 0;
      if (nowMs >= this.multiDismissedUntilMs) {
        this.multiStreak += 1;
        this.multiMaxCount = Math.max(this.multiMaxCount, combinedPeople);
        if (!this.multiActive && this.multiStreak >= this.consecutiveMultiPersonFrames) {
          this.multiActive = true;
          newlyTriggeredMultiPerson = true;
        }
      }
    } else {
      this.multiStreak = 0;
      this.multiCleanStreak += 1;
      if (this.multiActive && this.multiCleanStreak >= this.clearAfterCleanFrames) {
        this.multiActive = false;
        this.multiMaxCount = 0;
      }
    }

    return {
      phoneReminder: this.phoneActive
        ? { message: POSSIBLE_PHONE_MESSAGE, score: this.phoneBestScore }
        : null,
      multiPersonReminder: this.multiActive
        ? { message: MULTIPLE_PEOPLE_MESSAGE, personCount: this.multiMaxCount }
        : null,
      newlyTriggeredPhone,
      newlyTriggeredMultiPerson,
      phoneStreak: this.phoneStreak,
      multiPersonStreak: this.multiStreak,
    };
  }

  dismiss(kind: 'phone' | 'multi_person', nowMs: number): void {
    if (kind === 'phone') {
      this.phoneActive = false;
      this.phoneStreak = 0;
      this.phoneCleanStreak = 0;
      this.phoneBestScore = 0;
      this.phoneDismissedUntilMs = nowMs + this.dismissCooldownMs;
    } else {
      this.multiActive = false;
      this.multiStreak = 0;
      this.multiCleanStreak = 0;
      this.multiMaxCount = 0;
      this.multiDismissedUntilMs = nowMs + this.dismissCooldownMs;
    }
  }

  recheck(kind: 'phone' | 'multi_person'): void {
    if (kind === 'phone') {
      this.phoneActive = false;
      this.phoneStreak = 0;
      this.phoneCleanStreak = 0;
      this.phoneBestScore = 0;
      this.phoneDismissedUntilMs = 0;
    } else {
      this.multiActive = false;
      this.multiStreak = 0;
      this.multiCleanStreak = 0;
      this.multiMaxCount = 0;
      this.multiDismissedUntilMs = 0;
    }
  }

  reset(): void {
    this.phoneStreak = 0;
    this.phoneCleanStreak = 0;
    this.phoneActive = false;
    this.phoneBestScore = 0;
    this.phoneDismissedUntilMs = 0;
    this.multiStreak = 0;
    this.multiCleanStreak = 0;
    this.multiActive = false;
    this.multiMaxCount = 0;
    this.multiDismissedUntilMs = 0;
  }
}

export interface LocalWorkspaceObjectDetector {
  /**
   * Runs local object detection on a valid video frame.
   * Returns `null` if the video element does not yet have valid frame dimensions.
   * Throws on inference failure so callers honestly display "Camera detection is temporarily unavailable."
   */
  detectObjects: (video: HTMLVideoElement) => WorkspaceObjectFrameResult | null;
  delegate: 'GPU' | 'CPU';
  close: () => void;
}

export interface MediaPipeObjectDetectorOptions {
  wasmPath?: string;
  modelPath?: string;
  scoreThreshold?: number;
  phoneConfidence?: number;
  personConfidence?: number;
}

/**
 * Creates a real, locally running MediaPipe Object Detector (`@mediapipe/tasks-vision`).
 * - Runs 100% on-device using local WASM & COCO EfficientDet-Lite0 model files under `/mediapipe/`.
 * - Intentionally omits `'laptop'` so the learner's own computer never triggers false alerts.
 * - Cannot see objects outside the camera's field of view; predictions are uncertain observations only.
 * - No video recording, no screenshots stored, no biometric templates, and no server uploads.
 */
export async function createMediaPipeWorkspaceObjectDetector(
  options: MediaPipeObjectDetectorOptions = {}
): Promise<LocalWorkspaceObjectDetector> {
  const wasmPath = options.wasmPath ?? '/mediapipe/wasm';
  const modelPath = options.modelPath ?? '/mediapipe/models/efficientdet_lite0.tflite';
  const scoreThreshold = options.scoreThreshold ?? 0.4;
  const phoneConfidence = options.phoneConfidence ?? 0.42;
  const personConfidence = options.personConfidence ?? 0.5;

  const { FilesetResolver, ObjectDetector } = await import('@mediapipe/tasks-vision');
  const vision = await FilesetResolver.forVisionTasks(wasmPath);

  let detector: Awaited<ReturnType<typeof ObjectDetector.createFromOptions>>;
  let activeDelegate: 'GPU' | 'CPU' = 'GPU';

  const detectorOpts = (delegate: 'GPU' | 'CPU') => ({
    baseOptions: {
      modelAssetPath: modelPath,
      delegate,
    },
    runningMode: 'VIDEO' as const,
    scoreThreshold,
    maxResults: 8,
    categoryAllowlist: ['cell phone', 'person', 'remote'],
  });

  try {
    detector = await ObjectDetector.createFromOptions(vision, detectorOpts('GPU'));
  } catch {
    activeDelegate = 'CPU';
    detector = await ObjectDetector.createFromOptions(vision, detectorOpts('CPU'));
  }

  let lastTimestampMs = 0;

  return {
    delegate: activeDelegate,
    detectObjects(video: HTMLVideoElement): WorkspaceObjectFrameResult | null {
      if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
        return null;
      }
      const now = Math.floor(performance.now());
      const ts = Math.max(now, lastTimestampMs + 1);
      lastTimestampMs = ts;

      const result = detector.detectForVideo(video, ts);
      const detections = Array.isArray(result?.detections) ? result.detections : [];

      let phoneDetected = false;
      let phoneScore = 0;
      let tabletNote = false;
      let personCount = 0;
      const labels: WorkspaceDetectionLabel[] = [];

      for (const det of detections) {
        const top = det.categories?.[0];
        if (!top?.categoryName) continue;
        const name = top.categoryName.toLowerCase();
        const score = typeof top.score === 'number' ? top.score : 0;
        labels.push({ categoryName: name, score });

        if (name === 'cell phone' && score >= phoneConfidence) {
          phoneDetected = true;
          phoneScore = Math.max(phoneScore, score);
        } else if (name === 'remote' && score >= 0.58) {
          // Handheld devices/tablets occasionally classify near 'remote' in COCO; treat gently as note only
          tabletNote = true;
        } else if (name === 'person' && score >= personConfidence) {
          personCount += 1;
        }
      }

      return { phoneDetected, phoneScore, tabletNote, personCount, labels };
    },
    close(): void {
      try {
        detector.close();
      } catch {
        // ignore close errors
      }
    },
  };
}
