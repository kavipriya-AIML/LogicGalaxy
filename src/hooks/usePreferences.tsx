import React, { createContext, useContext, useEffect, useState } from 'react';

interface PreferencesState {
  reducedMotion: boolean;
  lowGraphics: boolean;
  soundEnabled: boolean;
  setReducedMotion: (v: boolean) => void;
  setLowGraphics: (v: boolean) => void;
  setSoundEnabled: (v: boolean) => void;
}

const STORAGE_KEY = 'logicgalaxy_prefs_v1';

const PreferencesContext = createContext<PreferencesState | null>(null);

function loadInitialPrefs() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PreferencesState>;
      return {
        reducedMotion: Boolean(parsed.reducedMotion ?? prefersReduced),
        lowGraphics: Boolean(parsed.lowGraphics ?? false),
        soundEnabled: Boolean(parsed.soundEnabled ?? false), // disabled by default
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    reducedMotion: Boolean(prefersReduced),
    lowGraphics: false,
    soundEnabled: false,
  };
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const initial = loadInitialPrefs();
  const [reducedMotion, setReducedMotion] = useState(initial.reducedMotion);
  const [lowGraphics, setLowGraphics] = useState(initial.lowGraphics);
  const [soundEnabled, setSoundEnabled] = useState(initial.soundEnabled);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ reducedMotion, lowGraphics, soundEnabled })
      );
    } catch {
      // ignore
    }
    if (reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [reducedMotion, lowGraphics, soundEnabled]);

  return (
    <PreferencesContext.Provider
      value={{
        reducedMotion,
        lowGraphics,
        soundEnabled,
        setReducedMotion,
        setLowGraphics,
        setSoundEnabled,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used within PreferencesProvider');
  return ctx;
}
