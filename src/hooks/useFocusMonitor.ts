import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { FocusEventType, FocusMode } from '../types';
import { hasLiveVideoTrack, stopMediaStreamTracks } from '../utils/cameraDevices';
import {
  createMediaPipeFacePresenceDetector,
  PRESENCE_STATUS_LABELS,
  PRESENCE_UNCONFIRMED_REASON,
  PresenceAbsenceTracker,
  type LocalFacePresenceDetector,
  type PresenceDetectorStatus,
} from '../utils/facePresenceMonitor';
import {
  createMediaPipeWorkspaceObjectDetector,
  DETECTOR_UNAVAILABLE_MESSAGE,
  WorkspaceObservationTracker,
  type LocalWorkspaceObjectDetector,
  type ObjectDetectorStatus,
} from '../utils/workspaceObjectMonitor';

interface UseFocusMonitorParams {
  active: boolean;
  focusMode: FocusMode;
  cameraStream: MediaStream | null;
  videoElementRef?: RefObject<HTMLVideoElement | null>;
  graceSeconds?: number;
  detectionIntervalMs?: number;
  detectorFactory?: () => Promise<LocalFacePresenceDetector>;
  objectDetectorFactory?: () => Promise<LocalWorkspaceObjectDetector>;
  onInterrupt: (eventType: FocusEventType, reasonLabel: string) => void;
  onObservation?: (
    eventType: 'possible_phone_visible' | 'multiple_people_visible',
    reasonLabel: string
  ) => void;
}

const FRAME_WAIT_TIMEOUT_MS = 6000;
const MAX_CONSECUTIVE_DETECT_ERRORS = 3;

/**
 * Monitors fullscreen exits, tab/page visibility changes, and optional on-device MediaPipe
 * face presence + local object observations (possible phones & additional people).
 * - Uses real, locally running MediaPipe models served under `/mediapipe/` — zero uploads.
 * - ZERO brightness/contrast/luma fallback — detector failures surface honestly.
 * - Object detections require multiple consecutive frames before displaying a neutral,
 *   dismissible reminder. They NEVER pause, interrupt, accuse, or log out the learner.
 * - Escape / fullscreen exit stays separate and returns to /dashboard while staying signed in.
 */
