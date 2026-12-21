import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  clearTutorHistory,
  clearTutorProgress,
  DEFAULT_TUTOR_PREFERENCES,
  loadTutorHistory,
  loadTutorPreferences,
  loadTutorProgress,
  saveTutorMessage,
  saveTutorPreferences,
  saveTutorProgress,
} from '../services/dataService';
import type {
  PublicQuestion,
  TutorChatMessage,
  TutorLearnerContext,
  TutorPreferences,
  TutorProgressRecord,
} from '../types';

export interface ActiveTutorContext {
  skillSlug: string;
  skillName: string;
  question?: PublicQuestion | null;
  questionNumber?: number;
  totalQuestions?: number;
  mode: 'initial' | 'adaptive' | 'practice' | 'mistakes' | 'general';
  isAnswered?: boolean;
  submittedAnswer?: string;
  availableExplanation?: string;
  onTutorUsed?: () => void;
}

interface TutorContextValue {
  open: boolean;
  minimized: boolean;
  pendingPrompt: string | null;
  activeContext: ActiveTutorContext;
  preferences: TutorPreferences;
  messages: TutorChatMessage[];
  progress: TutorProgressRecord[];
  learnerContext: TutorLearnerContext;
  setActiveContext: (ctx: ActiveTutorContext) => void;
  clearActiveContext: () => void;
  openTutor: (initialPrompt?: string) => void;
  closeTutor: () => void;
  minimizeTutor: () => void;
  consumePendingPrompt: () => void;
  updatePreferences: (next: TutorPreferences) => Promise<boolean>;
  appendMessage: (msg: TutorChatMessage, skillSlug?: string) => void;
  recordLessonProgress: (record: Omit<TutorProgressRecord, 'id' | 'studiedAt'>) => Promise<void>;
  startNewConversation: () => void;
  clearHistory: () => Promise<void>;
  clearAllTutorData: () => Promise<void>;
}

const DEFAULT_ACTIVE_CONTEXT: ActiveTutorContext = {
  skillSlug: 'general',
  skillName: 'LogicGalaxy Learning',
  question: null,
  mode: 'general',
  isAnswered: false,
};

const TutorContext = createContext<TutorContextValue | null>(null);

