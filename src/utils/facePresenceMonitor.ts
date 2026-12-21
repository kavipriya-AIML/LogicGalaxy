export type PresenceDetectorStatus =
  | 'inactive'
  | 'initializing'
  | 'face_detected'
  | 'face_not_detected'
  | 'camera_disconnected'
  | 'detector_unavailable';

export const PRESENCE_STATUS_LABELS: Record<PresenceDetectorStatus, string> = {
  inactive: 'Camera off',
  initializing: 'Initializing detector',
  face_detected: 'Face detected',
  face_not_detected: 'Face not detected',
  camera_disconnected: 'Camera disconnected',
  detector_unavailable: 'Detector unavailable',
};

export const ABSENCE_WARNING_MESSAGE =
  'Your camera cannot currently see your face.';

export const PRESENCE_UNCONFIRMED_REASON = 'Camera presence unconfirmed';

export interface PresenceEvaluation {
  status: 'face_detected' | 'face_not_detected';
  graceCountdown: number | null;
  warningMessage: string | null;
  shouldPause: boolean;
}

/**
 * Pure, deterministic absence grace-period tracker.
 * Tracks continuous absence strictly from real face-detector counts (never brightness/contrast heuristics).
 */
export class PresenceAbsenceTracker {
  private readonly graceSeconds: number;
  private missingSinceMs: number | null = null;

  constructor(options: { graceSeconds?: number } = {}) {
    this.graceSeconds = options.graceSeconds ?? 10;
  }

  onFrameResult(params: { faceCount: number; nowMs: number }): PresenceEvaluation {
    const { faceCount, nowMs } = params;

    if (faceCount > 0) {
      this.missingSinceMs = null;
      return {
        status: 'face_detected',
        graceCountdown: null,
        warningMessage: null,
        shouldPause: false,
      };
    }

    if (this.missingSinceMs === null) {
      this.missingSinceMs = nowMs;
    }

    const elapsedSec = Math.max(0, (nowMs - this.missingSinceMs) / 1000);
    const remaining = Math.max(0, Math.ceil(this.graceSeconds - elapsedSec));
    return {
      status: 'face_not_detected',
      graceCountdown: remaining,
      warningMessage: ABSENCE_WARNING_MESSAGE,
      shouldPause: elapsedSec >= this.graceSeconds,
    };
  }

  reset(): void {
    this.missingSinceMs = null;
  }
}

export interface LocalFacePresenceDetector {
  /**
   * Returns the number of detected faces in the current valid video frame,
   * or `null` if the video element does not yet have valid frame dimensions.
   * Throws on inference failure so callers surface errors honestly rather than assuming presence.
   */
  detectFaceCount: (video: HTMLVideoElement) => number | null;
  delegate: 'GPU' | 'CPU';
  close: () => void;
}

export interface MediaPipeDetectorOptions {
  wasmPath?: string;
  modelPath?: string;
  minDetectionConfidence?: number;
}

/**
 * Creates a real, locally running MediaPipe Face Detector (`@mediapipe/tasks-vision`).
 * - Runs 100% on-device using local WASM & BlazeFace `.tflite` model files under `/mediapipe/`.
 * - Checks face presence count ONLY (`detections.length`) — no facial recognition, no identity profiling,
 *   no frame recording, and no uploads.
 * - Tries GPU delegate first, then retries CPU delegate if WebGL initialization fails.
 * - Throws if neither delegate can initialize so callers honestly display "Detector unavailable".
 */
export async function createMediaPipeFacePresenceDetector(
  options: MediaPipeDetectorOptions = {}
): Promise<LocalFacePresenceDetector> {
  const wasmPath = options.wasmPath ?? '/mediapipe/wasm';
  const modelPath = options.modelPath ?? '/mediapipe/models/blaze_face_short_range.tflite';
  const minDetectionConfidence = options.minDetectionConfidence ?? 0.5;

  const { FilesetResolver, FaceDetector } = await import('@mediapipe/tasks-vision');
  const vision = await FilesetResolver.forVisionTasks(wasmPath);

  let detector: Awaited<ReturnType<typeof FaceDetector.createFromOptions>>;
  let activeDelegate: 'GPU' | 'CPU' = 'GPU';

  try {
    detector = await FaceDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: modelPath,
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      minDetectionConfidence,
    });
  } catch {
    activeDelegate = 'CPU';
    detector = await FaceDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: modelPath,
        delegate: 'CPU',
      },
      runningMode: 'VIDEO',
      minDetectionConfidence,
    });
  }

  let lastTimestampMs = 0;

  return {
    delegate: activeDelegate,
    detectFaceCount(video: HTMLVideoElement): number | null {
      if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
        return null;
      }
      const now = Math.floor(performance.now());
      const ts = Math.max(now, lastTimestampMs + 1);
      lastTimestampMs = ts;
      const result = detector.detectForVideo(video, ts);
      return Array.isArray(result?.detections) ? result.detections.length : 0;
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
