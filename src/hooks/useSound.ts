import { useCallback, useRef } from 'react';
import { usePreferences } from './usePreferences';

export function useSound() {
  const { soundEnabled } = usePreferences();
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (freq: number, duration = 0.12, type: OscillatorType = 'sine', gainVal = 0.06) => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(gainVal, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Ignore audio errors
      }
    },
    [soundEnabled]
  );

  const playClick = useCallback(() => playTone(520, 0.06, 'sine', 0.04), [playTone]);
  const playStep = useCallback(() => playTone(640, 0.08, 'triangle', 0.04), [playTone]);
  const playSuccess = useCallback(() => {
    playTone(523.25, 0.12, 'sine', 0.06);
    setTimeout(() => playTone(659.25, 0.12, 'sine', 0.06), 90);
    setTimeout(() => playTone(783.99, 0.2, 'sine', 0.06), 180);
  }, [playTone]);
  const playError = useCallback(() => {
    playTone(220, 0.14, 'sawtooth', 0.04);
  }, [playTone]);

  return { playClick, playStep, playSuccess, playError };
}