export function TutorProvider({ children }: { children: ReactNode }) {
  const { user, isSandboxMode, dashboard } = useAuth();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [activeContext, setActiveContextState] = useState<ActiveTutorContext>(DEFAULT_ACTIVE_CONTEXT);
  const [preferences, setPreferences] = useState<TutorPreferences>(DEFAULT_TUTOR_PREFERENCES);
  const [messages, setMessages] = useState<TutorChatMessage[]>([]);
  const [progress, setProgress] = useState<TutorProgressRecord[]>([]);

  // Load user-specific tutor preferences, saved chat history & lesson progress
  useEffect(() => {
    let active = true;
    void loadTutorPreferences(user?.id, isSandboxMode).then((p) => {
      if (active) setPreferences({ ...DEFAULT_TUTOR_PREFERENCES, ...p });
    });
    void loadTutorHistory(user?.id, isSandboxMode).then((hist) => {
      if (active) setMessages(hist);
    });
    void loadTutorProgress(user?.id, isSandboxMode).then((prog) => {
      if (active) setProgress(prog);
    });
    return () => {
      active = false;
    };
  }, [user?.id, isSandboxMode]);

  // Genuine learner evidence context from saved dashboard data (NEVER invented)
  const learnerContext: TutorLearnerContext = (() => {
    const answers = dashboard?.assessmentAnswers ?? [];
    const trackedSkills = (dashboard?.userSkills ?? []).map((u) => u.skillName);

    if (answers.length === 0) {
      return { weakConcepts: [], lastMistakeSummary: undefined, trackedSkills };
    }

    const byConcept = new Map<string, { ok: number; total: number }>();
    for (const a of answers) {
      const c = a.conceptSlug?.replace(/-/g, ' ') || a.skillSlug.replace(/-/g, ' ');
      const cur = byConcept.get(c) ?? { ok: 0, total: 0 };
      cur.total++;
      if (a.isCorrect) cur.ok++;
      byConcept.set(c, cur);
    }

    const weakConcepts = Array.from(byConcept.entries())
      .filter(([, stat]) => stat.total >= 2 && stat.ok / stat.total < 0.65)
      .sort((a, b) => a[1].ok / a[1].total - b[1].ok / b[1].total)
      .slice(0, 4)
      .map(([concept]) => concept);

    const lastWrong = [...answers]
      .filter((a) => !a.isCorrect)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

    const lastMistakeSummary = lastWrong
      ? `${lastWrong.skillSlug.replace(/-/g, ' ')} — ${(lastWrong.conceptSlug ?? 'general').replace(/-/g, ' ')} (${lastWrong.mistakeCategory ?? 'reviewed item'})`
      : undefined;

    return { weakConcepts, lastMistakeSummary, trackedSkills };
  })();

  const setActiveContext = useCallback((ctx: ActiveTutorContext) => {
    setActiveContextState(ctx);
  }, []);

  const clearActiveContext = useCallback(() => {
    setActiveContextState(DEFAULT_ACTIVE_CONTEXT);
  }, []);

  const openTutor = useCallback((initialPrompt?: string) => {
    if (initialPrompt) setPendingPrompt(initialPrompt);
    setMinimized(false);
    setOpen(true);
  }, []);

  const closeTutor = useCallback(() => {
    setOpen(false);
    setMinimized(false);
  }, []);

  const minimizeTutor = useCallback(() => {
    setOpen(false);
    setMinimized(true);
  }, []);

  const consumePendingPrompt = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  const updatePreferences = useCallback(
    async (next: TutorPreferences) => {
      setPreferences(next);
      return saveTutorPreferences(user?.id, isSandboxMode, next);
    },
    [user?.id, isSandboxMode]
  );

  const appendMessage = useCallback(
    (msg: TutorChatMessage, skillSlug?: string) => {
      setMessages((prev) => [...prev, msg]);
      void saveTutorMessage(user?.id, isSandboxMode, skillSlug ?? activeContext.skillSlug, msg);
    },
    [user?.id, isSandboxMode, activeContext.skillSlug]
  );

  const recordLessonProgress = useCallback(
    async (record: Omit<TutorProgressRecord, 'id' | 'studiedAt'>) => {
      const now = new Date().toISOString();
      setProgress((prev) => {
        const existing = prev.find((x) => x.lessonId === record.lessonId);
        const nextRec: TutorProgressRecord = {
          id: existing?.id ?? `local-${record.lessonId}`,
          ...record,
          studiedAt: now,
        };
        return [nextRec, ...prev.filter((x) => x.lessonId !== record.lessonId)].slice(0, 50);
      });
      await saveTutorProgress(user?.id, isSandboxMode, record);
    },
    [user?.id, isSandboxMode]
  );

  const startNewConversation = useCallback(() => {
    setMessages([]);
  }, []);

  const clearHistory = useCallback(async () => {
    setMessages([]);
    await clearTutorHistory(user?.id, isSandboxMode);
  }, [user?.id, isSandboxMode]);

  const clearAllTutorData = useCallback(async () => {
    setMessages([]);
    setProgress([]);
    await Promise.all([
      clearTutorHistory(user?.id, isSandboxMode),
      clearTutorProgress(user?.id, isSandboxMode),
    ]);
  }, [user?.id, isSandboxMode]);

  return (
    <TutorContext.Provider
      value={{
        open,
        minimized,
        pendingPrompt,
        activeContext,
        preferences,
        messages,
        progress,
        learnerContext,
        setActiveContext,
        clearActiveContext,
        openTutor,
        closeTutor,
        minimizeTutor,
        consumePendingPrompt,
        updatePreferences,
        appendMessage,
        recordLessonProgress,
        startNewConversation,
        clearHistory,
        clearAllTutorData,
      }}
    >
      {children}
    </TutorContext.Provider>
  );
}

export function useTutor(): TutorContextValue {
  const ctx = useContext(TutorContext);
  if (!ctx) throw new Error('useTutor must be used inside TutorProvider');
  return ctx;
}
