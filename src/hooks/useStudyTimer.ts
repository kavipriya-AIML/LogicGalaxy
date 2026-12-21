import { useEffect, useRef, useState } from 'react';
import { saveStudySessionProgress } from '../services/dataService';
import type { StudyActivityType } from '../types';

const IDLE_THRESHOLD_MS = 90_000; // Pause after 90 seconds of inactivity
const FLUSH_INTERVAL_MS = 30_000; // Persist every 30 seconds
const TAB_LOCK_KEY = 'logicgalaxy_study_timer_leader_v1';
const TAB_LOCK_TTL_MS = 6_000;

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`;
}

/**
 * Tracks estimated active study time for a single skill & activity type.
 * - Pauses when the browser tab is hidden.
 * - Pauses after 90s with no pointer/keyboard/scroll activity.
 * - Coordinates across multiple open tabs via a localStorage heartbeat lock so time is never double-counted.
 * - Flushes active seconds to Supabase (or local sandbox) every 30s and on unmount/hide.
 */
export function useStudyTimer(params: {
  userId?: string | null;
  isSandbox: boolean;
  skillSlug: string;
  activityType: StudyActivityType;
  enabled?: boolean;
}): {
  activeSeconds: number;
  isPaused: boolean;
  formattedTime: string;
} {
  const { userId, isSandbox, skillSlug, activityType, enabled = true } = params;
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const sessionIdRef = useRef<string>(crypto.randomUUID());
  const startedAtRef = useRef<string>(new Date().toISOString());
  const tabIdRef = useRef<string>(crypto.randomUUID());
  const lastActivityRef = useRef<number>(Date.now());
  const secondsRef = useRef<number>(0);
  const lastFlushedRef = useRef<number>(0);

  // Reset session identity when skill/activity changes
  useEffect(() => {
    sessionIdRef.current = crypto.randomUUID();
    startedAtRef.current = new Date().toISOString();
    secondsRef.current = 0;
    lastFlushedRef.current = 0;
    lastActivityRef.current = Date.now();
    setActiveSeconds(0);
    setIsPaused(false);
  }, [skillSlug, activityType]);

  useEffect(() => {
    if (!enabled) return;

    const flush = (force = false) => {
      const total = secondsRef.current;
      if (total <= 0) return;
      if (!force && total - lastFlushedRef.current < 15) return;
      lastFlushedRef.current = total;
      void saveStudySessionProgress({
        id: sessionIdRef.current,
        userId: userId ?? 'local-sandbox-user',
        isSandbox,
        skillSlug,
        activityType,
        startedAt: startedAtRef.current,
        endedAt: new Date().toISOString(),
        activeSeconds: total,
      }).catch(() => undefined);
    };

    const claimLeader = (): boolean => {
      try {
        const now = Date.now();
        const raw = localStorage.getItem(TAB_LOCK_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { tabId: string; ts: number };
          if (parsed.tabId !== tabIdRef.current && now - parsed.ts < TAB_LOCK_TTL_MS) {
            return false;
          }
        }
        localStorage.setItem(TAB_LOCK_KEY, JSON.stringify({ tabId: tabIdRef.current, ts: now }));
        return true;
      } catch {
        return true;
      }
    };

    const markActive = () => {
      lastActivityRef.current = Date.now();
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        setIsPaused(true);
        flush(true);
      } else {
        lastActivityRef.current = Date.now();
      }
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll', 'mousemove', 'touchstart'];
    for (const ev of events) {
      window.addEventListener(ev, markActive, { passive: true });
    }
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', () => flush(true));

    const tick = window.setInterval(() => {
      const hidden = document.visibilityState === 'hidden';
      const idle = Date.now() - lastActivityRef.current > IDLE_THRESHOLD_MS;
      const isLeader = !hidden && claimLeader();
      const paused = hidden || idle || !isLeader;
      setIsPaused(paused);
      if (!paused) {
        secondsRef.current += 1;
        setActiveSeconds(secondsRef.current);
      }
    }, 1000);

    const flushTimer = window.setInterval(() => flush(false), FLUSH_INTERVAL_MS);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(flushTimer);
      for (const ev of events) {
        window.removeEventListener(ev, markActive);
      }
      document.removeEventListener('visibilitychange', onVisibility);
      flush(true);
    };
  }, [enabled, userId, isSandbox, skillSlug, activityType]);

  return {
    activeSeconds,
    isPaused,
    formattedTime: formatClock(activeSeconds),
  };
}
