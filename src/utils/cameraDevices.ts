export type CameraDeviceKind = 'integrated' | 'phone_or_virtual' | 'external' | 'unknown';

export interface CameraDeviceOption {
  deviceId: string;
  label: string;
  kind: CameraDeviceKind;
  isVirtualOrPhone: boolean;
}

const CAMERA_PREF_STORAGE_KEY = 'logicgalaxy_preferred_camera_device_id';

const INTEGRATED_PATTERNS = [
  /\bintegrated\b/i,
  /\bbuilt[- ]?in\b/i,
  /\binternal\b/i,
  /\blaptop\b/i,
  /\bwebcam\b/i,
  /\bhd camera\b/i,
  /\bhd user facing\b/i,
  /\buser[- ]?facing\b/i,
  /\bfront camera\b/i,
  /\bfacet(ime)?\b/i,
  /\btruevision\b/i,
  /\bchicony\b/i,
  /\bbisoncam\b/i,
  /\beasycamera\b/i,
  /\bsurface camera front\b/i,
  /\busb2\.0 hd uvc webcam\b/i,
  /\bir camera\b/i,
];

const PHONE_OR_VIRTUAL_PATTERNS = [
  /\bphone\s*link\b/i,
  /\bwindows virtual camera\b/i,
  /\bcontinuity camera\b/i,
  /\biriun\b/i,
  /\bdroidcam\b/i,
  /\bepoccam\b/i,
  /\bcamo\b/i,
  /\bobs\b/i,
  /\bvirtual\b/i,
  /\bsnap camera\b/i,
  /\bmmhmm\b/i,
  /\bxsplit\b/i,
  /\bmanycam\b/i,
  /\bphone\b/i,
  /\bandroid\b/i,
  /\biphone\b/i,
  /\bipads?\b/i,
  /\bpixel\b/i,
  /\bsamsung\b/i,
  /\boneplus\b/i,
  /\bxiaomi\b/i,
  /\bredmi\b/i,
  /\brealme\b/i,
  /\bvivo\b/i,
  /\boppo\b/i,
  /\bmotorola\b/i,
  /\bmobile\b/i,
  /\bwireless\b/i,
];

const EXTERNAL_PATTERNS = [
  /\blogitech\b/i,
  /\bbrio\b/i,
  /\bc9\d\d\b/i,
  /\bstreamcam\b/i,
  /\braze?r\b/i,
  /\bkiyo\b/i,
  /\belgato\b/i,
  /\bfacecam\b/i,
  /\banker\b/i,
  /\bexternal\b/i,
];

/**
 * Heuristic check to distinguish mobile/tablet browsers from desktop/laptop browsers.
 * Never claims certainty — used only to decide default camera preference.
 */
export function isMobileOrTabletDevice(nav?: Pick<Navigator, 'userAgent' | 'maxTouchPoints'>): boolean {
  const source = nav ?? (typeof navigator !== 'undefined' ? navigator : undefined);
  if (!source) return false;
  const ua = source.userAgent ?? '';
  if (/Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle/i.test(ua)) return true;
  // iPadOS reports MacIntel with multi-touch
  if (/Macintosh/i.test(ua) && (source.maxTouchPoints ?? 0) > 1) return true;
  return false;
}

/**
 * Classifies a real browser-reported camera label.
 * Order matters:
 * 1. Phone/virtual BEFORE integrated (e.g. "Phone Link Integrated Virtual Camera")
 * 2. External USB brands BEFORE generic "webcam" (e.g. "Logitech C920 HD Pro Webcam")
 * 3. Built-in / integrated laptop cameras
 */
export function classifyCameraLabel(label: string): CameraDeviceKind {
  const trimmed = label.trim();
  if (!trimmed) return 'unknown';
  if (PHONE_OR_VIRTUAL_PATTERNS.some((re) => re.test(trimmed))) return 'phone_or_virtual';
  if (EXTERNAL_PATTERNS.some((re) => re.test(trimmed))) return 'external';
  if (INTEGRATED_PATTERNS.some((re) => re.test(trimmed))) return 'integrated';
  return 'unknown';
}

export function getCameraKindBadge(kind: CameraDeviceKind): string | null {
  switch (kind) {
    case 'integrated':
      return 'Built-in / Laptop';
    case 'phone_or_virtual':
      return 'Phone / Virtual';
    case 'external':
      return 'External USB';
    default:
      return null;
  }
}

export function normalizeVideoInputs(devices: MediaDeviceInfo[]): CameraDeviceOption[] {
  return devices
    .filter((d) => d.kind === 'videoinput' && Boolean(d.deviceId))
    .map((d, index) => {
      // Never invent hardware brand names when labels are blank before permission grant.
      const label = d.label?.trim() || `Camera ${index + 1} (label hidden until permission granted)`;
      const kind = classifyCameraLabel(d.label ?? '');
      return {
        deviceId: d.deviceId,
        label,
        kind,
        isVirtualOrPhone: kind === 'phone_or_virtual',
      };
    });
}

export interface PreferredCameraChoice {
  device: CameraDeviceOption | null;
  reason: string;
  needsManualSelection: boolean;
}

/**
 * Selects the best default camera from real browser-enumerated devices:
 * 1. If a saved deviceId still exists, honor the user's explicit prior choice.
 * 2. On desktop/laptop, strongly prefer an `integrated` webcam over phone/virtual cameras.
 *    If multiple non-phone cameras exist or identity is ambiguous, flag `needsManualSelection`.
 * 3. Never silently pick a phone/virtual camera when a real camera exists.
 */
