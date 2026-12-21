import type {
  TutorLanguageMode,
  TutorResolvedLanguage,
  TutorSpeechSpeed,
  TutorVoiceStyle,
} from '../types';

export interface VoiceStylePreset {
  id: TutorVoiceStyle;
  label: string;
  description: string;
  rateMultiplier: number;
  pitch: number;
}

export const VOICE_STYLE_PRESETS: Record<TutorVoiceStyle, VoiceStylePreset> = {
  soft: {
    id: 'soft',
    label: 'Soft Teacher',
    description: 'Gentle, warm, calm classroom pace.',
    rateMultiplier: 0.94,
    pitch: 1.0,
  },
  calm: {
    id: 'calm',
    label: 'Calm Teacher',
    description: 'Steady, relaxed delivery with gentle pauses.',
    rateMultiplier: 0.9,
    pitch: 0.96,
  },
  friendly: {
    id: 'friendly',
    label: 'Friendly Teacher',
    description: 'Warm, encouraging tone with subtle inflection.',
    rateMultiplier: 0.98,
    pitch: 1.05,
  },
  professional: {
    id: 'professional',
    label: 'Clear Professional',
    description: 'Crisp, neutral instructional pacing.',
    rateMultiplier: 1.0,
    pitch: 1.0,
  },
};

export const SPEECH_SPEED_MULTIPLIERS: Record<TutorSpeechSpeed, number> = {
  slow: 0.82,
  normal: 0.94,
  fast: 1.08,
};

export interface AvailableVoiceOption {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
  isTamil: boolean;
  isIndianEnglish: boolean;
}

export function getAvailableBrowserVoices(): AvailableVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const raw = window.speechSynthesis.getVoices() ?? [];
  return raw.map((v) => {
    const langLower = (v.lang ?? '').toLowerCase();
    const isTamil = langLower === 'ta' || langLower.startsWith('ta-');
    const isIndianEnglish = langLower === 'en-in';
    return {
      name: v.name,
      lang: v.lang,
      localService: Boolean(v.localService),
      default: Boolean(v.default),
      isTamil,
      isIndianEnglish,
    };
  });
}

export interface VoiceCapabilities {
  hasTamilVoice: boolean;
  hasIndianEnglishVoice: boolean;
  hasAnyVoice: boolean;
  recommendedTamilVoice: AvailableVoiceOption | null;
  recommendedEnglishVoice: AvailableVoiceOption | null;
}

/**
 * Inspects actual voices reported by the browser speechSynthesis API.
 * Never invents Tamil or Indian English voice support when missing.
 */
export function inspectVoiceCapabilities(voices: AvailableVoiceOption[]): VoiceCapabilities {
  const tamilVoices = voices.filter((v) => v.isTamil);
  const indianEnVoices = voices.filter((v) => v.isIndianEnglish);
  const genericEnVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  const pickGentle = (list: AvailableVoiceOption[]): AvailableVoiceOption | null => {
    if (list.length === 0) return null;
    // Prefer gentle-sounding named voices if actually present, without inventing names
    const preferred = list.find((v) =>
      /female|natural|google|samantha|heera|pallavi|valluvar|lekha|veena|aria|neerja|priya|kalpana/i.test(
        v.name
      )
    );
    return preferred ?? list[0];
  };

  return {
    hasTamilVoice: tamilVoices.length > 0,
    hasIndianEnglishVoice: indianEnVoices.length > 0,
    hasAnyVoice: voices.length > 0,
    recommendedTamilVoice: pickGentle(tamilVoices),
    recommendedEnglishVoice: pickGentle(indianEnVoices) ?? pickGentle(genericEnVoices) ?? voices[0] ?? null,
  };
}

export function pickBestVoiceForLanguage(
  voices: AvailableVoiceOption[],
  lang: TutorResolvedLanguage,
  preferredVoiceName?: string
): AvailableVoiceOption | null {
  if (voices.length === 0) return null;

  if (preferredVoiceName) {
    const chosen = voices.find((v) => v.name === preferredVoiceName);
    if (chosen) {
      // Honor explicit choice unless user asks for Tamil and chosen voice isn't Tamil while a real Tamil voice exists
      if (lang !== 'ta' || chosen.isTamil) return chosen;
    }
  }

  const caps = inspectVoiceCapabilities(voices);
  if (lang === 'ta') {
    return caps.recommendedTamilVoice;
  }
  return caps.recommendedEnglishVoice;
}

export function getPreviewSampleText(lang: TutorResolvedLanguage): string {
  switch (lang) {
    case 'ta':
      return 'வணக்கம்! நான் உங்கள் LogicGalaxy AI ஆசிரியர். இந்த கேள்வியை நாம் மெதுவாக, தெளிவாக, படிப்படியாகப் பார்ப்போம்.';
    case 'tanglish':
      return 'Vanakkam! Naan unga LogicGalaxy AI Tutor. Indha question-ai namma calm-aa, step by step-aa easily purinjukalam.';
    default:
      return 'Hello! I am your LogicGalaxy AI Tutor. Let us walk through this idea gently, one clear step at a time.';
  }
}

export function getSpeechRecognitionLang(
  mode: TutorLanguageMode,
  override?: 'ta-IN' | 'en-IN'
): 'ta-IN' | 'en-IN' {
  if (override) return override;
  if (mode === 'ta') return 'ta-IN';
  return 'en-IN';
}

