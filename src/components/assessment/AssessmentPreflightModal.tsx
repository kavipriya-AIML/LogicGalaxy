import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Maximize2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { FocusMode } from '../../types';
import {
  buildCameraConstraints,
  getCameraKindBadge,
  hasLiveVideoTrack,
  isMobileOrTabletDevice,
  loadPreferredCameraId,
  mapCameraError,
  normalizeVideoInputs,
  pickPreferredCamera,
  savePreferredCameraId,
  stopMediaStreamTracks,
  type CameraDeviceOption,
} from '../../utils/cameraDevices';
import {
  createMediaPipeFacePresenceDetector,
  type LocalFacePresenceDetector,
} from '../../utils/facePresenceMonitor';
import {
  createMediaPipeWorkspaceObjectDetector,
  DETECTOR_UNAVAILABLE_MESSAGE,
  POSSIBLE_PHONE_MESSAGE,
  type LocalWorkspaceObjectDetector,
} from '../../utils/workspaceObjectMonitor';

interface AssessmentPreflightModalProps {
  skillName: string;
  modeLabel: string;
  isResuming?: boolean;
  onStart: (params: {
    focusMode: FocusMode;
    cameraStream: MediaStream | null;
    cameraLabel: string | null;
  }) => void;
  onCancel: () => void;
}

interface CameraErrorState {
  title: string;
  message: string;
  guidance: string;
}

