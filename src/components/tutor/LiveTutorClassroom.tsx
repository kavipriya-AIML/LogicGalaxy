import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  Mic,
  MicOff,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GUIDED_LESSONS, type GuidedLesson } from '@shared/guidedLessons';
import { buildBilingualGuidedTutorResponse, resolveTutorLanguage } from '@shared/bilingualTutor';
import { useAuth } from '../../hooks/useAuth';
import { usePreferences } from '../../hooks/usePreferences';
import { useTutor } from '../../contexts/TutorContext';
import {
  buildExplicitGuidedResponse,
  fetchTutorBackendStatus,
  streamAITutor,
  TutorConnectionError,
  type TutorBackendStatus,
} from '../../services/dataService';
import type {
  PublicQuestion,
  TutorChatMessage,
  TutorLanguageMode,
  TutorLearnerContext,
  TutorPreferences,
  TutorResolvedLanguage,
  TutorSpeechSpeed,
  TutorState,
  TutorVisualSpec,
} from '../../types';
import {
  getAvailableBrowserVoices,
  getPreviewSampleText,
  getSpeechRecognitionLang,
  inspectVoiceCapabilities,
  speakTutorStepsWithBrowser,
  type AvailableVoiceOption,
  type SpeakStepsController,
} from '../../utils/tutorVoice';
import { LiveTutorTeacher3D } from '../../scenes/LiveTutorTeacher3D';
import { TutorVisualBoard } from './TutorVisualBoard';

export interface LiveTutorClassroomProps {
  variant: 'page' | 'overlay';
  initialSkillSlug?: string;
  skillSlug?: string;
  skillName?: string;
  question?: PublicQuestion | null;
  questionNumber?: number;
  totalQuestions?: number;
  mode?: 'initial' | 'adaptive' | 'practice' | 'mistakes' | 'general';
  isAnswered?: boolean;
  submittedAnswer?: string;
  availableExplanation?: string;
  isSandbox?: boolean;
  reducedMotion?: boolean;
  lowGraphics?: boolean;
  onTutorUsed?: () => void;
  onClose?: () => void;
  onMinimize?: () => void;
  preferences?: TutorPreferences;
  onSavePreferences?: (prefs: TutorPreferences) => Promise<boolean>;
  messages?: TutorChatMessage[];
  onAppendMessage?: (msg: TutorChatMessage, skillSlug?: string) => void;
  onClearHistory?: () => Promise<void>;
  onNewConversation?: () => void;
  learnerContext?: TutorLearnerContext;
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
}

interface QuestionBoardState {
  highlightSentence?: string;
  conceptSummary?: string;
  commonMistakes?: string[];
  steps: string[];
  example?: string;
  practicePrompt?: string;
  visualSpec?: TutorVisualSpec | null;
}

const LANG_OPTIONS: Array<{ id: TutorLanguageMode; label: string }> = [
  { id: 'en', label: 'English' },
  { id: 'ta', label: 'தமிழ்' },
  { id: 'tanglish', label: 'Tamil + English' },
  { id: 'auto', label: 'Auto' },
];

