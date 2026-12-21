import { useEffect, useState } from 'react';
import type { TutorAvatarMode, TutorState } from '../../types';

interface TutorAvatarProps {
  avatarMode?: TutorAvatarMode;
  state?: TutorState;
  // Backwards-compatible props
  isSpeaking?: boolean;
  isThinking?: boolean;
  mouthLevel?: number; // 0..1 synced with speech cadence
  reducedMotion?: boolean;
  compact?: boolean;
}

const STATE_META: Record<TutorState, { label: string; dot: string; border: string }> = {
  ready: { label: 'Ready', dot: 'bg-cyan-400', border: 'border-cyan-500/40' },
  listening: { label: 'Listening', dot: 'bg-rose-400', border: 'border-rose-400/60' },
  thinking: { label: 'Thinking', dot: 'bg-violet-400', border: 'border-violet-400/60' },
  speaking: { label: 'Speaking', dot: 'bg-emerald-400', border: 'border-emerald-400/70' },
  paused: { label: 'Paused', dot: 'bg-amber-400', border: 'border-amber-400/60' },
  finished: { label: 'Finished', dot: 'bg-cyan-300', border: 'border-cyan-400/50' },
  error: { label: 'Voice Notice', dot: 'bg-amber-500', border: 'border-amber-500/60' },
};

/**
 * Original LogicGalaxy Virtual Teacher Avatars (Robot & Human-style SVG) + Lightweight + Text-only.
 * Always clearly labeled "AI Tutor" — never impersonates any real teacher or celebrity.
 * Eyes blink gently, head tilts naturally while speaking, small hand gestures appear when active,
 * and mouth movement tracks `mouthLevel` (0..1) while speaking. Respects reduced motion.
 */