export function AssessmentPreflightModal({
  skillName,
  modeLabel,
  isResuming = false,
  onStart,
  onCancel,
}: AssessmentPreflightModalProps) {
  const [agreeFullscreen, setAgreeFullscreen] = useState(false);
  const [agreeExitPolicy, setAgreeExitPolicy] = useState(false);
  const [consentCamera, setConsentCamera] = useState(false);

  const [devices, setDevices] = useState<CameraDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [selectionNote, setSelectionNote] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [activeCameraLabel, setActiveCameraLabel] = useState<string | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [previewInfo, setPreviewInfo] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<CameraErrorState | null>(null);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [showDeviceHelp, setShowDeviceHelp] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testingDetection, setTestingDetection] = useState(false);
  const [detectionTestStatus, setDetectionTestStatus] = useState<string | null>(null);
  const [detectionTestTone, setDetectionTestTone] = useState<'neutral' | 'ok' | 'warn'>('neutral');

  const [fullscreenError, setFullscreenError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const previewRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const handedOffRef = useRef(false);
  const testFaceDetRef = useRef<LocalFacePresenceDetector | null>(null);
  const testObjDetRef = useRef<LocalWorkspaceObjectDetector | null>(null);
  const testTimerRef = useRef<number | null>(null);
  const selectedDeviceIdRef = useRef<string>('');
  selectedDeviceIdRef.current = selectedDeviceId;

  const isMobile = isMobileOrTabletDevice();
  const fullscreenSupported =
    typeof document !== 'undefined' &&
    Boolean(document.documentElement.requestFullscreen) &&
    document.fullscreenEnabled !== false;

  const stopDetectionTest = useCallback(() => {
    if (testTimerRef.current !== null) {
      window.clearInterval(testTimerRef.current);
      testTimerRef.current = null;
    }
    if (testFaceDetRef.current) {
      testFaceDetRef.current.close();
      testFaceDetRef.current = null;
    }
    if (testObjDetRef.current) {
      testObjDetRef.current.close();
      testObjDetRef.current = null;
    }
    setTestingDetection(false);
  }, []);

  const stopPreviewCamera = useCallback(() => {
    stopDetectionTest();
    setDetectionTestStatus(null);
    if (streamRef.current) {
      stopMediaStreamTracks(streamRef.current);
      streamRef.current = null;
    }
    if (previewRef.current) {
      previewRef.current.srcObject = null;
    }
    setCameraStream(null);
    setActiveCameraLabel(null);
    setIsPreviewPlaying(false);
    setPreviewInfo(null);
    setTestResult(null);
  }, [stopDetectionTest]);

  // Release camera tracks & test detectors on unmount if not handed off to the assessment session
  useEffect(() => {
    return () => {
      stopDetectionTest();
      if (!handedOffRef.current && streamRef.current) {
        stopMediaStreamTracks(streamRef.current);
        streamRef.current = null;
      }
    };
  }, [stopDetectionTest]);

  // Attach MediaStream to <video> and ONLY mark Camera Active once real frames are playing
  useEffect(() => {
    const video = previewRef.current;
    if (!video || !cameraStream) {
      setIsPreviewPlaying(false);
      setPreviewInfo(null);
      return;
    }

    let cancelled = false;
    video.srcObject = cameraStream;
    setIsPreviewPlaying(false);

    const markPlayingIfReady = () => {
      if (cancelled || !video) return;
      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0 && hasLiveVideoTrack(cameraStream)) {
        setIsPreviewPlaying(true);
        setPreviewInfo(`${video.videoWidth}×${video.videoHeight}`);
        setCameraError(null);
      }
    };

    const handleEnded = () => {
      if (cancelled) return;
      setIsPreviewPlaying(false);
      setPreviewInfo(null);
      setCameraError({
        title: 'Camera Disconnected',
        message: 'The active camera stream stopped unexpectedly.',
        guidance: 'Click Refresh Camera List and select your laptop camera to reconnect.',
      });
    };

    video.addEventListener('loadedmetadata', markPlayingIfReady);
    video.addEventListener('canplay', markPlayingIfReady);
    video.addEventListener('playing', markPlayingIfReady);
    const tracks = cameraStream.getVideoTracks();
    for (const track of tracks) {
      track.addEventListener('ended', handleEnded);
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          markPlayingIfReady();
        })
        .catch(() => {
          if (!cancelled) {
            setIsPreviewPlaying(false);
            setCameraError({
              title: 'Preview Playback Failed',
              message: 'The browser opened a stream, but video playback could not start.',
              guidance: 'Click Test Camera or choose another device from the dropdown.',
            });
          }
        });
    } else {
      markPlayingIfReady();
    }

    // Safety check if stream reports no video frames after 4s (e.g., blocked shutter / virtual camera idle)
    const frameTimeout = window.setTimeout(() => {
      if (cancelled) return;
      if (!(video.readyState >= 2 && video.videoWidth > 0 && hasLiveVideoTrack(cameraStream))) {
        setIsPreviewPlaying(false);
        setCameraError({
          title: 'No Live Video Frames Detected',
          message: 'A camera was opened, but no live image is arriving yet.',
          guidance:
            'If a phone link or virtual camera is selected, switch to your laptop built-in webcam below. Also check any physical camera shutter switch.',
        });
      }
    }, 4000);

    return () => {
      cancelled = true;
      window.clearTimeout(frameTimeout);
      video.removeEventListener('loadedmetadata', markPlayingIfReady);
      video.removeEventListener('canplay', markPlayingIfReady);
      video.removeEventListener('playing', markPlayingIfReady);
      for (const track of tracks) {
        track.removeEventListener('ended', handleEnded);
      }
    };
  }, [cameraStream]);

  const enumerateVideoDevices = useCallback(async (): Promise<CameraDeviceOption[]> => {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    const raw = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = normalizeVideoInputs(raw);
    setDevices(videoDevices);
    return videoDevices;
  }, []);

  // Listen for plug/unplug camera changes when consented
  useEffect(() => {
    if (!consentCamera || !navigator.mediaDevices?.addEventListener) return;
    const handleDeviceChange = () => {
      void enumerateVideoDevices().then((list) => {
        if (selectedDeviceIdRef.current && !list.some((d) => d.deviceId === selectedDeviceIdRef.current)) {
          setCameraError({
            title: 'Selected Camera Disconnected',
            message: 'The camera you selected is no longer connected.',
            guidance: 'Choose another camera from the dropdown and click Change Camera.',
          });
          stopPreviewCamera();
        }
      });
    };
    navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
    };
  }, [consentCamera, enumerateVideoDevices, stopPreviewCamera]);

  const openSpecificCamera = useCallback(
    async (deviceId: string, deviceList: CameraDeviceOption[]) => {
      setCameraError(null);
      setTestResult(null);
      // Always stop existing tracks before opening another device
      stopPreviewCamera();

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError({
          title: 'Unsupported Browser or Context',
          message: 'Camera access is not available here (HTTPS or localhost is required).',
          guidance: 'You can continue without a webcam in Fullscreen or Standard Accessible Mode.',
        });
        return;
      }

      setCameraBusy(true);
      try {
        const constraints = buildCameraConstraints(deviceId, isMobile);
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        const track = stream.getVideoTracks()[0];
        const actualLabel =
          track?.label?.trim() ||
          deviceList.find((d) => d.deviceId === deviceId)?.label ||
          'Selected Camera';

        streamRef.current = stream;
        setCameraStream(stream);
        setSelectedDeviceId(deviceId);
        setActiveCameraLabel(actualLabel);
        savePreferredCameraId(deviceId);
      } catch (err) {
        // NEVER silently fall back to another (e.g., phone) camera!
        setCameraError(mapCameraError(err));
        stopPreviewCamera();
      } finally {
        setCameraBusy(false);
      }
    },
    [isMobile, stopPreviewCamera]
  );

  const handleEnableCamera = async () => {
    setCameraError(null);
    setSelectionNote(null);
    setTestResult(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError({
        title: 'Unsupported Browser or Context',
        message: 'Camera access is not available in this browser or context (HTTPS/localhost required).',
        guidance: 'You can continue without a webcam or open LogicGalaxy over HTTPS/localhost.',
      });
      return;
    }

    setCameraBusy(true);
    try {
      // First check what devices are already known (with labels if permission was already granted)
      let currentDevices = await enumerateVideoDevices();
      const labelsHidden = currentDevices.length === 0 || currentDevices.every((d) => d.kind === 'unknown' && d.label.includes('hidden until permission'));

      let tempStream: MediaStream | null = null;
      if (labelsHidden) {
        // Request a video-only probe stream solely to unlock browser permission & reveal real device labels
        tempStream = await navigator.mediaDevices.getUserMedia(buildCameraConstraints(null, isMobile));
        currentDevices = await enumerateVideoDevices();
      }

      if (currentDevices.length === 0) {
        stopMediaStreamTracks(tempStream);
        setCameraError(mapCameraError({ name: 'NotFoundError' }));
        return;
      }

      const savedId = loadPreferredCameraId();
      const pick = pickPreferredCamera(currentDevices, isMobile, savedId);
      setSelectionNote(pick.reason);

      if (!pick.device) {
        // Ambiguous or only phone/virtual cameras found — release probe stream and ask user to choose explicitly
        stopMediaStreamTracks(tempStream);
        setShowDeviceHelp(true);
        setCameraBusy(false);
        return;
      }

      // Check whether the temporary probe stream is already using the preferred device
      const tempTrack = tempStream?.getVideoTracks()[0];
      const tempSettingsId = tempTrack?.getSettings?.().deviceId;
      if (tempStream && tempSettingsId && tempSettingsId === pick.device.deviceId) {
        streamRef.current = tempStream;
        setCameraStream(tempStream);
        setSelectedDeviceId(pick.device.deviceId);
        setActiveCameraLabel(tempTrack?.label?.trim() || pick.device.label);
        savePreferredCameraId(pick.device.deviceId);
      } else {
        // Always release the probe stream before requesting the exact preferred laptop camera
        stopMediaStreamTracks(tempStream);
        const exactStream = await navigator.mediaDevices.getUserMedia(
          buildCameraConstraints(pick.device.deviceId, isMobile)
        );
        const exactTrack = exactStream.getVideoTracks()[0];
        streamRef.current = exactStream;
        setCameraStream(exactStream);
        setSelectedDeviceId(pick.device.deviceId);
        setActiveCameraLabel(exactTrack?.label?.trim() || pick.device.label);
        savePreferredCameraId(pick.device.deviceId);
      }
    } catch (err) {
      setCameraError(mapCameraError(err));
      stopPreviewCamera();
    } finally {
      setCameraBusy(false);
    }
  };

  const handleRefreshDevices = async () => {
    setCameraError(null);
    setTestResult(null);
    try {
      const updated = await enumerateVideoDevices();
      if (updated.length === 0) {
        setSelectionNote('No cameras detected. Check Windows Privacy settings or unplug/reconnect your webcam.');
      } else {
        setSelectionNote(`Found ${updated.length} camera device${updated.length === 1 ? '' : 's'}.`);
      }
    } catch (err) {
      setCameraError(mapCameraError(err));
    }
  };

  const handleSelectDeviceChange = async (newId: string) => {
    setSelectedDeviceId(newId);
    setTestResult(null);
    if (!newId) return;
    if (cameraStream) {
      await openSpecificCamera(newId, devices);
    } else {
      savePreferredCameraId(newId);
    }
  };

  const handleTestCamera = async () => {
    setTestResult(null);
    const targetId = selectedDeviceId || devices[0]?.deviceId;
    if (!targetId) {
      await handleEnableCamera();
      return;
    }
    if (!cameraStream || activeCameraLabel !== devices.find((d) => d.deviceId === targetId)?.label) {
      await openSpecificCamera(targetId, devices);
      return;
    }
    const video = previewRef.current;
    if (video && video.readyState >= 2 && video.videoWidth > 0 && hasLiveVideoTrack(cameraStream)) {
      setIsPreviewPlaying(true);
      setPreviewInfo(`${video.videoWidth}×${video.videoHeight}`);
      setTestResult(`Working · ${activeCameraLabel ?? 'Selected camera'} (${video.videoWidth}×${video.videoHeight})`);
    } else {
      setIsPreviewPlaying(false);
      setCameraError({
        title: 'Camera Test Did Not Detect Live Video',
        message: 'No live video frames were received from the selected camera.',
        guidance: 'Choose a different camera from the dropdown or check that no other app is locking it.',
      });
    }
  };

  const handleTestDetection = async () => {
    if (testingDetection) {
      stopDetectionTest();
      setDetectionTestStatus('Detection test stopped.');
      setDetectionTestTone('neutral');
      return;
    }
    const video = previewRef.current;
    if (!video || !cameraStream || !hasLiveVideoTrack(cameraStream)) {
      setDetectionTestStatus('Enable your camera first to test local detection.');
      setDetectionTestTone('warn');
      return;
    }

    stopDetectionTest();
    setTestingDetection(true);
    setDetectionTestTone('neutral');
    setDetectionTestStatus('Loading local MediaPipe face & object detectors...');

    let faceDet: LocalFacePresenceDetector | null = null;
    let objDet: LocalWorkspaceObjectDetector | null = null;
    try {
      faceDet = await createMediaPipeFacePresenceDetector();
    } catch {
      faceDet = null;
    }
    try {
      objDet = await createMediaPipeWorkspaceObjectDetector();
    } catch {
      objDet = null;
    }

    testFaceDetRef.current = faceDet;
    testObjDetRef.current = objDet;

    if (!faceDet && !objDet) {
      setTestingDetection(false);
      setDetectionTestTone('warn');
      setDetectionTestStatus(DETECTOR_UNAVAILABLE_MESSAGE);
      return;
    }

    const run = () => {
      const el = previewRef.current;
      if (!el || el.readyState < 2 || el.videoWidth <= 0) {
        setDetectionTestStatus('Waiting for valid video frames...');
        setDetectionTestTone('neutral');
        return;
      }
      let faces = 0;
      let phoneVisible = false;
      let phonePct = 0;
      let people = 0;
      let tabletHint = false;
      try {
        if (testFaceDetRef.current) {
          faces = testFaceDetRef.current.detectFaceCount(el) ?? 0;
        }
        if (testObjDetRef.current) {
          const r = testObjDetRef.current.detectObjects(el);
          if (r) {
            phoneVisible = r.phoneDetected;
            phonePct = Math.round(r.phoneScore * 100);
            people = r.personCount;
            tabletHint = r.tabletNote;
          }
        }
      } catch {
        setDetectionTestTone('warn');
        setDetectionTestStatus(DETECTOR_UNAVAILABLE_MESSAGE);
        return;
      }

      const maxPeople = Math.max(faces, people);
      if (phoneVisible) {
        setDetectionTestTone('warn');
        setDetectionTestStatus(`${POSSIBLE_PHONE_MESSAGE} (confidence ~${phonePct}%)`);
      } else if (maxPeople >= 2) {
        setDetectionTestTone('warn');
        setDetectionTestStatus(
          `More than one person may be visible (${maxPeople} detected) · Local observation only`
        );
      } else if (faces === 0) {
        setDetectionTestTone('warn');
        setDetectionTestStatus('Your camera cannot currently see your face.');
      } else {
        setDetectionTestTone('ok');
        setDetectionTestStatus(
          `Face detected (${faces}) · ${
            testObjDetRef.current
              ? tabletHint
                ? 'Possible handheld object near frame (uncertain)'
                : 'No phone detected'
              : 'Object detector unavailable'
          } · ${Math.max(1, maxPeople)} person in view`
        );
      }
    };

    run();
    testTimerRef.current = window.setInterval(run, 600);
  };

  const handleToggleCameraConsent = (checked: boolean) => {
    setConsentCamera(checked);
    setCameraError(null);
    setSelectionNote(null);
    setTestResult(null);
    if (!checked) {
      stopPreviewCamera();
    } else if (typeof navigator.mediaDevices?.enumerateDevices === 'function') {
      void enumerateVideoDevices();
    }
  };

  const handleStartFocused = async () => {
    if (!agreeFullscreen || !agreeExitPolicy) return;
    setFullscreenError(null);
    if (!fullscreenSupported) {
      setFullscreenError(
        'Fullscreen mode is not supported on this device/browser. Please use Standard Accessible Mode below.'
      );
      return;
    }
    setStarting(true);
    try {
      // If user checked webcam consent without enabling a camera yet, ask explicitly instead of silently downgrading
      if (consentCamera && (!streamRef.current || !hasLiveVideoTrack(streamRef.current))) {
        setCameraError({
          title: 'Camera Not Connected Yet',
          message: 'Please click Enable Camera to connect your webcam, or uncheck webcam consent to continue without a camera.',
          guidance: 'You can also choose Standard Accessible Mode below if you prefer not to use a camera.',
        });
        setStarting(false);
        return;
      }

      await document.documentElement.requestFullscreen();
      if (!document.fullscreenElement) {
        setFullscreenError(
          'Fullscreen could not be confirmed. Allow fullscreen and try again, or use Standard Accessible Mode below.'
        );
        setStarting(false);
        return;
      }
      // Always release test detectors before handing the MediaStream off to AssessmentPage
      stopDetectionTest();
      const verifiedLiveStream =
        consentCamera && streamRef.current && hasLiveVideoTrack(streamRef.current)
          ? streamRef.current
          : null;
      if (!verifiedLiveStream && streamRef.current) {
        stopMediaStreamTracks(streamRef.current);
        streamRef.current = null;
      }
      handedOffRef.current = true;
      onStart({
        focusMode: verifiedLiveStream ? 'fullscreen_camera' : 'fullscreen',
        cameraStream: verifiedLiveStream,
        cameraLabel: verifiedLiveStream ? activeCameraLabel : null,
      });
    } catch {
      setFullscreenError(
        'Fullscreen permission was blocked by the browser. Click again to retry or continue in Standard Accessible Mode.'
      );
      setStarting(false);
    }
  };

  const handleStartAccessible = () => {
    stopPreviewCamera();
    handedOffRef.current = true;
    onStart({ focusMode: 'standard', cameraStream: null, cameraLabel: null });
  };

  const canStartFocused = agreeFullscreen && agreeExitPolicy && !starting;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="glass-panel space-y-6 rounded-3xl border border-cyan-500/35 p-6 sm:p-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Maximize2 className="h-3.5 w-3.5" />
            <span>{modeLabel}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Prepare for Your Assessment
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            {isResuming
              ? `Ready to resume your saved ${skillName} assessment from the next unanswered question. Previously submitted answers remain read-only.`
              : `Configure your environment for ${skillName}. Standard accessible mode is always available if you prefer not to use fullscreen or a camera.`}
          </p>
        </div>

        {/* Required Fullscreen Checkboxes */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-space-950/75 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Focused Fullscreen Policy (Required for Fullscreen Mode)
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-200">
            <input
              type="checkbox"
              checked={agreeFullscreen}
              onChange={(e) => setAgreeFullscreen(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-600 accent-cyan-400"
            />
            <span>I agree to enter fullscreen during this assessment.</span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-200">
            <input
              type="checkbox"
              checked={agreeExitPolicy}
              onChange={(e) => setAgreeExitPolicy(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-600 accent-cyan-400"
            />
            <span>
              I understand that leaving fullscreen (such as pressing Escape) or switching away will
              pause my assessment, save my progress, and return me to the Dashboard. I will stay
              signed in and can resume anytime.
            </span>
          </label>
          <p className="text-[11px] text-slate-400">
            Note: A web browser cannot prevent switching tabs or opening other applications. This
            mode only responds transparently after an exit or visibility change occurs.
          </p>
        </div>

        {/* Optional Webcam Focus Monitoring & Camera Settings */}
        <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-200">
              <Camera className="h-3.5 w-3.5" />
              <span>Optional Webcam Focus Monitoring · Camera Settings</span>
            </div>
            <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
              Optional · Local Only
            </span>
          </div>

          <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-200">
            <input
              type="checkbox"
              checked={consentCamera}
              onChange={(e) => handleToggleCameraConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-600 accent-violet-400"
            />
            <span>I consent to using my webcam for local focus monitoring during this assessment.</span>
          </label>

          <div className="rounded-xl bg-space-950/75 p-3 text-[11px] leading-relaxed text-slate-300">
            <strong className="text-slate-100">Privacy &amp; detection disclosure:</strong> Video
            only (no microphone). When enabled, 100% local on-device MediaPipe models check face
            visibility, possible visible mobile phones (and handheld devices where distinguishable),
            and additional people <em>within the camera&apos;s field of view only</em>. LogicGalaxy
            cannot see objects outside the camera view, uses no facial recognition, never records
            video, never stores screenshots or biometric templates, and never sends frames to
            external servers. Camera observations are uncertain reminders and never label you as
            cheating.
          </div>

          {consentCamera && (
            <div className="space-y-3 pt-1">
              {/* Camera Device Selector */}
              {devices.length > 0 && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="camera-device-select"
                    className="block text-[11px] font-semibold text-violet-100"
                  >
                    Select Camera
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      id="camera-device-select"
                      value={selectedDeviceId}
                      onChange={(e) => void handleSelectDeviceChange(e.target.value)}
                      disabled={cameraBusy}
                      className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-slate-100 focus:border-violet-400 focus:outline-none disabled:opacity-60"
                    >
                      <option value="">Choose a camera...</option>
                      {devices.map((dev) => {
                        const badge = getCameraKindBadge(dev.kind);
                        return (
                          <option key={dev.deviceId} value={dev.deviceId}>
                            {dev.label}
                            {badge ? ` [${badge}]` : ''}
                          </option>
                        );
                      })}
                    </select>
                    <button
                      type="button"
                      disabled={cameraBusy || !selectedDeviceId}
                      onClick={() => void openSpecificCamera(selectedDeviceId, devices)}
                      className="rounded-xl border border-violet-400/50 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-100 hover:bg-violet-500/25 disabled:opacity-50"
                    >
                      Change Camera
                    </button>
                  </div>
                </div>
              )}

              {selectionNote && (
                <p className="text-[11px] text-cyan-200/90">{selectionNote}</p>
              )}

              {/* Camera Controls Row */}
              <div className="flex flex-wrap items-center gap-2">
                {!cameraStream ? (
                  <button
                    type="button"
                    disabled={cameraBusy}
                    onClick={() => void handleEnableCamera()}
                    className="inline-flex items-center gap-2 rounded-xl border border-violet-400/60 bg-violet-500/20 px-4 py-2 text-xs font-bold text-violet-100 hover:bg-violet-500/30 disabled:opacity-60"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>{cameraBusy ? 'Opening camera...' : 'Enable Camera'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={cameraBusy}
                    onClick={stopPreviewCamera}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/45 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 disabled:opacity-60"
                  >
                    <CameraOff className="h-3.5 w-3.5" /> Disable Camera
                  </button>
                )}

                <button
                  type="button"
                  disabled={cameraBusy}
                  onClick={() => void handleRefreshDevices()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh Camera List
                </button>

                <button
                  type="button"
                  disabled={cameraBusy}
                  onClick={() => void handleTestCamera()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400/50 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Test Camera
                </button>

                <button
                  type="button"
                  disabled={cameraBusy || !cameraStream}
                  onClick={() => void handleTestDetection()}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                    testingDetection
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                      : 'border-cyan-500/50 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-500/25'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{testingDetection ? 'Stop Detection Test' : 'Test Camera Detection'}</span>
                </button>
              </div>

              {detectionTestStatus && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-xl border px-3 py-2 text-[11px] ${
                    detectionTestTone === 'ok'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                      : detectionTestTone === 'warn'
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                      : 'border-slate-700 bg-space-950/75 text-slate-200'
                  }`}
                >
                  <strong className="mr-1.5 uppercase tracking-wider text-[10px]">
                    Detection Status:
                  </strong>
                  {detectionTestStatus}
                </div>
              )}

              {/* Live Preview (ONLY shows green Camera Active when actual video frames are playing) */}
              {cameraStream && (
                <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-800 bg-space-950/75 p-3">
                  <div
                    className={`relative overflow-hidden rounded-xl border bg-black ${
                      isPreviewPlaying ? 'border-emerald-500/60' : 'border-amber-500/50'
                    }`}
                  >
                    <video
                      ref={previewRef}
                      autoPlay
                      muted
                      playsInline
                      className="h-24 w-36 object-cover"
                    />
                    {isPreviewPlaying ? (
                      <span className="absolute bottom-1 left-1 inline-flex items-center gap-1 rounded bg-black/80 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Camera Active
                      </span>
                    ) : (
                      <span className="absolute bottom-1 left-1 inline-flex items-center gap-1 rounded bg-black/80 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                        Starting video...
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1 text-xs">
                    <div className="truncate font-semibold text-white">
                      {activeCameraLabel ?? 'Selected Camera'}
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {isPreviewPlaying
                        ? `Live video verified${previewInfo ? ` · ${previewInfo}` : ''} · Video only`
                        : 'Waiting for live video frames from this device...'}
                    </div>
                    {testResult && (
                      <div className="text-[11px] font-semibold text-emerald-300">{testResult}</div>
                    )}
                  </div>
                </div>
              )}

              {/* Windows / Browser Site Settings Guidance */}
              <div className="rounded-xl border border-slate-800/80 bg-space-950/50">
                <button
                  type="button"
                  onClick={() => setShowDeviceHelp((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[11px] font-semibold text-slate-300 hover:text-white"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-cyan-300" />
                    Seeing your phone or a virtual camera instead of your laptop webcam?
                  </span>
                  {showDeviceHelp ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                {showDeviceHelp && (
                  <ul className="space-y-1.5 border-t border-slate-800 px-4 py-2.5 text-[11px] leading-relaxed text-slate-300">
                    <li>
                      • Windows or your browser may select a connected mobile phone (for example,
                      Phone Link) or a virtual camera by default.
                    </li>
                    <li>
                      • Pick your laptop&apos;s built-in camera (often labeled <em>Integrated</em>,{' '}
                      <em>HD Webcam</em>, or <em>User Facing</em>) in the <strong>Select Camera</strong>{' '}
                      menu above and click <strong>Change Camera</strong>.
                    </li>
                    <li>
                      • In Chrome or Edge: click the site icon in the address bar →{' '}
                      <strong>Site settings</strong> → <strong>Camera</strong>, and select your
                      built-in laptop webcam.
                    </li>
                    <li>
                      • On Windows 11/10: check <strong>Settings → Bluetooth &amp; devices → Mobile
                      devices</strong> (or Camera privacy settings) if Phone Link keeps overriding
                      the default camera.
                    </li>
                  </ul>
                )}
              </div>
            </div>
          )}

          {cameraError && (
            <div role="alert" className="space-y-1 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-[11px] text-amber-100">
              <div className="flex items-center gap-1.5 font-bold text-amber-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{cameraError.title}</span>
              </div>
              <p>{cameraError.message}</p>
              <p className="text-amber-100/85">{cameraError.guidance}</p>
            </div>
          )}
        </div>

        {fullscreenError && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{fullscreenError}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-700 bg-space-900 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              Back
            </button>
            <button
              type="button"
              disabled={!canStartFocused}
              onClick={() => void handleStartFocused()}
              className="glow-cyan inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-sm font-bold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{starting ? 'Entering Fullscreen...' : 'Start Assessment'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleStartAccessible}
            className="w-full rounded-xl border border-slate-700/80 bg-space-950/60 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/50 hover:text-white"
          >
            Continue in Standard Accessible Mode (No Fullscreen or Camera Required)
          </button>
        </div>
      </div>
    </div>
  );
}