export function LiveTutorClassroom({
  variant,
  initialSkillSlug,
  skillSlug: skillSlugProp,
  skillName: skillNameProp,
  question,
  questionNumber,
  totalQuestions,
  mode = 'general',
  isAnswered = false,
  submittedAnswer,
  availableExplanation,
  isSandbox: isSandboxProp,
  reducedMotion: reducedMotionProp,
  lowGraphics: lowGraphicsProp,
  onTutorUsed,
  onClose,
  onMinimize,
  preferences: prefsProp,
  onSavePreferences,
  messages: messagesProp,
  onAppendMessage,
  onClearHistory,
  onNewConversation,
  learnerContext: learnerContextProp,
  pendingPrompt,
  onConsumePendingPrompt,
}: LiveTutorClassroomProps) {
  const auth = useAuth();
  const displayPrefs = usePreferences();
  const tutor = useTutor();

  const effectiveIsSandbox = isSandboxProp ?? auth.isSandboxMode;
  const effectiveReducedMotion = reducedMotionProp ?? displayPrefs.reducedMotion;
  const effectiveLowGraphics = lowGraphicsProp ?? displayPrefs.lowGraphics;

  const activePrefs = prefsProp ?? tutor.preferences;
  const activeMessages = messagesProp ?? tutor.messages;
  const activeLearnerContext = learnerContextProp ?? tutor.learnerContext;

  const savePrefs = useCallback(
    async (next: TutorPreferences) => {
      if (onSavePreferences) return onSavePreferences(next);
      return tutor.updatePreferences(next);
    },
    [onSavePreferences, tutor]
  );

  const appendMsg = useCallback(
    (msg: TutorChatMessage, slug?: string) => {
      if (onAppendMessage) onAppendMessage(msg, slug);
      else tutor.appendMessage(msg, slug);
    },
    [onAppendMessage, tutor]
  );

  const handleClearChat = useCallback(async () => {
    if (onClearHistory) await onClearHistory();
    else await tutor.clearHistory();
  }, [onClearHistory, tutor]);

  const handleNewChat = useCallback(() => {
    if (onNewConversation) onNewConversation();
    else tutor.startNewConversation();
  }, [onNewConversation, tutor]);

  const preferredSlug = (initialSkillSlug ?? skillSlugProp ?? '').toLowerCase();
  const isScoredUnanswered = mode === 'initial' && !isAnswered;

  const initialLesson = useMemo<GuidedLesson>(() => {
    if (preferredSlug && preferredSlug !== 'general') {
      const match = GUIDED_LESSONS.find((l) => l.skillSlug === preferredSlug);
      if (match) return match;
    }
    const lastId = tutor.progress[0]?.lessonId;
    if (lastId) {
      const resumed = GUIDED_LESSONS.find((l) => l.id === lastId);
      if (resumed) return resumed;
    }
    return GUIDED_LESSONS[0];
  }, [preferredSlug, tutor.progress]);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(initialLesson.id);
  const [boardTab, setBoardTab] = useState<'question' | 'lesson'>(question ? 'question' : 'lesson');
  const [use3D, setUse3D] = useState<boolean>(!effectiveLowGraphics);
  const [prefsSavedNotice, setPrefsSavedNotice] = useState<string | null>(null);

  const [backendStatus, setBackendStatus] = useState<TutorBackendStatus>({
    state: 'checking',
    mode: 'guided-lesson',
    providerLabel: 'Checking AI Connection…',
    ollamaConfigured: false,
    ollamaReachable: false,
    modelInstalled: false,
    modelName: null,
    paidApiRequired: false,
  });
  const [guidedModeOverride, setGuidedModeOverride] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState<{
    text: string;
    langMode?: TutorLanguageMode;
  } | null>(null);
  const [connectionErrorMsg, setConnectionErrorMsg] = useState<string | null>(null);
  const [activeModelLabel, setActiveModelLabel] = useState<string | null>(null);
  const [policyNote, setPolicyNote] = useState<string>(
    isScoredUnanswered
      ? 'Scored diagnostic mode: conceptual help only — final answers stay protected.'
      : isAnswered
      ? 'Review mode: full explanation using your locked submitted answer.'
      : 'Classroom guidance in English, தமிழ், and Tanglish.'
  );

  const activeLesson = useMemo(
    () => GUIDED_LESSONS.find((l) => l.id === selectedLessonId) ?? GUIDED_LESSONS[0],
    [selectedLessonId]
  );

  const effectiveLang: TutorResolvedLanguage =
    activePrefs.languageMode === 'ta' ||
    activePrefs.languageMode === 'tanglish' ||
    activePrefs.languageMode === 'en'
      ? activePrefs.languageMode
      : 'en';

  const effectiveSkillSlug =
    boardTab === 'question' && question ? (skillSlugProp ?? question.skillSlug) : activeLesson.skillSlug;
  const effectiveSkillName =
    boardTab === 'question' && question
      ? skillNameProp ?? activeLesson.skillName
      : activeLesson.skillName;

  const localizedLesson = activeLesson.content[effectiveLang];
  const lessonVisual = useMemo<TutorVisualSpec>(() => activeLesson.buildVisual(), [activeLesson]);

  // Build immediate honest question-aware board content when opened from a question
  const buildInitialQuestionBoard = useCallback(
    (q: PublicQuestion, langMode: TutorLanguageMode): QuestionBoardState => {
      const guided = buildBilingualGuidedTutorResponse({
        skillSlug: skillSlugProp ?? q.skillSlug,
        skillName: skillNameProp ?? activeLesson.skillName,
        questionId: q.id,
        conceptSlug: q.conceptSlug,
        difficulty: q.difficulty,
        scenario: q.scenario,
        prompt: q.prompt,
        questionType: q.questionType,
        visualizationType: q.visualizationType,
        visualizationData: q.visualizationData,
        hints: q.hints ? [...q.hints] : undefined,
        mode,
        isAnswered,
        submittedAnswer: isAnswered && !isScoredUnanswered ? submittedAnswer : undefined,
        availableExplanation:
          isAnswered && !isScoredUnanswered ? availableExplanation : undefined,
        languageMode: langMode,
        learnerContext: activeLearnerContext,
        userMessage: isAnswered
          ? 'Explain why this answer works step by step'
          : 'Can you help me understand this question?',
      });
      return {
        highlightSentence: guided.highlightSentence,
        conceptSummary: guided.conceptSummary,
        commonMistakes: guided.commonMistakes,
        steps: guided.steps ?? [],
        example: guided.example,
        practicePrompt: guided.practicePrompt ?? guided.followUpQuestion,
        visualSpec: guided.visualSpec ?? null,
      };
    },
    [
      skillSlugProp,
      skillNameProp,
      activeLesson.skillName,
      mode,
      isAnswered,
      isScoredUnanswered,
      submittedAnswer,
      availableExplanation,
      activeLearnerContext,
    ]
  );

  const [questionBoard, setQuestionBoard] = useState<QuestionBoardState>(() =>
    question ? buildInitialQuestionBoard(question, activePrefs.languageMode) : { steps: [] }
  );

  const [input, setInput] = useState('');
  const [tutorState, setTutorState] = useState<TutorState>('ready');
  const [mouthLevel, setMouthLevel] = useState(0);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isAutoStepping, setIsAutoStepping] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [browserVoices, setBrowserVoices] = useState<AvailableVoiceOption[]>([]);

  const [micConsentOpen, setMicConsentOpen] = useState(false);
  const [micLang, setMicLang] = useState<'ta-IN' | 'en-IN'>(
    getSpeechRecognitionLang(activePrefs.languageMode)
  );
  const [listening, setListening] = useState(false);

  const speechCtrlRef = useRef<SpeakStepsController | null>(null);
  const recognitionRef = useRef<{ stop: () => void; abort?: () => void } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastSpokenRef = useRef<{ segments: string[]; lang: TutorResolvedLanguage }>({
    segments: [],
    lang: 'en',
  });
  const prevQuestionIdRef = useRef<string | undefined>(question?.id);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Sync URL/prop skill slug into selected lesson
  useEffect(() => {
    if (preferredSlug && preferredSlug !== 'general') {
      const found = GUIDED_LESSONS.find((l) => l.skillSlug === preferredSlug);
      if (found) setSelectedLessonId(found.id);
    }
  }, [preferredSlug]);

  // Keep mic recognition language synced with preferences
  useEffect(() => {
    setMicLang(getSpeechRecognitionLang(activePrefs.languageMode));
  }, [activePrefs.languageMode]);

  // Sync policy note when assessment mode changes
  useEffect(() => {
    setPolicyNote(
      isScoredUnanswered
        ? 'Scored diagnostic mode: conceptual help only — final answers stay protected.'
        : isAnswered
        ? 'Review mode: full explanation using your locked submitted answer.'
        : 'Classroom guidance in English, தமிழ், and Tanglish.'
    );
  }, [isScoredUnanswered, isAnswered]);

  const refreshBackendStatus = useCallback(async () => {
    setBackendStatus((prev) => ({
      ...prev,
      state: 'checking',
      providerLabel: 'Checking AI Connection…',
    }));
    const st = await fetchTutorBackendStatus(effectiveIsSandbox);
    setBackendStatus(st);
    if (st.state === 'real_ai_connected') {
      setConnectionErrorMsg(null);
      setActiveModelLabel(null);
    }
    return st;
  }, [effectiveIsSandbox]);

  // Check whether a real local Ollama model is reachable
  useEffect(() => {
    let active = true;
    void fetchTutorBackendStatus(effectiveIsSandbox).then((st) => {
      if (active) setBackendStatus(st);
    });
    return () => {
      active = false;
    };
  }, [effectiveIsSandbox]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => setBrowserVoices(getAvailableBrowserVoices());
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const stopSpeech = useCallback(() => {
    speechCtrlRef.current?.stop();
    speechCtrlRef.current = null;
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
    setMouthLevel(0);
    setTutorState((prev) => (prev === 'speaking' || prev === 'paused' ? 'ready' : prev));
  }, []);

  // Automatically refresh board & stop speech when active question changes (e.g. Q12 -> Q13)
  useEffect(() => {
    if (prevQuestionIdRef.current !== question?.id) {
      prevQuestionIdRef.current = question?.id;
      stopSpeech();
      setIsAutoStepping(false);
      setActiveStepIndex(0);
      if (question) {
        setBoardTab('question');
        setQuestionBoard(buildInitialQuestionBoard(question, activePrefs.languageMode));
      } else {
        setBoardTab('lesson');
        setQuestionBoard({ steps: [] });
      }
    }
  }, [question, activePrefs.languageMode, buildInitialQuestionBoard, stopSpeech]);

  // Refresh initial question board when switching language or entering review mode
  useEffect(() => {
    if (question) {
      setQuestionBoard(buildInitialQuestionBoard(question, activePrefs.languageMode));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePrefs.languageMode, isAnswered]);

  const voiceCaps = useMemo(() => inspectVoiceCapabilities(browserVoices), [browserVoices]);

  const activeBoardSteps = boardTab === 'question' && question ? questionBoard.steps : localizedLesson.steps;
  const activeBoardConceptSummary =
    boardTab === 'question' && question ? questionBoard.conceptSummary : localizedLesson.conceptSummary;
  const activeBoardCommonMistakes =
    boardTab === 'question' && question ? questionBoard.commonMistakes ?? [] : localizedLesson.commonMistakes;
  const activeBoardExample =
    boardTab === 'question' && question ? questionBoard.example : localizedLesson.workedExample;
  const activeBoardPracticePrompt =
    boardTab === 'question' && question
      ? questionBoard.practicePrompt
      : localizedLesson.understandingCheck;
  const activeBoardHighlight =
    boardTab === 'question' && question ? questionBoard.highlightSentence : undefined;
  const activeBoardVisualSpec =
    boardTab === 'question' && question ? questionBoard.visualSpec : lessonVisual;

  // Persist lesson step progress cleanly whenever student advances in Lesson Library mode
  const persistStep = useCallback(
    (stepIdx: number) => {
      if (boardTab !== 'lesson') return;
      const total = localizedLesson.steps.length;
      const completed = stepIdx >= total - 1;
      void tutor.recordLessonProgress({
        skillSlug: activeLesson.skillSlug,
        lessonId: activeLesson.id,
        lessonTitle: activeLesson.title,
        lastStep: stepIdx,
        totalSteps: Math.max(1, total),
        completed,
        languageMode: activePrefs.languageMode,
      });
    },
    [boardTab, activeLesson, localizedLesson.steps.length, activePrefs.languageMode, tutor]
  );

  // Restore saved step for the selected lesson when switching lessons
  useEffect(() => {
    if (boardTab !== 'lesson') return;
    const saved = tutor.progress.find((p) => p.lessonId === activeLesson.id);
    setActiveStepIndex(
      saved ? Math.min(saved.lastStep, Math.max(0, localizedLesson.steps.length - 1)) : 0
    );
    setIsAutoStepping(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLesson.id, boardTab]);

  // Auto-step board animation (Play / Pause) works in both question and lesson modes
  useEffect(() => {
    if (!isAutoStepping || activeBoardSteps.length === 0) return;
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => {
        if (prev >= activeBoardSteps.length - 1) {
          setIsAutoStepping(false);
          persistStep(prev);
          return prev;
        }
        const next = prev + 1;
        persistStep(next);
        return next;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isAutoStepping, activeBoardSteps.length, persistStep]);

  const speakSegments = useCallback(
    (segments: string[], lang: TutorResolvedLanguage, overridePrefs?: TutorPreferences) => {
      setVoiceError(null);
      const cleaned = segments.map((s) => s.trim()).filter(Boolean);
      if (cleaned.length === 0) return;
      const prefsToUse = overridePrefs ?? activePrefs;
      lastSpokenRef.current = { segments: cleaned, lang };
      if (muted) {
        setVoiceError('Audio is muted. Unmute to hear the teacher speak.');
        return;
      }
      stopSpeech();
      setTutorState('speaking');
      speechCtrlRef.current = speakTutorStepsWithBrowser({
        segments: cleaned,
        lang,
        voiceStyle: prefsToUse.voiceStyle,
        speechSpeed: prefsToUse.speechSpeed,
        pitchOverride: prefsToUse.pitch,
        volume: prefsToUse.volume,
        preferredVoiceName: prefsToUse.voiceName,
        onStart: () => setTutorState('speaking'),
        onStepChange: (idx) => {
          const maxIdx = Math.max(0, activeBoardSteps.length - 1);
          const clamped = Math.min(maxIdx, Math.max(0, idx));
          setActiveStepIndex(clamped);
          persistStep(clamped);
        },
        onMouthLevel: (lvl) => setMouthLevel(lvl),
        onPauseChange: (paused) => setTutorState(paused ? 'paused' : 'speaking'),
        onEnd: () => {
          setTutorState('finished');
          if (activeBoardSteps.length > 0) persistStep(activeBoardSteps.length - 1);
        },
        onError: (msg) => {
          setVoiceError(msg);
          setTutorState('error');
        },
      });
    },
    [muted, stopSpeech, activePrefs, activeBoardSteps.length, persistStep]
  );

  // Clean up audio, recognition, and pending fetches on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      abortRef.current?.abort();
      recognitionRef.current?.stop();
    };
  }, [stopSpeech]);

  // Smooth scroll chat to newest message
  useEffect(() => {
    if (activeMessages.length > 0 || loading) {
      messagesEndRef.current?.scrollIntoView({ behavior: effectiveReducedMotion ? 'auto' : 'smooth' });
    }
  }, [activeMessages.length, loading, effectiveReducedMotion]);

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setStreamingText('');
    setTutorState('ready');
  }, []);

  const sendQuestion = useCallback(
    async (rawText: string, overrideLangMode?: TutorLanguageMode, forceGuided = false) => {
      const trimmed = rawText.trim();
      if (!trimmed || loading) return;

      if (trimmed.toLowerCase().includes('stop speaking')) {
        stopSpeech();
        return;
      }

      onTutorUsed?.();
      setInput('');
      setVoiceError(null);
      setConnectionErrorMsg(null);
      setLastFailedPrompt(null);

      const effectiveLangMode = overrideLangMode ?? activePrefs.languageMode;
      const resolvedLang = resolveTutorLanguage(effectiveLangMode, trimmed);

      const userMsg: TutorChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        text: trimmed,
        resolvedLanguage: resolvedLang,
        questionId: boardTab === 'question' ? question?.id : undefined,
        createdAt: new Date().toISOString(),
      };
      const priorHistory = activeMessages
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));
      appendMsg(userMsg, effectiveSkillSlug);
      setLoading(true);
      setStreamingText('');
      setTutorState('thinking');

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const useGuidedMode =
        forceGuided ||
        guidedModeOverride ||
        backendStatus.state === 'guided_lesson_mode';

      try {
        const useQuestionCtx = boardTab === 'question' && Boolean(question);
        const requestPayload = {
          skillSlug: effectiveSkillSlug,
          skillName: effectiveSkillName,
          questionId: useQuestionCtx ? question?.id : undefined,
          questionNumber: useQuestionCtx ? questionNumber : undefined,
          totalQuestions: useQuestionCtx ? totalQuestions : undefined,
          currentLesson: boardTab === 'lesson' ? activeLesson.title : undefined,
          conceptSlug: useQuestionCtx ? question?.conceptSlug : undefined,
          difficulty: useQuestionCtx ? question?.difficulty : undefined,
          scenario: useQuestionCtx ? question?.scenario : undefined,
          prompt: useQuestionCtx ? question?.prompt : undefined,
          questionType: useQuestionCtx ? question?.questionType : undefined,
          visualizationType: useQuestionCtx ? question?.visualizationType : undefined,
          visualizationData: useQuestionCtx ? question?.visualizationData : undefined,
          hints: useQuestionCtx && question?.hints ? [...question.hints] : undefined,
          mode: useQuestionCtx ? mode : ('general' as const),
          isAnswered: useQuestionCtx ? isAnswered : false,
          submittedAnswer:
            useQuestionCtx && isAnswered && !isScoredUnanswered ? submittedAnswer : undefined,
          availableExplanation:
            useQuestionCtx && isAnswered && !isScoredUnanswered
              ? availableExplanation
              : undefined,
          languageMode: effectiveLangMode,
          preferredLanguage: resolvedLang,
          learnerContext: activeLearnerContext,
          userMessage: trimmed,
          history: priorHistory,
          useGuidedFallback: useGuidedMode,
        };

        const res = useGuidedMode
          ? buildExplicitGuidedResponse(requestPayload)
          : await streamAITutor(requestPayload, effectiveIsSandbox, {
              signal: controller.signal,
              onToken: (partial) => setStreamingText(partial),
            });

        setStreamingText('');
        setActiveModelLabel(res.modelLabel);
        if (!res.isFallback) {
          setBackendStatus((prev) => ({
            ...prev,
            state: 'real_ai_connected',
            mode: res.source === 'configured-llm' ? 'configured-llm' : 'local-model',
            ollamaReachable: res.source === 'ollama' ? true : prev.ollamaReachable,
            modelInstalled: true,
            providerLabel: res.modelLabel,
          }));
        }
        if (res.policyNote) setPolicyNote(res.policyNote);

        if (useQuestionCtx) {
          setActiveStepIndex(0);
          setQuestionBoard({
            highlightSentence: res.highlightSentence,
            conceptSummary: res.conceptSummary,
            commonMistakes: res.commonMistakes,
            steps: res.steps ?? [],
            example: res.example,
            practicePrompt: res.practicePrompt,
            visualSpec: res.visualSpec ?? null,
          });
        }

        const tutorMsg: TutorChatMessage = {
          id: crypto.randomUUID(),
          role: 'tutor',
          text: res.reply + (res.followUpQuestion ? `\n\n${res.followUpQuestion}` : ''),
          steps: res.steps,
          highlightSentence: res.highlightSentence,
          conceptSummary: res.conceptSummary,
          commonMistakes: res.commonMistakes,
          example: res.example,
          practicePrompt: res.practicePrompt,
          lessonId: res.lessonId,
          visualSpec: res.visualSpec,
          resolvedLanguage: res.resolvedLanguage ?? resolvedLang,
          questionId: useQuestionCtx ? question?.id : undefined,
          source: res.source,
          modelLabel: res.modelLabel,
          isFallback: res.isFallback,
          createdAt: new Date().toISOString(),
        };
        appendMsg(tutorMsg, effectiveSkillSlug);

        const spokenSegments = [
          res.reply,
          ...(res.steps ?? []),
          res.example ?? '',
          res.followUpQuestion ?? '',
        ].filter(Boolean);
        lastSpokenRef.current = {
          segments: spokenSegments,
          lang: res.resolvedLanguage ?? resolvedLang,
        };
        setTutorState('ready');
        persistStep(activeStepIndex);

        if (activePrefs.autoSpeak && !muted) {
          speakSegments(spokenSegments, res.resolvedLanguage ?? resolvedLang);
        }
      } catch (err) {
        setStreamingText('');
        if (controller.signal.aborted) {
          setTutorState('ready');
          return;
        }
        if (err instanceof TutorConnectionError) {
          setBackendStatus(err.aiStatus);
          setConnectionErrorMsg(err.message);
          setLastFailedPrompt({ text: trimmed, langMode: overrideLangMode });
          setTutorState('error');
          return;
        }
        setTutorState('error');
        setConnectionErrorMsg('Could not generate a response right now. Please retry or switch to Guided Lesson Mode.');
        setLastFailedPrompt({ text: trimmed, langMode: overrideLangMode });
      } finally {
        setLoading(false);
        setStreamingText('');
      }
    },
    [
      loading,
      stopSpeech,
      onTutorUsed,
      activePrefs,
      boardTab,
      question,
      questionNumber,
      totalQuestions,
      activeLesson.title,
      appendMsg,
      effectiveSkillSlug,
      effectiveSkillName,
      mode,
      isAnswered,
      isScoredUnanswered,
      submittedAnswer,
      availableExplanation,
      activeLearnerContext,
      activeMessages,
      effectiveIsSandbox,
      guidedModeOverride,
      backendStatus.state,
      persistStep,
      activeStepIndex,
      muted,
      speakSegments,
    ]
  );

  // Execute queued dashboard prompt automatically when opened
  useEffect(() => {
    if (pendingPrompt && !loading) {
      const promptToRun = pendingPrompt;
      onConsumePendingPrompt?.();
      void sendQuestion(promptToRun);
    }
  }, [pendingPrompt, loading, onConsumePendingPrompt, sendQuestion]);

  const handleLanguageSwitch = (lang: TutorLanguageMode) => {
    setMicLang(getSpeechRecognitionLang(lang));
    void savePrefs({ ...activePrefs, languageMode: lang });
  };

  const handleTranslateAndExplain = (targetLang: 'ta' | 'en') => {
    handleLanguageSwitch(targetLang);
    const prompt =
      targetLang === 'ta'
        ? boardTab === 'question' && question
          ? 'இந்த கேள்வியை எளிமையான தமிழில் விளக்குங்கள்'
          : `${activeLesson.skillName} - ${activeLesson.title} என்பதை எளிமையான தமிழில் விளக்குங்கள்`
        : boardTab === 'question' && question
        ? 'Explain this question clearly in English'
        : `Explain ${activeLesson.skillName} - ${activeLesson.title} clearly in English`;
    void sendQuestion(prompt, targetLang);
  };

  const handleSavePrefs = async () => {
    setPrefsSavedNotice(null);
    const ok = await savePrefs(activePrefs);
    setPrefsSavedNotice(
      ok
        ? 'Voice preferences saved to your account.'
        : 'Saved locally (could not sync right now).'
    );
    window.setTimeout(() => setPrefsSavedNotice(null), 3500);
  };

  const handlePreviewVoice = () => {
    const previewLang: TutorResolvedLanguage =
      activePrefs.languageMode === 'auto' ? 'en' : activePrefs.languageMode;
    speakSegments([getPreviewSampleText(previewLang)], previewLang, activePrefs);
  };

  const handleStartListening = () => {
    setVoiceError(null);
    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!Ctor) {
      setVoiceError(
        'Browser speech recognition is unavailable here. Please type your question below.'
      );
      setMicConsentOpen(false);
      return;
    }

    stopSpeech();
    const rec = new (Ctor as new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    })();
    rec.lang = micLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const t = ev.results?.[0]?.[0]?.transcript ?? '';
      if (t) setInput(t);
    };
    rec.onerror = (ev) => {
      setListening(false);
      setTutorState('error');
      setVoiceError(
        ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed'
          ? 'Microphone permission was denied. You can always type your question instead.'
          : 'Voice recognition stopped. Please retry or type your question.'
      );
    };
    rec.onend = () => {
      setListening(false);
      setTutorState((prev) => (prev === 'listening' ? 'ready' : prev));
    };
    recognitionRef.current = rec;
    setMicConsentOpen(false);
    setListening(true);
    setTutorState('listening');
    try {
      rec.start();
    } catch {
      setListening(false);
      setTutorState('error');
      setVoiceError('Could not open microphone. Please type your doubt instead.');
    }
  };

  const completedLessonsCount = tutor.progress.filter((p) => p.completed).length;
  const effectiveStatusState = guidedModeOverride ? 'guided_lesson_mode' : backendStatus.state;
  const isLocalModel = effectiveStatusState === 'real_ai_connected';
  const displayedProviderLabel = guidedModeOverride
    ? 'Guided Lesson Mode (Built-In · Not AI Generated)'
    : activeModelLabel && isLocalModel
    ? activeModelLabel
    : backendStatus.providerLabel;
  const statusBadgeClass =
    effectiveStatusState === 'real_ai_connected'
      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/35'
      : effectiveStatusState === 'checking'
      ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/30'
      : effectiveStatusState === 'ai_unavailable'
      ? 'bg-rose-500/15 text-rose-200 border border-rose-500/35'
      : 'bg-amber-500/15 text-amber-200 border border-amber-500/35';
  const questionLabel =
    question && questionNumber
      ? totalQuestions
        ? `Question ${questionNumber} of ${totalQuestions}`
        : `Question ${questionNumber}`
      : 'Active Question';

  return (
    <div className={variant === 'overlay' ? 'space-y-4 p-4 sm:p-5' : 'space-y-5'}>
      {/* Classroom Header */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-cyan-500/30 p-4 sm:p-5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Live 3D Classroom
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusBadgeClass}`}>
              {displayedProviderLabel}
            </span>
            {effectiveStatusState !== 'checking' && effectiveStatusState !== 'real_ai_connected' && (
              <button
                type="button"
                onClick={() => {
                  setGuidedModeOverride(false);
                  void refreshBackendStatus();
                }}
                className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
              >
                Retry AI
              </button>
            )}
            {effectiveStatusState === 'real_ai_connected' && (
              <button
                type="button"
                onClick={() => setGuidedModeOverride(true)}
                className="rounded-full border border-slate-700 bg-space-950 px-2 py-0.5 text-[10px] text-slate-300 hover:border-amber-400 hover:text-amber-200"
              >
                Use Guided Mode
              </button>
            )}
          </div>
          <h1
            id={variant === 'overlay' ? 'ai-tutor-title' : undefined}
            className="text-xl font-extrabold text-white sm:text-2xl"
          >
            LogicGalaxy AI Tutor
          </h1>
          <p className="text-xs text-slate-300">
            {boardTab === 'question' && question
              ? `${effectiveSkillName} · ${questionLabel} · ${policyNote}`
              : 'Friendly bilingual classroom teacher in English, தமிழ், and Tamil + English (Tanglish).'}
            {effectiveIsSandbox && ' Local demo mode: progress & chats are saved only in this browser.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {question && (
            <div className="flex overflow-hidden rounded-xl border border-slate-700 bg-space-950 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setBoardTab('question');
                  setActiveStepIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  boardTab === 'question'
                    ? 'bg-cyan-500 text-space-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Current Question
              </button>
              <button
                type="button"
                onClick={() => {
                  setBoardTab('lesson');
                  setActiveStepIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  boardTab === 'lesson'
                    ? 'bg-cyan-500 text-space-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Lesson Library
              </button>
            </div>
          )}

          {(boardTab === 'lesson' || variant === 'page') && (
            <span className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 text-slate-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              {completedLessonsCount}/{GUIDED_LESSONS.length} Lessons Completed
            </span>
          )}

          <button
            type="button"
            onClick={() => setUse3D((v) => !v)}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 font-semibold text-cyan-200 hover:border-cyan-400"
          >
            {use3D && !effectiveLowGraphics ? 'Switch to 2D Teacher' : 'Switch to 3D Teacher'}
          </button>

          {variant === 'overlay' ? (
            <>
              <Link
                to={`/live-tutor${effectiveSkillSlug && effectiveSkillSlug !== 'general' ? `/${effectiveSkillSlug}` : ''}`}
                onClick={() => {
                  stopSpeech();
                  onClose?.();
                }}
                className="hidden items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-500/20 sm:inline-flex"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Full Page
              </Link>
              {onMinimize && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    onMinimize();
                  }}
                  aria-label="Minimize AI Tutor"
                  className="rounded-xl border border-slate-700 bg-space-950 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
              )}
              {onClose && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    onClose();
                  }}
                  aria-label="Close AI Tutor"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-600 bg-space-950 px-3 py-1.5 font-bold text-slate-100 hover:border-rose-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                  <span>Close</span>
                </button>
              )}
            </>
          ) : (
            <Link
              to="/dashboard"
              className="rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 font-semibold text-slate-200 hover:text-white"
            >
              ← Dashboard
            </Link>
          )}
        </div>
      </div>

      {/* Lesson Selector & Language Strip */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 text-xs sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 text-cyan-300" />
          <label htmlFor="live-lesson-select" className="font-semibold text-slate-300">
            Lesson:
          </label>
          <select
            id="live-lesson-select"
            value={selectedLessonId}
            onChange={(e) => {
              stopSpeech();
              setSelectedLessonId(e.target.value);
              setBoardTab('lesson');
            }}
            className="max-w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
          >
            {GUIDED_LESSONS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.skillName} — {l.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Language">
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleLanguageSwitch(opt.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                activePrefs.languageMode === opt.id
                  ? 'bg-cyan-500 text-space-950'
                  : 'border border-slate-700 bg-space-950 text-slate-300 hover:border-cyan-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Classroom Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT SIDE: Large 3D Robot Teacher + Free Browser Voice Controls */}
        <div className="space-y-4 lg:col-span-5">
          <LiveTutorTeacher3D
            state={tutorState}
            mouthLevel={mouthLevel}
            reducedMotion={effectiveReducedMotion}
            lowGraphics={effectiveLowGraphics || !use3D}
            className="h-[290px] sm:h-[340px]"
          />

          {/* Voice Controls Card */}
          <div className="glass-panel space-y-3 rounded-2xl p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold uppercase tracking-wider text-cyan-300">
                Voice Controls (Free Browser Voice)
              </span>
              <button
                type="button"
                onClick={() => {
                  setMuted((m) => {
                    if (!m) stopSpeech();
                    return !m;
                  });
                }}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                )}
                <span>{muted ? 'Muted' : 'Sound On'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const segments = [
                    activeBoardConceptSummary ?? '',
                    ...activeBoardSteps,
                    activeBoardExample ?? '',
                  ].filter(Boolean);
                  speakSegments(segments, effectiveLang);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-3 py-1.5 font-bold text-white"
              >
                <Play className="h-3.5 w-3.5" /> Speak Explanation
              </button>
              {tutorState === 'speaking' && (
                <button
                  type="button"
                  onClick={() => speechCtrlRef.current?.pause()}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-amber-200"
                >
                  <Pause className="h-3 w-3" /> Pause
                </button>
              )}
              {tutorState === 'paused' && (
                <button
                  type="button"
                  onClick={() => speechCtrlRef.current?.resume()}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-emerald-200"
                >
                  <Play className="h-3 w-3" /> Resume
                </button>
              )}
              <button
                type="button"
                onClick={stopSpeech}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-slate-300 hover:border-rose-400"
              >
                <Square className="h-3 w-3" /> Stop
              </button>
              <button
                type="button"
                onClick={() => {
                  if (lastSpokenRef.current.segments.length > 0) {
                    speakSegments(lastSpokenRef.current.segments, lastSpokenRef.current.lang);
                  } else {
                    speakSegments(
                      [activeBoardConceptSummary ?? '', ...activeBoardSteps].filter(Boolean),
                      effectiveLang
                    );
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-slate-300 hover:border-cyan-400"
              >
                <RotateCcw className="h-3 w-3" /> Replay
              </button>
              <button
                type="button"
                onClick={handlePreviewVoice}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-500/20"
              >
                <Volume2 className="h-3 w-3" /> Preview Voice
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold text-slate-300">
                  Device Voice ({browserVoices.length} detected)
                </span>
                <select
                  value={activePrefs.voiceName}
                  onChange={(e) =>
                    void savePrefs({ ...activePrefs, voiceName: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-space-950 px-2.5 py-1.5 text-[11px] text-white"
                >
                  <option value="">Auto (Prefer gentle ta-IN / en-IN)</option>
                  {browserVoices.map((v) => (
                    <option key={`${v.name}-${v.lang}`} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-slate-300">Speed</span>
                <select
                  value={activePrefs.speechSpeed}
                  onChange={(e) =>
                    void savePrefs({
                      ...activePrefs,
                      speechSpeed: e.target.value as TutorSpeechSpeed,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-space-950 px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="slow">Slow</option>
                  <option value="normal">Normal (Calm)</option>
                  <option value="fast">Slightly Fast</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-slate-300">
                  Pitch ({activePrefs.pitch.toFixed(2)})
                </span>
                <input
                  type="range"
                  min={0.75}
                  max={1.25}
                  step={0.05}
                  value={activePrefs.pitch}
                  onChange={(e) =>
                    void savePrefs({
                      ...activePrefs,
                      pitch: Number(e.target.value),
                    })
                  }
                  className="w-full accent-cyan-400"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="text-[11px] text-slate-300">
                  Volume ({Math.round(activePrefs.volume * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={1.0}
                  step={0.05}
                  value={activePrefs.volume}
                  onChange={(e) =>
                    void savePrefs({
                      ...activePrefs,
                      volume: Number(e.target.value),
                    })
                  }
                  className="w-full accent-violet-400"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleSavePrefs()}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
              >
                <Check className="h-3 w-3" /> Save Preferences
              </button>
              {prefsSavedNotice && (
                <span className="text-[11px] text-emerald-300">{prefsSavedNotice}</span>
              )}
            </div>

            {!voiceCaps.hasTamilVoice && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-2.5 text-[11px] text-amber-100">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>
                  No Tamil (<code>ta-IN</code>) voice is installed on this browser/device. Tamil &amp; Tanglish text explanations still work fully; install the Windows Tamil speech pack to enable local Tamil audio.
                </span>
              </div>
            )}

            {voiceError && (
              <div
                role="alert"
                className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-2 text-[11px] text-amber-100"
              >
                {voiceError}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: Digital Teaching Board */}
        <div className="space-y-4 lg:col-span-7">
          {boardTab === 'question' && question && (
            <div className="glass-panel space-y-1.5 rounded-2xl border border-violet-500/35 bg-violet-500/10 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-violet-200">
                  <HelpCircle className="h-3.5 w-3.5" />
                  {effectiveSkillName} · {questionLabel}
                </span>
                <span className="rounded-full bg-space-950/70 px-2 py-0.5 text-[10px] font-semibold capitalize text-cyan-200">
                  {question.difficulty} · {isAnswered ? 'Answer Locked (Review)' : isScoredUnanswered ? 'Scored Diagnostic (No Spoilers)' : 'Practice Mode'}
                </span>
              </div>
              {question.scenario && (
                <p className="text-[11px] leading-relaxed text-slate-300">{question.scenario}</p>
              )}
              <p className="font-semibold text-white">{question.prompt}</p>
            </div>
          )}

          <TutorVisualBoard
            question={boardTab === 'question' ? question : null}
            visualSpec={activeBoardVisualSpec}
            conceptSummary={activeBoardConceptSummary}
            commonMistakes={activeBoardCommonMistakes}
            highlightSentence={activeBoardHighlight}
            steps={activeBoardSteps}
            activeStepIndex={activeStepIndex}
            isAutoStepping={isAutoStepping}
            onToggleAutoStep={() => setIsAutoStepping((v) => !v)}
            onRestartSteps={() => {
              setIsAutoStepping(false);
              setActiveStepIndex(0);
              persistStep(0);
            }}
            onSelectStep={(idx) => {
              setActiveStepIndex(idx);
              persistStep(idx);
            }}
            onPrevStep={() => {
              const prev = Math.max(0, activeStepIndex - 1);
              setActiveStepIndex(prev);
              persistStep(prev);
            }}
            onNextStep={() => {
              const next = Math.min(Math.max(0, activeBoardSteps.length - 1), activeStepIndex + 1);
              setActiveStepIndex(next);
              persistStep(next);
            }}
            onRepeat={() =>
              speakSegments(
                [activeBoardSteps[activeStepIndex] ?? activeBoardConceptSummary ?? ''].filter(Boolean),
                effectiveLang
              )
            }
            example={activeBoardExample}
            practicePrompt={activeBoardPracticePrompt}
            caption={activeBoardSteps[activeStepIndex] ?? activeBoardConceptSummary}
            isSpeaking={tutorState === 'speaking'}
            reducedMotion={effectiveReducedMotion}
          />
        </div>
      </div>

      {/* BOTTOM: Full-Width Classroom Chat, Quick Actions & Voice Input */}
      <div className="glass-panel space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">Ask Any Doubt</h2>
          <div className="flex gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                handleNewChat();
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950 px-2.5 py-1 text-slate-200 hover:border-cyan-400"
            >
              <Plus className="h-3 w-3" /> New Chat
            </button>
            <button
              type="button"
              onClick={() => void handleClearChat()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950 px-2.5 py-1 text-slate-300 hover:border-rose-400 hover:text-rose-200"
            >
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          </div>
        </div>

        {/* Required Bottom Quick Action Buttons (8 Explainable Teaching Controls) */}
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            disabled={loading}
            onClick={() => void sendQuestion('Explain this simply step by step')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 font-semibold text-violet-100 hover:bg-violet-500/25 disabled:opacity-45"
          >
            <Lightbulb className="h-3.5 w-3.5" /> Explain Simply
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleTranslateAndExplain('ta')}
            className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-semibold text-amber-100 hover:bg-amber-500/20 disabled:opacity-45"
          >
            Explain in Tamil
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleTranslateAndExplain('en')}
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-500/20 disabled:opacity-45"
          >
            Explain in English
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void sendQuestion(`Show a visual step-by-step example for ${effectiveSkillName}`)}
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 font-semibold text-cyan-100 hover:bg-cyan-500/25 disabled:opacity-45"
          >
            Show a Visual Example
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void sendQuestion(
                boardTab === 'question' && question
                  ? `Show another scenario using the same ${effectiveSkillName} concept`
                  : `Show another real-world ${activeLesson.skillName} scenario`
              )
            }
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-semibold text-cyan-100 hover:bg-cyan-500/20 disabled:opacity-45"
          >
            Show Another Scenario
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void sendQuestion('Give me a gentle hint without revealing the final answer')}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 font-semibold text-slate-200 hover:border-cyan-400 disabled:opacity-45"
          >
            Give a Hint
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void sendQuestion('Check my understanding with one short question')}
            className="rounded-xl border border-slate-700 bg-space-950 px-3 py-1.5 font-semibold text-slate-200 hover:border-violet-400 disabled:opacity-45"
          >
            Check My Understanding
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void sendQuestion(
                isAnswered
                  ? 'Explain my mistake clearly and how to avoid it next time'
                  : 'What is the most common mistake students make on this concept?'
              )
            }
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-semibold text-rose-100 hover:bg-rose-500/20 disabled:opacity-45"
          >
            Explain My Mistake
          </button>
        </div>

        {/* Scrollable Chat History */}
        <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
          {activeMessages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-space-950/60 p-4 text-xs text-slate-400">
              Type or speak a follow-up question in English, தமிழ், or Tanglish.
            </div>
          ) : (
            activeMessages.slice(-14).map((m) => (
              <div
                key={m.id}
                className={`rounded-xl p-3 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-8 border border-cyan-500/35 bg-cyan-500/15 text-cyan-50'
                    : 'mr-4 border border-slate-800 bg-space-950/85 text-slate-200'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>{m.role === 'user' ? 'You' : m.modelLabel ?? 'Guided Lesson'}</span>
                  {m.resolvedLanguage && (
                    <span className="rounded bg-space-900 px-1.5 py-0.5 text-[9px] text-cyan-300">
                      {m.resolvedLanguage}
                    </span>
                  )}
                </div>
                <p className="whitespace-pre-line">{m.text}</p>
                {m.role === 'tutor' && (
                  <button
                    type="button"
                    onClick={() =>
                      speakSegments(
                        [m.text, ...(m.steps ?? []), m.example ?? ''].filter(Boolean),
                        m.resolvedLanguage ?? 'en'
                      )
                    }
                    className="mt-1.5 inline-flex items-center gap-1 rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-200"
                  >
                    <Volume2 className="h-3 w-3" /> Speak
                  </button>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="mr-4 space-y-2 rounded-xl border border-violet-500/40 bg-violet-500/10 p-3 text-xs text-violet-100">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                  {guidedModeOverride || backendStatus.state === 'guided_lesson_mode'
                    ? 'Preparing Guided Lesson…'
                    : `Generating live (${backendStatus.modelName ?? 'Ollama'})…`}
                </span>
                <button
                  type="button"
                  onClick={stopGenerating}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-400/50 bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-100 hover:bg-rose-500/25"
                >
                  <Square className="h-2.5 w-2.5" /> Stop Generating
                </button>
              </div>
              {streamingText ? (
                <p className="whitespace-pre-line leading-relaxed text-slate-100">{streamingText}</p>
              ) : (
                <p className="text-violet-200/80">Thinking through the best classroom explanation…</p>
              )}
            </div>
          )}
          {connectionErrorMsg && !loading && (
            <div
              role="alert"
              className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-100"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div className="space-y-1">
                  <div className="font-bold text-amber-200">{backendStatus.providerLabel}</div>
                  <p className="leading-relaxed">{connectionErrorMsg}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setGuidedModeOverride(false);
                    void refreshBackendStatus().then((st) => {
                      if (st.state === 'real_ai_connected' && lastFailedPrompt) {
                        void sendQuestion(lastFailedPrompt.text, lastFailedPrompt.langMode, false);
                      }
                    });
                  }}
                  className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/25"
                >
                  Retry Connection
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuidedModeOverride(true);
                    setConnectionErrorMsg(null);
                    if (lastFailedPrompt) {
                      void sendQuestion(lastFailedPrompt.text, lastFailedPrompt.langMode, true);
                    }
                  }}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/25"
                >
                  Use Guided Lesson Mode
                </button>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Lesson Follow-up Suggestions */}
        <div className="flex flex-wrap gap-1.5">
          {localizedLesson.followUpSuggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void sendQuestion(s)}
              className="rounded-full border border-slate-700 bg-space-950 px-2.5 py-1 text-[11px] text-slate-200 hover:border-cyan-400"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Consent-First Optional Microphone Notice */}
        {micConsentOpen && (
          <div className="space-y-2 rounded-xl border border-violet-500/40 bg-violet-500/10 p-3 text-xs text-violet-100">
            <div className="font-bold text-white">Microphone Consent</div>
            <p className="text-[11px] leading-relaxed">
              Browser speech recognition may process audio through your browser provider&apos;s online service. Audio is captured only after you click <strong>Start Listening</strong> and never recorded in the background. You can edit recognized text before sending.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMicLang('en-IN')}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  micLang === 'en-IN' ? 'bg-cyan-500 text-space-950' : 'border border-slate-600'
                }`}
              >
                English / Tanglish (en-IN)
              </button>
              <button
                type="button"
                onClick={() => setMicLang('ta-IN')}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  micLang === 'ta-IN' ? 'bg-cyan-500 text-space-950' : 'border border-slate-600'
                }`}
              >
                தமிழ் (ta-IN)
              </button>
              <button
                type="button"
                onClick={handleStartListening}
                className="rounded-lg bg-violet-500 px-3 py-1 text-[11px] font-bold text-white"
              >
                Start Listening
              </button>
              <button
                type="button"
                onClick={() => setMicConsentOpen(false)}
                className="rounded-lg border border-slate-600 px-2 py-1 text-[11px]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Question Input + Optional Microphone + Send */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => {
              if (listening) {
                recognitionRef.current?.stop();
                setListening(false);
                setTutorState('ready');
              } else {
                setMicConsentOpen((v) => !v);
              }
            }}
            aria-label={listening ? 'Stop Listening' : 'Optional Microphone Input'}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
              listening
                ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                : 'border-slate-700 bg-space-950 text-slate-200 hover:border-violet-400'
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span className="hidden sm:inline">{listening ? 'Stop Listening' : 'Ask by Voice'}</span>
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question in English, தமிழ், or Tanglish..."
            className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-space-950 px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45 sm:text-sm"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