export function computeEffectiveRate(
  style: TutorVoiceStyle,
  speed: TutorSpeechSpeed
): number {
  const preset = VOICE_STYLE_PRESETS[style] ?? VOICE_STYLE_PRESETS.soft;
  const speedMul = SPEECH_SPEED_MULTIPLIERS[speed] ?? SPEECH_SPEED_MULTIPLIERS.normal;
  // Clamp gently to comfortable classroom pacing
  const raw = (preset.rateMultiplier + speedMul) / 2;
  return Math.max(0.72, Math.min(1.18, Number(raw.toFixed(2))));
}

export interface SpeakStepsController {
  stop: () => void;
  pause: () => void;
  resume: () => void;
}

/**
 * Speaks an array of explanation steps gently via browser speechSynthesis,
 * emitting step index highlights and smooth mouth-movement pulses.
 */
export function speakTutorStepsWithBrowser(params: {
  segments: string[];
  lang: TutorResolvedLanguage;
  voiceStyle: TutorVoiceStyle;
  speechSpeed: TutorSpeechSpeed;
  pitchOverride?: number;
  volume: number;
  preferredVoiceName?: string;
  onStart?: () => void;
  onStepChange?: (idx: number) => void;
  onMouthLevel?: (level: number) => void;
  onPauseChange?: (paused: boolean) => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}): SpeakStepsController {
  const {
    segments,
    lang,
    voiceStyle,
    speechSpeed,
    pitchOverride,
    volume,
    preferredVoiceName,
    onStart,
    onStepChange,
    onMouthLevel,
    onPauseChange,
    onEnd,
    onError,
  } = params;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.('Speech synthesis is not supported in this browser. Text explanations remain available.');
    return { stop: () => {}, pause: () => {}, resume: () => {} };
  }

  const cleaned = segments.map((s) => s.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return { stop: () => {}, pause: () => {}, resume: () => {} };
  }

  const voices = getAvailableBrowserVoices();
  const chosenOption = pickBestVoiceForLanguage(voices, lang, preferredVoiceName);
  const rawVoices = window.speechSynthesis.getVoices();
  const rawVoice = chosenOption ? rawVoices.find((v) => v.name === chosenOption.name) ?? null : null;

  if (lang === 'ta' && !chosenOption) {
    onError?.(
      'No Tamil (ta-IN) voice is installed in this browser. Configure GOOGLE_CLOUD_TTS_API_KEY on the server for natural Tamil audio, or switch your voice/language.'
    );
    return { stop: () => {}, pause: () => {}, resume: () => {} };
  }

  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }

  let stopped = false;
  let paused = false;
  let pulseTimer: number | null = null;
  let pauseTimer: number | null = null;
  let idx = 0;

  const preset = VOICE_STYLE_PRESETS[voiceStyle] ?? VOICE_STYLE_PRESETS.soft;
  const rate = computeEffectiveRate(voiceStyle, speechSpeed);
  const effectivePitch =
    typeof pitchOverride === 'number' && Number.isFinite(pitchOverride)
      ? Math.max(0.75, Math.min(1.25, pitchOverride))
      : preset.pitch;
  const safeVol = Math.max(0, Math.min(1, volume));

  const clearTimers = () => {
    if (pulseTimer !== null) {
      window.clearInterval(pulseTimer);
      pulseTimer = null;
    }
    if (pauseTimer !== null) {
      window.clearTimeout(pauseTimer);
      pauseTimer = null;
    }
  };

  const startMouthPulse = () => {
    if (pulseTimer !== null) window.clearInterval(pulseTimer);
    let tick = 0;
    pulseTimer = window.setInterval(() => {
      if (stopped || paused) {
        onMouthLevel?.(0);
        return;
      }
      tick++;
      // Gentle natural speaking cadence
      const wave = 0.25 + 0.65 * Math.abs(Math.sin(tick * 1.15));
      onMouthLevel?.(Number(wave.toFixed(2)));
    }, 110);
  };

  const speakNext = () => {
    if (stopped) return;
    if (idx >= cleaned.length) {
      clearTimers();
      onMouthLevel?.(0);
      onEnd?.();
      return;
    }

    onStepChange?.(idx);
    const utter = new SpeechSynthesisUtterance(cleaned[idx]);
    utter.lang = rawVoice?.lang ?? (lang === 'ta' ? 'ta-IN' : 'en-IN');
    if (rawVoice) utter.voice = rawVoice;
    utter.rate = rate;
    utter.pitch = effectivePitch;
    utter.volume = safeVol;

    utter.onstart = () => {
      if (idx === 0) onStart?.();
      startMouthPulse();
    };
    utter.onboundary = () => {
      if (!stopped && !paused) onMouthLevel?.(0.9);
    };
    utter.onend = () => {
      if (stopped) return;
      onMouthLevel?.(0);
      idx++;
      // Soft natural pause between classroom explanation steps
      pauseTimer = window.setTimeout(speakNext, 260);
    };
    utter.onerror = () => {
      clearTimers();
      onMouthLevel?.(0);
      if (!stopped) {
        onError?.('Voice playback stopped unexpectedly. Text explanations remain available.');
      }
    };

    try {
      window.speechSynthesis.speak(utter);
    } catch {
      clearTimers();
      onMouthLevel?.(0);
      onError?.('Unable to start browser voice playback.');
    }
  };

  speakNext();

  return {
    stop: () => {
      stopped = true;
      paused = false;
      clearTimers();
      onMouthLevel?.(0);
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    },
    pause: () => {
      if (stopped) return;
      paused = true;
      onMouthLevel?.(0);
      onPauseChange?.(true);
      try {
        window.speechSynthesis.pause();
      } catch {
        // ignore
      }
    },
    resume: () => {
      if (stopped) return;
      paused = false;
      onPauseChange?.(false);
      try {
        window.speechSynthesis.resume();
      } catch {
        // ignore
      }
    },
  };
}
