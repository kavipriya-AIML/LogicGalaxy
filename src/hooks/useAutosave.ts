import { useCallback, useEffect, useRef, useState } from 'react';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export function useAutosave(params: {
  key: string;
  value: string;
  enabled: boolean;
  delayMs?: number;
  onSave: (val: string) => Promise<void>;
}) {
  const { key, value, enabled, delayMs = 1200, onSave } = params;
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastSavedRef = useRef<string>(value);
  const initialKeyRef = useRef<string>(key);

  useEffect(() => {
    if (initialKeyRef.current !== key) {
      initialKeyRef.current = key;
      lastSavedRef.current = value;
      setStatus('idle');
      setErrorMsg(null);
    }
  }, [key, value]);

  const triggerSave = useCallback(
    async (valToSave: string) => {
      setStatus('saving');
      setErrorMsg(null);
      try {
        await onSave(valToSave);
        lastSavedRef.current = valToSave;
        setStatus('saved');
      } catch (err) {
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Failed to save draft');
      }
    },
    [onSave]
  );

  useEffect(() => {
    if (!enabled) return;
    if (value === lastSavedRef.current) return;

    const timer = setTimeout(() => {
      void triggerSave(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, enabled, delayMs, triggerSave]);

  const retry = useCallback(() => {
    void triggerSave(value);
  }, [triggerSave, value]);

  return { status, errorMsg, retry };
}