export function useFocusMonitor({
  active,
  focusMode,
  cameraStream,
  videoElementRef,
  graceSeconds = 10,
  detectionIntervalMs = 500,
  detectorFactory = createMediaPipeFacePresenceDetector,
  objectDetectorFactory = createMediaPipeWorkspaceObjectDetector,
  onInterrupt,
  onObservation,
}: UseFocusMonitorParams) {
  const [secondaryWarning, setSecondaryWarning] = useState<string | null>(null);
  const [graceCountdown, setGraceCountdown] = useState<number | null>(null);
  const [absenceWarning, setAbsenceWarning] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(hasLiveVideoTrack(cameraStream));
  const [presenceStatus, setPresenceStatus] = useState<PresenceDetectorStatus>(
    focusMode === 'fullscreen_camera' && cameraStream ? 'initializing' : 'inactive'
  );
  const [detectorError, setDetectorError] = useState<string | null>(null);

  const [objectDetectorStatus, setObjectDetectorStatus] = useState<ObjectDetectorStatus>(
    focusMode === 'fullscreen_camera' && cameraStream ? 'initializing' : 'inactive'
  );
  const [objectDetectorError, setObjectDetectorError] = useState<string | null>(null);
  const [phoneReminder, setPhoneReminder] = useState<{ message: string; score: number } | null>(
    null
  );
  const [multiPersonReminder, setMultiPersonReminder] = useState<{
    message: string;
    personCount: number;
  } | null>(null);

  const interruptedRef = useRef(false);
  const suppressedRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(cameraStream);
  const detectorRef = useRef<LocalFacePresenceDetector | null>(null);
  const objectDetectorRef = useRef<LocalWorkspaceObjectDetector | null>(null);
  const trackerRef = useRef<PresenceAbsenceTracker>(new PresenceAbsenceTracker({ graceSeconds }));
  const obsTrackerRef = useRef<WorkspaceObservationTracker>(new WorkspaceObservationTracker());
  const onInterruptRef = useRef(onInterrupt);
  const onObservationRef = useRef(onObservation);
  const detectorFactoryRef = useRef(detectorFactory);
  const objectDetectorFactoryRef = useRef(objectDetectorFactory);
  onInterruptRef.current = onInterrupt;
  onObservationRef.current = onObservation;
  detectorFactoryRef.current = detectorFactory;
  objectDetectorFactoryRef.current = objectDetectorFactory;

  useEffect(() => {
    trackerRef.current = new PresenceAbsenceTracker({ graceSeconds });
  }, [graceSeconds]);

  useEffect(() => {
    streamRef.current = cameraStream;
    const live = hasLiveVideoTrack(cameraStream);
    setCameraActive(live);
    if (!cameraStream || focusMode !== 'fullscreen_camera') {
      setPresenceStatus('inactive');
      setObjectDetectorStatus('inactive');
      setAbsenceWarning(null);
      setGraceCountdown(null);
      setDetectorError(null);
      setObjectDetectorError(null);
      setPhoneReminder(null);
      setMultiPersonReminder(null);
      trackerRef.current.reset();
      obsTrackerRef.current.reset();
    } else if (!live) {
      setPresenceStatus('camera_disconnected');
      setObjectDetectorStatus('unavailable');
      setDetectorError(
        'Camera disconnected. Reconnect your webcam or continue in accessible camera-free mode.'
      );
      setObjectDetectorError(DETECTOR_UNAVAILABLE_MESSAGE);
    } else {
      setPresenceStatus((prev) =>
        prev === 'inactive' || prev === 'camera_disconnected' ? 'initializing' : prev
      );
      setObjectDetectorStatus((prev) => (prev === 'inactive' ? 'initializing' : prev));
    }
  }, [cameraStream, focusMode]);

  const closeDetector = useCallback(() => {
    if (detectorRef.current) {
      detectorRef.current.close();
      detectorRef.current = null;
    }
    if (objectDetectorRef.current) {
      objectDetectorRef.current.close();
      objectDetectorRef.current = null;
    }
  }, []);

  const stopAllCameraTracks = useCallback(() => {
    closeDetector();
    if (streamRef.current) {
      stopMediaStreamTracks(streamRef.current);
      streamRef.current = null;
    }
    trackerRef.current.reset();
    obsTrackerRef.current.reset();
    setCameraActive(false);
    setGraceCountdown(null);
    setAbsenceWarning(null);
    setDetectorError(null);
    setObjectDetectorError(null);
    setPhoneReminder(null);
    setMultiPersonReminder(null);
    setPresenceStatus('inactive');
    setObjectDetectorStatus('inactive');
  }, [closeDetector]);

  const dismissPhoneReminder = useCallback(() => {
    obsTrackerRef.current.dismiss('phone', Date.now());
    setPhoneReminder(null);
  }, []);

  const recheckPhoneReminder = useCallback(() => {
    obsTrackerRef.current.recheck('phone');
    setPhoneReminder(null);
  }, []);

  const dismissMultiPersonReminder = useCallback(() => {
    obsTrackerRef.current.dismiss('multi_person', Date.now());
    setMultiPersonReminder(null);
  }, []);

  const suppressInterrupts = useCallback(() => {
    suppressedRef.current = true;
    stopAllCameraTracks();
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }, [stopAllCameraTracks]);

  const triggerInterrupt = useCallback(
    (eventType: FocusEventType, reasonLabel: string) => {
      if (interruptedRef.current || suppressedRef.current) return;
      interruptedRef.current = true;
      stopAllCameraTracks();
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
      onInterruptRef.current(eventType, reasonLabel);
    },
    [stopAllCameraTracks]
  );

  // Reset single-fire guard whenever monitoring starts fresh
  useEffect(() => {
    if (active) {
      interruptedRef.current = false;
      suppressedRef.current = false;
    }
  }, [active]);

  // Fullscreen, visibility, and pagehide monitoring (kept separate from camera presence)
  useEffect(() => {
    if (!active || (focusMode !== 'fullscreen' && focusMode !== 'fullscreen_camera')) {
      return;
    }

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        triggerInterrupt(
          'fullscreen_exited',
          'Fullscreen mode was exited during the assessment.'
        );
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        triggerInterrupt(
          'tab_switched',
          'The assessment tab became hidden or you switched away.'
        );
      }
    };

    const handlePageHide = () => {
      triggerInterrupt('window_hidden', 'The assessment page was closed or navigated away.');
    };

    // Secondary signal only — never ends the session on its own
    const handleBlur = () => {
      setSecondaryWarning(
        'Window focus shifted briefly. Please stay on the assessment window to avoid interruption.'
      );
    };
    const handleFocus = () => {
      setSecondaryWarning(null);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [active, focusMode, triggerInterrupt]);

  // Optional local-only MediaPipe Face Presence + Workspace Object Observation
  useEffect(() => {
    if (!active || focusMode !== 'fullscreen_camera' || !cameraStream) {
      return;
    }

    const videoTrack = cameraStream.getVideoTracks()[0];
    if (!videoTrack || videoTrack.readyState !== 'live') {
      setCameraActive(false);
      setPresenceStatus('camera_disconnected');
      setObjectDetectorStatus('unavailable');
      setDetectorError(
        'Camera disconnected. Reconnect your camera or continue in accessible camera-free mode.'
      );
      setObjectDetectorError(DETECTOR_UNAVAILABLE_MESSAGE);
      triggerInterrupt('camera_unavailable', 'Camera disconnected');
      return;
    }

    let cancelled = false;
    let pollTimer: number | null = null;
    let hiddenVideoEl: HTMLVideoElement | null = null;
    let consecutiveFaceErrors = 0;
    let consecutiveObjectErrors = 0;
    let firstFrameWaitStartMs: number | null = null;
    let receivedValidFrame = false;

    const handleTrackEnded = () => {
      if (cancelled) return;
      setCameraActive(false);
      setPresenceStatus('camera_disconnected');
      setObjectDetectorStatus('unavailable');
      setAbsenceWarning(null);
      setGraceCountdown(null);
      setPhoneReminder(null);
      setMultiPersonReminder(null);
      setDetectorError('Camera disconnected or permission was revoked.');
      setObjectDetectorError(DETECTOR_UNAVAILABLE_MESSAGE);
      triggerInterrupt('camera_permission_revoked', 'Camera disconnected');
    };
    videoTrack.addEventListener('ended', handleTrackEnded);

    const resolveVideoElement = (): HTMLVideoElement => {
      const mounted = videoElementRef?.current;
      if (mounted) {
        if (mounted.srcObject !== cameraStream) {
          mounted.srcObject = cameraStream;
        }
        if (mounted.paused) {
          void mounted.play().catch(() => undefined);
        }
        return mounted;
      }

      if (!hiddenVideoEl) {
        hiddenVideoEl = document.createElement('video');
        hiddenVideoEl.srcObject = cameraStream;
        hiddenVideoEl.muted = true;
        hiddenVideoEl.playsInline = true;
        hiddenVideoEl.autoplay = true;
        hiddenVideoEl.setAttribute('aria-hidden', 'true');
        hiddenVideoEl.style.position = 'fixed';
        hiddenVideoEl.style.width = '1px';
        hiddenVideoEl.style.height = '1px';
        hiddenVideoEl.style.opacity = '0';
        hiddenVideoEl.style.pointerEvents = 'none';
        hiddenVideoEl.style.left = '-9999px';
        document.body.appendChild(hiddenVideoEl);
        void hiddenVideoEl.play().catch(() => undefined);
      }
      return hiddenVideoEl;
    };

    const startDetection = async () => {
      setPresenceStatus('initializing');
      setObjectDetectorStatus('initializing');
      setDetectorError(null);
      setObjectDetectorError(null);
      setAbsenceWarning(null);
      setGraceCountdown(null);
      setPhoneReminder(null);
      setMultiPersonReminder(null);
      trackerRef.current.reset();
      obsTrackerRef.current.reset();

      let faceDetector: LocalFacePresenceDetector | null = null;
      let objDetector: LocalWorkspaceObjectDetector | null = null;

      try {
        faceDetector = await detectorFactoryRef.current();
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to load on-device MediaPipe Face Detector assets.';
        setPresenceStatus('detector_unavailable');
        setDetectorError(
          `Face presence detector unavailable (${msg}). You can continue in accessible camera-free mode.`
        );
      }

      if (cancelled) {
        faceDetector?.close();
        return;
      }
      detectorRef.current = faceDetector;

      // Load local object detector independently so face detection stays active even if object model fails
      try {
        objDetector = await objectDetectorFactoryRef.current();
        if (cancelled) {
          objDetector.close();
          return;
        }
        objectDetectorRef.current = objDetector;
        setObjectDetectorStatus('active');
      } catch {
        if (cancelled) return;
        setObjectDetectorStatus('unavailable');
        setObjectDetectorError(DETECTOR_UNAVAILABLE_MESSAGE);
      }

      if (!faceDetector && !objDetector) {
        return;
      }

      firstFrameWaitStartMs = Date.now();

      const runCheck = () => {
        if (cancelled || interruptedRef.current || suppressedRef.current) return;
        if (videoTrack.readyState !== 'live') {
          handleTrackEnded();
          return;
        }

        const videoEl = resolveVideoElement();
        if (videoEl.readyState < 2 || videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) {
          if (
            !receivedValidFrame &&
            firstFrameWaitStartMs !== null &&
            Date.now() - firstFrameWaitStartMs >= FRAME_WAIT_TIMEOUT_MS
          ) {
            setPresenceStatus('camera_disconnected');
            setDetectorError(
              'Camera stream connected, but no valid video frames arrived. Check your camera shutter/settings or switch to accessible camera-free mode.'
            );
          }
          return;
        }

        receivedValidFrame = true;
        let faceCount = 0;

        // 1. Face presence check
        if (detectorRef.current) {
          try {
            const count = detectorRef.current.detectFaceCount(videoEl);
            consecutiveFaceErrors = 0;
            if (count !== null) {
              faceCount = count;
              const evaluation = trackerRef.current.onFrameResult({
                faceCount: count,
                nowMs: Date.now(),
              });
              setPresenceStatus(evaluation.status);
              setAbsenceWarning(evaluation.warningMessage);
              setGraceCountdown(evaluation.graceCountdown);

              if (evaluation.shouldPause) {
                triggerInterrupt('presence_unconfirmed', PRESENCE_UNCONFIRMED_REASON);
                return;
              }
            }
          } catch (err) {
            consecutiveFaceErrors++;
            if (consecutiveFaceErrors >= MAX_CONSECUTIVE_DETECT_ERRORS) {
              const detail = err instanceof Error ? err.message : 'Inference error';
              setPresenceStatus('detector_unavailable');
              setAbsenceWarning(null);
              setGraceCountdown(null);
              setDetectorError(
                `Face presence detector stopped responding (${detail}). You can continue in accessible camera-free mode.`
              );
              detectorRef.current?.close();
              detectorRef.current = null;
            }
          }
        }

        // 2. Local object check (possible phone & additional person — strictly neutral reminders, NEVER pauses/logs out)
        if (objectDetectorRef.current) {
          try {
            const objRes = objectDetectorRef.current.detectObjects(videoEl);
            consecutiveObjectErrors = 0;
            if (objRes !== null) {
              const obsEval = obsTrackerRef.current.onFrame({
                faceCount,
                phoneDetected: objRes.phoneDetected,
                phoneScore: objRes.phoneScore,
                objectPersonCount: objRes.personCount,
                nowMs: Date.now(),
              });
              setPhoneReminder(obsEval.phoneReminder);
              setMultiPersonReminder(obsEval.multiPersonReminder);

              if (obsEval.newlyTriggeredPhone) {
                onObservationRef.current?.(
                  'possible_phone_visible',
                  'Possible phone visible (uncertain local camera observation)'
                );
              }
              if (obsEval.newlyTriggeredMultiPerson) {
                onObservationRef.current?.(
                  'multiple_people_visible',
                  'Possible additional person visible (uncertain local camera observation)'
                );
              }
            }
          } catch {
            consecutiveObjectErrors++;
            if (consecutiveObjectErrors >= MAX_CONSECUTIVE_DETECT_ERRORS) {
              setObjectDetectorStatus('unavailable');
              setObjectDetectorError(DETECTOR_UNAVAILABLE_MESSAGE);
              setPhoneReminder(null);
              setMultiPersonReminder(null);
              objectDetectorRef.current?.close();
              objectDetectorRef.current = null;
            }
          }
        }
      };

      runCheck();
      pollTimer = window.setInterval(runCheck, detectionIntervalMs);
    };

    void startDetection();

    return () => {
      cancelled = true;
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
      }
      videoTrack.removeEventListener('ended', handleTrackEnded);
      closeDetector();
      if (hiddenVideoEl) {
        hiddenVideoEl.srcObject = null;
        hiddenVideoEl.remove();
        hiddenVideoEl = null;
      }
    };
  }, [
    active,
    focusMode,
    cameraStream,
    videoElementRef,
    detectionIntervalMs,
    closeDetector,
    triggerInterrupt,
  ]);

  useEffect(() => {
    return () => stopAllCameraTracks();
  }, [stopAllCameraTracks]);

  return {
    cameraActive,
    presenceStatus,
    presenceStatusLabel: PRESENCE_STATUS_LABELS[presenceStatus],
    detectorError,
    objectDetectorStatus,
    objectDetectorError,
    phoneReminder,
    multiPersonReminder,
    dismissPhoneReminder,
    recheckPhoneReminder,
    dismissMultiPersonReminder,
    absenceWarning,
    graceCountdown,
    secondaryWarning,
    stopAllCameraTracks,
    suppressInterrupts,
  };
}