export function pickPreferredCamera(
  devices: CameraDeviceOption[],
  isMobile: boolean,
  savedDeviceId?: string | null
): PreferredCameraChoice {
  if (devices.length === 0) {
    return {
      device: null,
      reason: 'No video input devices were reported by the browser.',
      needsManualSelection: false,
    };
  }

  if (savedDeviceId) {
    const saved = devices.find((d) => d.deviceId === savedDeviceId);
    if (saved) {
      return {
        device: saved,
        reason: 'Using your previously selected camera.',
        needsManualSelection: false,
      };
    }
  }

  if (isMobile) {
    const front = devices.find((d) => /\bfront|user|selfie\b/i.test(d.label));
    return {
      device: front ?? devices[0],
      reason: front
        ? 'Mobile device detected — preferring the front-facing camera.'
        : 'Mobile device detected — select your preferred camera below.',
      needsManualSelection: !front && devices.length > 1,
    };
  }

  // Desktop / laptop preference: built-in integrated webcam first
  const integrated = devices.filter((d) => d.kind === 'integrated');
  if (integrated.length === 1) {
    return {
      device: integrated[0],
      reason: 'Desktop browser detected — preferring your built-in laptop camera.',
      needsManualSelection: false,
    };
  }
  if (integrated.length > 1) {
    return {
      device: integrated[0],
      reason: 'Multiple built-in cameras detected — please confirm which camera you want to use.',
      needsManualSelection: true,
    };
  }

  // External USB camera before phone/virtual camera
  const external = devices.filter((d) => d.kind === 'external');
  if (external.length >= 1) {
    return {
      device: external[0],
      reason: 'No labeled built-in webcam found — defaulting to the connected external camera. You can change it below.',
      needsManualSelection: devices.length > 1,
    };
  }

  // Unknown-label devices (not known to be phone/virtual)
  const unknown = devices.filter((d) => d.kind === 'unknown');
  if (unknown.length === 1 && devices.length === 1) {
    return {
      device: unknown[0],
      reason: 'Only one camera was reported by your browser.',
      needsManualSelection: false,
    };
  }
  if (unknown.length >= 1) {
    return {
      device: null,
      reason:
        'Your browser did not clearly identify which camera is built in. Please choose your laptop camera from the dropdown.',
      needsManualSelection: true,
    };
  }

  // Only phone/virtual cameras exist — do NOT silently activate them
  return {
    device: null,
    reason:
      'Only a phone or virtual camera was detected. Select it explicitly if intended, or check Windows/browser camera settings for your built-in webcam.',
    needsManualSelection: true,
  };
}

export function buildCameraConstraints(deviceId?: string | null, isMobile = false): MediaStreamConstraints {
  if (deviceId) {
    return {
      video: {
        deviceId: { exact: deviceId },
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
      audio: false, // Video ONLY — never request microphone
    };
  }
  return {
    video: isMobile
      ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
      : { width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  };
}

export function mapCameraError(err: unknown): {
  title: string;
  message: string;
  guidance: string;
} {
  const name =
    err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name) : '';

  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return {
        title: 'Camera Permission Denied',
        message: 'Camera access was blocked by your browser or operating system.',
        guidance:
          'Click the lock or camera icon in your browser address bar, allow Camera permission, and select your laptop webcam in site settings.',
      };
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return {
        title: 'No Camera Found',
        message: 'No matching camera device was found.',
        guidance:
          'Click Refresh Camera List, verify your laptop camera privacy shutter/switch is open, or choose another device.',
      };
    case 'NotReadableError':
    case 'TrackStartError':
      return {
        title: 'Camera Is Busy',
        message: 'Another app or tab (such as Teams, Zoom, Meet, or Camera) is currently using this camera.',
        guidance:
          'Close other apps using the camera and click Test Camera or choose another camera from the dropdown.',
      };
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return {
        title: 'Selected Camera Unavailable',
        message: 'The camera you selected is disconnected or does not support the requested video constraint.',
        guidance:
          'LogicGalaxy will not silently switch to a phone or virtual camera. Refresh the camera list and pick another device.',
      };
    case 'SecurityError':
      return {
        title: 'Secure Context Required',
        message: 'Camera access requires HTTPS or localhost.',
        guidance: 'Open LogicGalaxy over https:// or http://localhost and try again.',
      };
    case 'AbortError':
      return {
        title: 'Camera Connection Interrupted',
        message: 'Starting the camera was interrupted before a video feed could open.',
        guidance: 'Try clicking Test Camera again or select another device.',
      };
    default:
      return {
        title: 'Laptop Camera Unavailable',
        message: 'Your selected camera could not be started.',
        guidance:
          'Check browser camera permissions or choose another device. Windows or browser settings may currently default to a connected phone or virtual camera.',
      };
  }
}

export function loadPreferredCameraId(): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(CAMERA_PREF_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function savePreferredCameraId(deviceId: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (!deviceId) {
      localStorage.removeItem(CAMERA_PREF_STORAGE_KEY);
    } else {
      localStorage.setItem(CAMERA_PREF_STORAGE_KEY, deviceId);
    }
  } catch {
    // ignore storage errors
  }
}

export function stopMediaStreamTracks(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // ignore
    }
  }
}

export function hasLiveVideoTrack(stream: MediaStream | null | undefined): boolean {
  if (!stream) return false;
  return stream.getVideoTracks().some((t) => t.readyState === 'live' && t.enabled);
}