export function TutorAvatar({
  avatarMode = 'robot',
  state,
  isSpeaking = false,
  isThinking = false,
  mouthLevel = 0,
  reducedMotion = false,
  compact = false,
}: TutorAvatarProps) {
  const effectiveState: TutorState =
    state ?? (isSpeaking ? 'speaking' : isThinking ? 'thinking' : 'ready');
  const meta = STATE_META[effectiveState];

  const [blinking, setBlinking] = useState(false);

  // Gentle natural blinking only when motion is allowed
  useEffect(() => {
    if (reducedMotion || avatarMode === 'text' || avatarMode === 'lightweight') {
      setBlinking(false);
      return;
    }
    let blinkTimeout: number | null = null;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 160);
    }, 3900);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout !== null) window.clearTimeout(blinkTimeout);
    };
  }, [reducedMotion, avatarMode]);

  const activeSpeak = effectiveState === 'speaking';
  const activeListen = effectiveState === 'listening';
  const activeThink = effectiveState === 'thinking';
  const animate = !reducedMotion && (activeSpeak || activeListen || activeThink);
  const clampedMouth = activeSpeak ? Math.max(0.15, Math.min(1, mouthLevel || 0.45)) : 0;

  if (avatarMode === 'text') {
    return (
      <span
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border bg-space-900/90 px-2.5 py-1 text-[10px] font-bold text-slate-200 ${meta.border}`}
      >
        <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
        <span>AI Tutor · {meta.label}</span>
      </span>
    );
  }

  if (avatarMode === 'lightweight') {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center rounded-2xl border bg-gradient-to-br from-cyan-950/90 via-space-900 to-violet-950/90 ${
          compact ? 'h-12 w-12' : 'h-16 w-16'
        } ${meta.border}`}
        aria-label={`LogicGalaxy AI Tutor (${meta.label})`}
      >
        <span className="text-xs font-extrabold tracking-tight text-cyan-200">LG</span>
        <span
          className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-space-950 ${meta.dot}`}
          aria-hidden="true"
        />
      </div>
    );
  }

  const sizeClass = compact ? 'h-16 w-16' : 'h-24 w-24 sm:h-28 sm:w-28';
  const headTransform =
    animate && activeSpeak && !reducedMotion
      ? 'rotate(1.5deg)'
      : activeListen && !reducedMotion
      ? 'rotate(-2deg)'
      : 'rotate(0deg)';
  const eyeScaleY = blinking ? 0.12 : 1;

  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5">
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-br from-cyan-950/90 via-space-900 to-violet-950/95 shadow-lg transition-colors ${sizeClass} ${meta.border}`}
      >
        {avatarMode === 'human' ? (
          /* Original Friendly Human-Style Illustrated Virtual Teacher (AI Tutor) */
          <svg
            viewBox="0 0 88 88"
            className="h-full w-full"
            role="img"
            aria-label={`LogicGalaxy Human-style AI Tutor — ${meta.label}`}
          >
            {/* Soft classroom glow behind teacher */}
            <circle cx="44" cy="40" r="32" fill="#22d3ee" opacity={activeSpeak ? 0.14 : 0.06} />
            {/* Shoulders / Warm teal blazer */}
            <path d="M18 88 C20 66 32 61 44 61 C56 61 68 66 70 88 Z" fill="#1e3a5f" />
            <path d="M36 61 L44 74 L52 61 Z" fill="#e2e8f0" />
            <path d="M40 61 L44 68 L48 61 Z" fill="#22d3ee" />
            {/* Neck */}
            <rect x="39" y="52" width="10" height="12" rx="4" fill="#d9a584" />
            {/* Gentle animated gesturing hand while speaking */}
            <g
              style={{
                transformOrigin: '66px 76px',
                transform: activeSpeak && !reducedMotion ? 'translateY(-4px) rotate(-10deg)' : 'translateY(0px)',
                transition: 'transform 220ms ease',
              }}
            >
              <circle cx="67" cy="72" r="5" fill="#e2b494" />
              <rect x="64" y="63" width="3" height="8" rx="1.5" fill="#e2b494" />
            </g>
            {/* Head group (gentle nod/tilt) */}
            <g
              style={{
                transformOrigin: '44px 48px',
                transform: headTransform,
                transition: 'transform 260ms ease',
              }}
            >
              {/* Hair back */}
              <path d="M23 36 C21 16 32 10 44 10 C56 10 67 16 65 36 L66 50 C63 54 58 55 56 50 L32 50 C30 55 25 54 22 50 Z" fill="#1f2937" />
              {/* Face */}
              <ellipse cx="44" cy="36" rx="16.5" ry="19" fill="#eabca0" />
              {/* Soft cheeks */}
              <circle cx="33" cy="40" r="3" fill="#f472b6" opacity="0.25" />
              <circle cx="55" cy="40" r="3" fill="#f472b6" opacity="0.25" />
              {/* Hair bangs */}
              <path d="M27 30 C30 16 58 14 61 30 C54 22 36 22 27 30 Z" fill="#111827" />
              {/* Friendly glasses */}
              <rect x="31" y="30" width="10.5" height="7" rx="3" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.85" />
              <rect x="46.5" y="30" width="10.5" height="7" rx="3" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.85" />
              <line x1="41.5" y1="33.5" x2="46.5" y2="33.5" stroke="#38bdf8" strokeWidth="1.4" opacity="0.85" />
              {/* Expressive blinking eyes */}
              <g style={{ transformOrigin: '36.2px 33.5px', transform: `scaleY(${eyeScaleY})` }}>
                <circle cx="36.2" cy="33.5" r="2.2" fill="#0f172a" />
                <circle cx="36.9" cy="32.7" r="0.7" fill="#ffffff" />
              </g>
              <g style={{ transformOrigin: '51.8px 33.5px', transform: `scaleY(${eyeScaleY})` }}>
                <circle cx="51.8" cy="33.5" r="2.2" fill="#0f172a" />
                <circle cx="52.5" cy="32.7" r="0.7" fill="#ffffff" />
              </g>
              {/* Soft eyebrows */}
              <path d="M32 28 Q36 26.5 40 28" stroke="#1f2937" strokeWidth="1.4" fill="none" strokeLinecap="round" />
              <path d="M48 28 Q52 26.5 56 28" stroke="#1f2937" strokeWidth="1.4" fill="none" strokeLinecap="round" />
              {/* Mouth synced to speech */}
              {activeSpeak ? (
                <ellipse
                  cx="44"
                  cy="45"
                  rx={4.5}
                  ry={1.5 + clampedMouth * 3.8}
                  fill="#7f1d1d"
                />
              ) : activeListen ? (
                <path d="M39 45 Q44 47.5 49 45" stroke="#7c2d12" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              ) : (
                <path d="M38 44 Q44 49 50 44" stroke="#7c2d12" strokeWidth="1.9" fill="none" strokeLinecap="round" />
              )}
              {/* Small teaching headset mic */}
              <path d="M26 36 C25 46 31 48 39 47.5" stroke="#22d3ee" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.85" />
            </g>
          </svg>
        ) : (
          /* Original Friendly Robot Tutor (SVG) */
          <svg
            viewBox="0 0 88 88"
            className="h-full w-full"
            role="img"
            aria-label={`LogicGalaxy Friendly Robot AI Tutor — ${meta.label}`}
          >
            {/* Torso */}
            <path d="M24 88 C26 68 35 64 44 64 C53 64 62 68 64 88 Z" fill="#1e293b" stroke="#6366f1" strokeWidth="1.8" />
            <circle cx="44" cy="76" r="4" fill={activeSpeak ? '#34d399' : '#22d3ee'} opacity="0.8" />
            {/* Small gesturing robot hand */}
            <g
              style={{
                transformOrigin: '68px 72px',
                transform: activeSpeak && !reducedMotion ? 'translateY(-5px) rotate(-14deg)' : 'translateY(0px)',
                transition: 'transform 220ms ease',
              }}
            >
              <rect x="65" y="64" width="6" height="12" rx="3" fill="#38bdf8" opacity="0.9" />
            </g>
            {/* Head group */}
            <g
              style={{
                transformOrigin: '44px 42px',
                transform: headTransform,
                transition: 'transform 260ms ease',
              }}
            >
              {/* Antenna */}
              <line x1="44" y1="12" x2="44" y2="21" stroke="#67e8f9" strokeWidth="2.8" strokeLinecap="round" />
              <circle
                cx="44"
                cy="10"
                r="4.2"
                fill={
                  activeSpeak
                    ? '#34d399'
                    : activeListen
                    ? '#fb7185'
                    : activeThink
                    ? '#c084fc'
                    : '#22d3ee'
                }
                className={animate ? 'animate-pulse' : ''}
              />
              {/* Head shell */}
              <rect
                x="19"
                y="21"
                width="50"
                height="41"
                rx="15"
                fill="#0f172a"
                stroke={activeSpeak ? '#34d399' : activeListen ? '#fb7185' : '#6366f1'}
                strokeWidth="2.4"
              />
              {/* Side ear rings */}
              <rect x="13" y="34" width="6" height="14" rx="3" fill="#8b5cf6" />
              <rect x="69" y="34" width="6" height="14" rx="3" fill="#8b5cf6" />
              {/* Visor */}
              <rect x="27" y="30" width="34" height="18" rx="8" fill="#082f49" />
              {/* Expressive blinking eyes */}
              <g style={{ transformOrigin: '36px 39px', transform: `scaleY(${eyeScaleY})` }}>
                <circle cx="36" cy="39" r="3.8" fill="#67e8f9" />
                <circle cx="37.2" cy="37.6" r="1.2" fill="#ffffff" />
              </g>
              <g style={{ transformOrigin: '52px 39px', transform: `scaleY(${eyeScaleY})` }}>
                <circle cx="52" cy="39" r="3.8" fill="#67e8f9" />
                <circle cx="53.2" cy="37.6" r="1.2" fill="#ffffff" />
              </g>
              {/* Mouth / speech-synced equalizer bars */}
              {activeSpeak ? (
                <g fill="#34d399">
                  <rect x="31" y={56 - clampedMouth * 4} width="4" height={3 + clampedMouth * 6} rx="2" />
                  <rect x="38" y={56 - clampedMouth * 6} width="4" height={3 + clampedMouth * 10} rx="2" />
                  <rect x="45" y={56 - clampedMouth * 5} width="4" height={3 + clampedMouth * 8} rx="2" />
                  <rect x="52" y={56 - clampedMouth * 3.5} width="4" height={3 + clampedMouth * 5} rx="2" />
                </g>
              ) : activeListen ? (
                <circle cx="44" cy="54" r="3" fill="#fb7185" className={animate ? 'animate-pulse' : ''} />
              ) : (
                <path
                  d={activeThink ? 'M36 55 Q44 52 52 55' : 'M35 53 Q44 58 53 53'}
                  stroke="#67e8f9"
                  strokeWidth="2.4"
                  fill="none"
                  strokeLinecap="round"
                />
              )}
            </g>
          </svg>
        )}

        <span
          className={`absolute bottom-1.5 right-1.5 h-3 w-3 rounded-full border-2 border-space-950 ${meta.dot} ${
            animate ? 'animate-ping' : ''
          }`}
          aria-hidden="true"
        />
        <span
          className={`absolute bottom-1.5 right-1.5 h-3 w-3 rounded-full border-2 border-space-950 ${meta.dot}`}
          aria-hidden="true"
        />
      </div>

      <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-space-900/90 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
        <span>AI Tutor · {meta.label}</span>
      </span>
    </div>
  );
}
