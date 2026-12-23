import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Camera,
  CameraOff,
  CheckCircle2,
  Compass,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';
import { useSound } from '../hooks/useSound';
import { useStudyTimer } from '../hooks/useStudyTimer';
import { useFocusMonitor } from '../hooks/useFocusMonitor';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { getSkillCoverage } from '../data/skillCoverage';
import {
  recordSessionInterruption,
  recordWorkspaceObservation,
  requestSkillContentReview,
  saveCodeDraft,
  startAssessmentSession,
  submitAssessmentAnswer,
  type AssessmentMode,
  type DiagnosticSummary,
} from '../services/dataService';
import type {
  Difficulty,
  FocusEventType,
  FocusMode,
  MistakeAnalysis,
  PracticeCompletionSummary,
  PublicQuestion,
  SessionReviewItem,
  SkillEstimateResult,
} from '../types';
import type { RubricCriterionResult } from '@shared/scenarioGrader';
import {
  computeSkillMetrics,
} from '@shared/learningMetrics';
import { QUESTIONS_DATA } from '../data/questionsData';
import { HintLadder } from '../components/HintLadder';
import { QuestionVisualization } from '../components/assessment/QuestionVisualization';
import { QuestionNavigator } from '../components/assessment/QuestionNavigator';
import { ReviewAnswerPanel } from '../components/assessment/ReviewAnswerPanel';
import { AssessmentPreflightModal } from '../components/assessment/AssessmentPreflightModal';
import { useTutor } from '../contexts/TutorContext';
import { CheckmarkPop, LevelUpBanner, StudyTimerPill } from '../components/ui/MicroAnimations';

const STAGE_LABELS = [
  'Basic Application',
  'Practical Scenario',
  'Scenario Analysis',
  'Intermediate Application',
  'Challenge Application',
];

const DIFF_LABEL: Record<Difficulty, string> = {
  easy: 'Beginner',
  medium: 'Intermediate',
  hard: 'Advanced',
};

type AssessmentViewStatus =
  | 'loading'
  | 'ready'
  | 'submitting'
  | 'paused'
  | 'completed'
  | 'error'
  | 'unavailable';

interface UnfinishedDraft {
  selectedOption: string;
  multiSelected: string[];
  orderedItems: string[];
  numericInput: string;
  writtenInput: string;
  confidence: number;
  hintsUsed: number;
}

function parseMode(raw: string | null): AssessmentMode {
  if (raw === 'practice' || raw === 'adaptive' || raw === 'mistakes' || raw === 'initial') {
    return raw;
  }
  return 'initial';
}

function parseListAnswer(raw: string): string[] {
  return raw
    .split('||')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function AssessmentPage() {
  const { skill } = useParams<{ skill: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const skillSlug = (skill ?? 'logical-reasoning').toLowerCase();
  const skillItem = SKILLS_CATALOG.find((s) => s.slug === skillSlug);
  const coverage = getSkillCoverage(skillSlug);
  const isSupported = Boolean(coverage?.assessmentAvailable);

  const initialModeParam = parseMode(searchParams.get('mode'));
  const forceFreshParam = searchParams.get('fresh') === '1';
  const reviewOnlyParam = searchParams.get('review') === '1';

  // Intentionally do NOT destructure signOut here: exiting fullscreen or switching skills must NEVER sign the learner out.
  const { user, isSandboxMode, dashboard, refreshDashboard } = useAuth();
  const { reducedMotion } = usePreferences();
  const { playSuccess, playError } = useSound();

  const [status, setStatus] = useState<AssessmentViewStatus>(isSupported ? 'loading' : 'unavailable');
  const [mode, setMode] = useState<AssessmentMode>(initialModeParam);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [resumedNotice, setResumedNotice] = useState(false);

  // Fullscreen & optional local webcam focus monitoring + AI Tutor state
  const [preflightOpen, setPreflightOpen] = useState(isSupported && !reviewOnlyParam);
  const [focusMode, setFocusMode] = useState<FocusMode>('standard');
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraLabel, setCameraLabel] = useState<string | null>(null);
  const [cameraPreviewPlaying, setCameraPreviewPlaying] = useState(false);
  const cameraPreviewRef = useRef<HTMLVideoElement | null>(null);
  const pauseRedirectedRef = useRef(false);
  const {
    setActiveContext: setGlobalTutorContext,
    clearActiveContext: clearGlobalTutorContext,
    openTutor: openGlobalTutor,
  } = useTutor();
  const [assistedByTutor, setAssistedByTutor] = useState(false);
  const [pendingModeConfig, setPendingModeConfig] = useState<{ mode: AssessmentMode; forceNew: boolean }>({
    mode: initialModeParam,
    forceNew: forceFreshParam,
  });

  // Ordered session history (answered questions ONLY) + current unanswered question
  const [reviewItems, setReviewItems] = useState<SessionReviewItem[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<PublicQuestion | null>(null);
  const [currentSelectionReason, setCurrentSelectionReason] = useState<string>('');
  const [activeIndex, setActiveIndex] = useState<number>(0); // < reviewItems.length = Review Mode
  const [incorrectOnlyNav, setIncorrectOnlyNav] = useState(false);

  // Active answering inputs
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [multiSelected, setMultiSelected] = useState<string[]>([]);
  const [orderedItems, setOrderedItems] = useState<string[]>([]);
  const [numericInput, setNumericInput] = useState<string>('');
  const [writtenInput, setWrittenInput] = useState<string>('');
  const [confidence, setConfidence] = useState<number>(3);
  const [hintsUsed, setHintsUsed] = useState(0);

  const [answeredCount, setAnsweredCount] = useState(0);
  const [practiceBankTotal, setPracticeBankTotal] = useState(coverage?.practiceCount || 50);
  const [recommendedDiff, setRecommendedDiff] = useState<Difficulty>('easy');
  const [error, setError] = useState<string | null>(null);
  const [reviewRequested, setReviewRequested] = useState(false);
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);

  const [finalEstimate, setFinalEstimate] = useState<SkillEstimateResult | null>(null);
  const [diagnosticSummary, setDiagnosticSummary] = useState<DiagnosticSummary | null>(null);
  const [sessionSummary, setSessionSummary] = useState<PracticeCompletionSummary | null>(null);
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  // Preserve unfinished answers in memory when navigating back & forth
  const unfinishedDraftsRef = useRef<Record<string, UnfinishedDraft>>({});
  const requestSeqRef = useRef(0);
  const activeAbortRef = useRef<AbortController | null>(null);

  const activeReviewItem =
    activeIndex >= 0 && activeIndex < reviewItems.length ? reviewItems[activeIndex] : null;
  const isReviewMode = Boolean(activeReviewItem);
  const displayedQuestion = activeReviewItem ? activeReviewItem.question : currentQuestion;
  const isJustSubmitted = Boolean(activeReviewItem && activeReviewItem.questionId === justSubmittedId);
  const showReadOnlyBadge = isReviewMode && !isJustSubmitted;

  // Pause active study time tracking while reviewing already-answered questions!
  const studyTimer = useStudyTimer({
    userId: user?.id,
    isSandbox: isSandboxMode,
    skillSlug,
    activityType: mode === 'initial' ? 'diagnostic' : mode === 'mistakes' ? 'review' : 'practice',
    enabled:
      isSupported &&
      (status === 'ready' || status === 'submitting') &&
      !isReviewMode &&
      Boolean(currentQuestion),
  });

  const saveCurrentUnfinishedDraft = useCallback(
    (q: PublicQuestion | null) => {
      if (!q) return;
      unfinishedDraftsRef.current[q.id] = {
        selectedOption,
        multiSelected: [...multiSelected],
        orderedItems: [...orderedItems],
        numericInput,
        writtenInput,
        confidence,
        hintsUsed,
      };
    },
    [selectedOption, multiSelected, orderedItems, numericInput, writtenInput, confidence, hintsUsed]
  );

  const loadDraftIntoInputs = useCallback(
    (q: PublicQuestion | null) => {
      if (!q) {
        setSelectedOption('');
        setMultiSelected([]);
        setOrderedItems([]);
        setNumericInput('');
        setWrittenInput('');
        setConfidence(3);
        setHintsUsed(0);
        return;
      }
      const inMem = unfinishedDraftsRef.current[q.id];
      if (inMem) {
        setSelectedOption(inMem.selectedOption);
        setMultiSelected([...inMem.multiSelected]);
        setOrderedItems(inMem.orderedItems.length > 0 ? [...inMem.orderedItems] : q.orderingItems ? [...q.orderingItems] : []);
        setNumericInput(inMem.numericInput);
        setWrittenInput(inMem.writtenInput);
        setConfidence(inMem.confidence);
        setHintsUsed(inMem.hintsUsed);
        return;
      }
      setSelectedOption('');
      setMultiSelected([]);
      setNumericInput('');
      setWrittenInput('');
      setConfidence(3);
      setHintsUsed(0);
      setOrderedItems(q.orderingItems ? [...q.orderingItems] : []);
      if (dashboard?.codeDrafts) {
        const saved = dashboard.codeDrafts[`assessment:${skillSlug}:${q.id}`];
        if (saved?.code) {
          if (q.questionType === 'short_written') setWrittenInput(saved.code);
          if (q.questionType === 'numerical') setNumericInput(saved.code);
        }
      }
    },
    [dashboard?.codeDrafts, skillSlug]
  );

  // Autosave unfinished written/numerical response drafts (debounced)
  useEffect(() => {
    if (!currentQuestion || isReviewMode || !user || status !== 'ready') return;
    if (
      currentQuestion.questionType !== 'short_written' &&
      currentQuestion.questionType !== 'numerical'
    ) {
      return;
    }
    const draftValue =
      currentQuestion.questionType === 'short_written' ? writtenInput : numericInput;
    if (!draftValue.trim()) return;
    const t = window.setTimeout(() => {
      void saveCodeDraft({
        userId: user.id,
        isSandbox: isSandboxMode,
        missionId: `assessment:${skillSlug}:${currentQuestion.id}`,
        code: draftValue,
        hintsUsed,
      }).catch(() => undefined);
    }, 900);
    return () => window.clearTimeout(t);
  }, [
    currentQuestion,
    isReviewMode,
    writtenInput,
    numericInput,
    user,
    isSandboxMode,
    skillSlug,
    hintsUsed,
    status,
  ]);

  const beginSession = useCallback(
    async (
      chosenMode: AssessmentMode,
      forceNew = false,
      chosenFocusMode?: FocusMode,
      openReviewAtStart = false
    ) => {
      if (!isSupported) {
        setStatus('unavailable');
        return;
      }

      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;
      const reqId = ++requestSeqRef.current;

      setMode(chosenMode);
      setStatus('loading');
      setError(null);
      setDuplicateNotice(null);
      setJustSubmittedId(null);
      setIncorrectOnlyNav(false);
      setFinalEstimate(null);
      setDiagnosticSummary(null);
      setSessionSummary(null);
      setResumedNotice(false);
      setAssistedByTutor(false);
      unfinishedDraftsRef.current = {};
      loadDraftIntoInputs(null);

      try {
        const res = await startAssessmentSession({
          isSandbox: isSandboxMode,
          skillSlug,
          mode: chosenMode,
          forceNew,
          focusMode: chosenFocusMode ?? focusMode,
          signal: controller.signal,
        });
        if (reqId !== requestSeqRef.current) return;

        const restoredItems = res.reviewItems ?? [];
        setSessionId(res.session.id);
        setReviewItems(restoredItems);
        setAnsweredCount(res.practiceAnsweredCount ?? res.answeredCount ?? restoredItems.length);
        if (res.practiceBankTotal) setPracticeBankTotal(res.practiceBankTotal);
        if (res.recommendedDifficulty) setRecommendedDiff(res.recommendedDifficulty);
        if (res.estimate) setFinalEstimate(res.estimate);
        if (res.sessionSummary) setSessionSummary(res.sessionSummary);
        setResumedNotice(Boolean(res.resumed));

        if (!res.nextQuestion) {
          if (chosenMode === 'mistakes' && restoredItems.length === 0) {
            setError('No unmastered mistakes left to revisit for this skill. Great work!');
            setStatus('error');
            return;
          }
          if (restoredItems.length > 0) {
            setCurrentQuestion(null);
            setActiveIndex(0);
            setStatus('completed');
            return;
          }
          setError('No remaining reviewed questions are available for this skill mode.');
          setStatus('unavailable');
          return;
        }

        setCurrentQuestion(res.nextQuestion);
        setCurrentSelectionReason(res.selectionReason);
        setActiveIndex(openReviewAtStart && restoredItems.length > 0 ? 0 : restoredItems.length);
        loadDraftIntoInputs(res.nextQuestion);
        setStatus('ready');
      } catch (err) {
        if (reqId !== requestSeqRef.current) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unable to load assessment questions.';
        setError(message);
        const code = (err as { code?: string } | null)?.code;
        setStatus(code === 'NO_REVIEWED_QUESTIONS' ? 'unavailable' : 'error');
      }
    },
    [isSupported, isSandboxMode, skillSlug, focusMode, loadDraftIntoInputs]
  );

  // Sync preflight state on route change; wait for explicit learner preflight confirmation before entering fullscreen
  useEffect(() => {
    pauseRedirectedRef.current = false;
    // Redirect legacy interactive ?mode=mistakes URLs to the strictly read-only Answer History page
    if (initialModeParam === 'mistakes') {
      navigate(`/answer-history?skill=${skillSlug}&status=incorrect`, { replace: true });
      return;
    }
    if (!isSupported) {
      setStatus('unavailable');
      setPreflightOpen(false);
      return;
    }
    setPendingModeConfig({ mode: initialModeParam, forceNew: forceFreshParam });
    setReviewItems([]);
    setCurrentQuestion(null);
    setSessionId(null);
    setError(null);
    if (reviewOnlyParam) {
      setFocusMode('standard');
      setPreflightOpen(false);
      void beginSession(initialModeParam, false, 'standard', true);
    } else {
      setPreflightOpen(true);
      setStatus('loading');
    }
    return () => {
      activeAbortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillSlug, isSupported, initialModeParam, forceFreshParam, reviewOnlyParam]);

  useEffect(() => {
    const video = cameraPreviewRef.current;
    if (!video || !cameraStream) {
      setCameraPreviewPlaying(false);
      return;
    }
    video.srcObject = cameraStream;
    const checkPlaying = () => {
      setCameraPreviewPlaying(video.readyState >= 2 && video.videoWidth > 0);
    };
    video.addEventListener('loadedmetadata', checkPlaying);
    video.addEventListener('playing', checkPlaying);
    void video.play().catch(() => setCameraPreviewPlaying(false));
    checkPlaying();
    return () => {
      video.removeEventListener('loadedmetadata', checkPlaying);
      video.removeEventListener('playing', checkPlaying);
    };
  }, [cameraStream, preflightOpen, focusMode]);

  const handleFocusInterrupt = useCallback(
    (
      eventType: FocusEventType,
      reasonLabel: string,
      action: 'pause' | 'end' = 'pause'
    ) => {
      if (pauseRedirectedRef.current || status === 'completed') return;
      pauseRedirectedRef.current = true;

      // 1. Stop accepting answers & pause active study timer immediately
      setStatus('paused');
      setCameraStream(null);

      // 2. Save any unfinished written/numerical response safely before leaving
      if (
        action === 'pause' &&
        currentQuestion &&
        !isReviewMode &&
        user &&
        (currentQuestion.questionType === 'short_written' ||
          currentQuestion.questionType === 'numerical')
      ) {
        const draftVal =
          currentQuestion.questionType === 'short_written' ? writtenInput : numericInput;
        if (draftVal.trim()) {
          void saveCodeDraft({
            userId: user.id,
            isSandbox: isSandboxMode,
            missionId: `assessment:${skillSlug}:${currentQuestion.id}`,
            code: draftVal,
            hintsUsed,
          }).catch(() => undefined);
        }
      }

      const friendlyMessage =
        action === 'end'
          ? 'Assessment ended. All submitted answers have been permanently saved and locked.'
          : eventType === 'fullscreen_exited'
          ? 'Assessment paused because you exited fullscreen. Your progress has been saved.'
          : eventType === 'tab_switched' || eventType === 'window_hidden'
          ? 'Assessment paused because you switched away from the tab. Your progress has been saved.'
          : `${reasonLabel} Your progress has been saved.`;

      // 3. Record neutral event, verify save succeeded, stay SIGNED IN, redirect to /dashboard
      void (async () => {
        let savedOk = true;
        if (sessionId && user) {
          savedOk = await recordSessionInterruption({
            isSandbox: isSandboxMode,
            userId: user.id,
            sessionId,
            skillSlug,
            eventType,
            reasonLabel,
            completedQuestions: reviewItems.length,
            action,
          });
        }
        const totalForMode =
          mode === 'initial' ? 5 : practiceBankTotal || 50;
        const pausedAssessment = {
          skillSlug,
          skillName: skillItem?.name ?? skillSlug,
          mode,
          sessionId: sessionId ?? '',
          completedCount: reviewItems.length,
          totalTarget: totalForMode,
          eventType,
          reasonLabel,
          action,
          message: savedOk
            ? friendlyMessage
            : `${reasonLabel} We could not confirm saving the event due to a network issue — please retry save below.`,
          savedOk,
          pausedAt: new Date().toISOString(),
        };
        try {
          sessionStorage.setItem('lg_paused_assessment', JSON.stringify(pausedAssessment));
        } catch {
          // ignore
        }
        await refreshDashboard().catch(() => undefined);
        navigate('/dashboard', { replace: true, state: { pausedAssessment } });
      })();
    },
    [
      status,
      currentQuestion,
      isReviewMode,
      user,
      writtenInput,
      numericInput,
      hintsUsed,
      sessionId,
      isSandboxMode,
      skillSlug,
      skillItem?.name,
      reviewItems.length,
      mode,
      practiceBankTotal,
      refreshDashboard,
      navigate,
    ]
  );

  const handleWorkspaceObservation = useCallback(
    (
      eventType: 'possible_phone_visible' | 'multiple_people_visible',
      reasonLabel: string
    ) => {
      if (!sessionId || !user) return;
      // Neutral metadata-only observation: never interrupts, pauses, or logs out the learner.
      void recordWorkspaceObservation({
        isSandbox: isSandboxMode,
        userId: user.id,
        sessionId,
        skillSlug,
        eventType,
        reasonLabel,
        completedQuestions: reviewItems.length,
      }).catch(() => undefined);
    },
    [sessionId, user, isSandboxMode, skillSlug, reviewItems.length]
  );

  const focusMonitor = useFocusMonitor({
    active:
      !preflightOpen &&
      (status === 'ready' || status === 'submitting') &&
      Boolean(currentQuestion) &&
      (focusMode === 'fullscreen' || focusMode === 'fullscreen_camera'),
    focusMode,
    cameraStream,
    videoElementRef: cameraPreviewRef,
    graceSeconds: 10,
    onInterrupt: handleFocusInterrupt,
    onObservation: handleWorkspaceObservation,
  });

  // Always exit fullscreen gracefully when the assessment finishes
  useEffect(() => {
    if (status === 'completed' || status === 'error') {
      focusMonitor.stopAllCameraTracks();
      setCameraStream(null);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Keep global AI Tutor automatically synchronized with the active skill & question (e.g. Q12 -> Q13)
  useEffect(() => {
    setGlobalTutorContext({
      skillSlug,
      skillName: skillItem?.name ?? skillSlug,
      question: displayedQuestion ?? null,
      questionNumber: displayedQuestion ? activeIndex + 1 : undefined,
      totalQuestions:
        mode === 'initial'
          ? 5
          : mode === 'mistakes'
          ? Math.max(reviewItems.length + (currentQuestion ? 1 : 0), activeIndex + 1)
          : practiceBankTotal,
      mode,
      isAnswered: isReviewMode,
      submittedAnswer: isReviewMode ? activeReviewItem?.submittedAnswer : undefined,
      availableExplanation: isReviewMode ? activeReviewItem?.explanation : undefined,
      onTutorUsed: () => {
        if (!isReviewMode) setAssistedByTutor(true);
      },
    });
  }, [
    skillSlug,
    skillItem?.name,
    displayedQuestion,
    activeIndex,
    practiceBankTotal,
    reviewItems.length,
    currentQuestion,
    mode,
    isReviewMode,
    activeReviewItem?.submittedAnswer,
    activeReviewItem?.explanation,
    setGlobalTutorContext,
  ]);

  useEffect(() => {
    return () => {
      clearGlobalTutorContext();
    };
  }, [clearGlobalTutorContext]);

  const navigateToIndex = useCallback(
    (targetIdx: number) => {
      const maxIdx = currentQuestion ? reviewItems.length : Math.max(0, reviewItems.length - 1);
      if (targetIdx < 0 || targetIdx > maxIdx) return;

      // Save unfinished draft when leaving the current unanswered question
      if (!isReviewMode && currentQuestion) {
        saveCurrentUnfinishedDraft(currentQuestion);
      }
      setDuplicateNotice(null);
      setJustSubmittedId(null);
      setActiveIndex(targetIdx);
      if (targetIdx === reviewItems.length && currentQuestion) {
        loadDraftIntoInputs(currentQuestion);
      }
      setStatus('ready');
    },
    [currentQuestion, reviewItems.length, isReviewMode, saveCurrentUnfinishedDraft, loadDraftIntoInputs]
  );

  const handlePrevious = useCallback(() => {
    if (activeIndex <= 0) return;
    if (incorrectOnlyNav && activeIndex <= reviewItems.length) {
      for (let i = activeIndex - 1; i >= 0; i--) {
        if (!reviewItems[i].isCorrect) {
          navigateToIndex(i);
          return;
        }
      }
      return;
    }
    navigateToIndex(activeIndex - 1);
  }, [activeIndex, incorrectOnlyNav, reviewItems, navigateToIndex]);

  const handleNext = useCallback(() => {
    if (incorrectOnlyNav && isReviewMode) {
      for (let i = activeIndex + 1; i < reviewItems.length; i++) {
        if (!reviewItems[i].isCorrect) {
          navigateToIndex(i);
          return;
        }
      }
      if (currentQuestion) {
        navigateToIndex(reviewItems.length);
      } else if (finalEstimate) {
        setStatus('completed');
      }
      return;
    }

    if (activeIndex < reviewItems.length - 1) {
      navigateToIndex(activeIndex + 1);
      return;
    }
    if (currentQuestion) {
      navigateToIndex(reviewItems.length);
      return;
    }
    if (finalEstimate) {
      setStatus('completed');
    }
  }, [
    incorrectOnlyNav,
    isReviewMode,
    activeIndex,
    reviewItems,
    currentQuestion,
    finalEstimate,
    navigateToIndex,
  ]);

  const handleReturnToCurrent = useCallback(() => {
    if (!currentQuestion) return;
    setIncorrectOnlyNav(false);
    navigateToIndex(reviewItems.length);
  }, [currentQuestion, reviewItems.length, navigateToIndex]);

  // Keyboard shortcuts: Left/Right arrows for review navigation (outside inputs/textareas)
  useEffect(() => {
    if (status !== 'ready') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowLeft' && activeIndex > 0) {
        e.preventDefault();
        handlePrevious();
      } else if (e.key === 'ArrowRight' && isReviewMode) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, activeIndex, isReviewMode, handlePrevious, handleNext]);

  const getSubmissionPayload = (): string => {
    if (!currentQuestion) return '';
    switch (currentQuestion.questionType) {
      case 'multi_select':
        return multiSelected.join('||');
      case 'ordering':
        return orderedItems.join('||');
      case 'numerical':
        return numericInput.trim();
      case 'short_written':
        return writtenInput.trim();
      default:
        return selectedOption;
    }
  };

  const canSubmit = (): boolean => {
    if (!currentQuestion || isReviewMode) return false;
    switch (currentQuestion.questionType) {
      case 'multi_select':
        return multiSelected.length > 0;
      case 'ordering':
        return orderedItems.length > 0;
      case 'numerical':
        return numericInput.trim().length > 0;
      case 'short_written':
        return writtenInput.trim().length >= 5;
      default:
        return selectedOption.length > 0;
    }
  };

  const handleSubmitAnswer = async () => {
    if (isReviewMode || !sessionId || !currentQuestion || status === 'submitting') return;
    const submittedAnswer = getSubmissionPayload();
    if (!submittedAnswer) return;

    setStatus('submitting');
    setError(null);
    setDuplicateNotice(null);

    try {
      const res = await submitAssessmentAnswer({
        isSandbox: isSandboxMode,
        sessionId,
        questionId: currentQuestion.id,
        submittedAnswer,
        hintsUsed,
        confidenceRating: confidence,
        assistedByTutor,
      });

      if (res.alreadySubmitted) {
        setDuplicateNotice('This question was already submitted. Showing your original saved result.');
      } else if (res.isCorrect) {
        playSuccess();
      } else {
        playError();
      }

      delete unfinishedDraftsRef.current[currentQuestion.id];

      const item: SessionReviewItem = res.reviewItem ?? {
        position: res.questionPosition ?? reviewItems.length + 1,
        questionId: currentQuestion.id,
        question: currentQuestion,
        submittedAnswer,
        isCorrect: res.isCorrect,
        scorePct: res.scorePct,
        correctOption: res.correctOption,
        explanation: res.explanation,
        reasoningSteps: res.reasoningSteps,
        rubricBreakdown: res.rubricBreakdown as RubricCriterionResult[] | undefined,
        uncertaintyNote: res.uncertaintyNote,
        mistakeAnalysis: (res.mistakeAnalysis ?? null) as MistakeAnalysis | null,
        learningTip:
          res.learningTip ??
          res.mistakeAnalysis?.followUpQuestion ??
          currentQuestion.hints[0] ??
          'Review each stated constraint carefully.',
        hintsUsed,
        confidenceRating: confidence,
        submittedAt: res.submittedAt ?? new Date().toISOString(),
      };

      const nextList = (() => {
        const existingIdx = reviewItems.findIndex((r) => r.questionId === item.questionId);
        if (existingIdx >= 0) {
          const copy = [...reviewItems];
          copy[existingIdx] = item;
          return copy;
        }
        return [...reviewItems, item];
      })();

      const newIdx = nextList.findIndex((r) => r.questionId === item.questionId);
      setReviewItems(nextList);
      setActiveIndex(newIdx >= 0 ? newIdx : nextList.length - 1);
      setJustSubmittedId(item.questionId);
      setAnsweredCount(res.practiceAnsweredCount ?? res.answeredCount ?? nextList.length);
      if (res.practiceBankTotal) setPracticeBankTotal(res.practiceBankTotal);
      setFinalEstimate(res.estimate);
      if (res.sessionSummary) setSessionSummary(res.sessionSummary);
      if (res.diagnosticSummary) {
        setDiagnosticSummary(res.diagnosticSummary);
        setRecommendedDiff(res.diagnosticSummary.recommendedPracticeDifficulty);
      }

      if (res.isCompleted || !res.nextQuestion) {
        setCurrentQuestion(null);
        setCurrentSelectionReason('Session completed.');
        await refreshDashboard();
      } else {
        setCurrentQuestion(res.nextQuestion);
        setCurrentSelectionReason(res.selectionReason);
        loadDraftIntoInputs(res.nextQuestion);
      }
      setStatus('ready');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to grade answer. Please try again.');
      setStatus('ready');
    }
  };

  const moveOrderItem = (idx: number, dir: -1 | 1) => {
    if (isReviewMode) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= orderedItems.length) return;
    const copy = [...orderedItems];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setOrderedItems(copy);
  };

  const isPracticeLike = mode === 'practice' || mode === 'adaptive';
  const totalTarget =
    mode === 'initial'
      ? 5
      : isPracticeLike
      ? practiceBankTotal || 50
      : Math.max(reviewItems.length + (currentQuestion ? 1 : 0), 1);
  const progressDone = isPracticeLike ? Math.max(reviewItems.length, answeredCount) : reviewItems.length;
  const progressPct = Math.min(100, Math.round((progressDone / Math.max(1, totalTarget)) * 100));
  const displayedNumber = Math.min(totalTarget, activeIndex + 1);
  const incorrectCount = useMemo(
    () => reviewItems.filter((item) => !item.isCorrect).length,
    [reviewItems]
  );

  const skillSwitcherGroups = useMemo(() => {
    const registeredSlugs = new Set((dashboard?.userSkills ?? []).map((u) => u.skillSlug));
    const answers = dashboard?.assessmentAnswers ?? [];
    const sessions = dashboard?.assessmentSessions ?? [];
    const attempts = dashboard?.missionAttempts ?? [];
    const studySessions = dashboard?.studySessions ?? [];

    const buildEntry = (slug: string, name: string) => {
      const cov = getSkillCoverage(slug);
      const diagIds = new Set(
        QUESTIONS_DATA.filter((q) => q.skillSlug === slug && q.isInitial).map((q) => q.id)
      );
      const pTotal = cov?.availableQuestionCount
        ? Math.max(0, cov.availableQuestionCount - diagIds.size)
        : 50;
      const m = computeSkillMetrics({
        skillSlug: slug,
        answers,
        sessions,
        attempts,
        studySessions,
        practiceBankTotal: pTotal,
        diagnosticQuestionIds: diagIds,
      });
      const statusText =
        m.practiceUniqueAnswered >= pTotal && pTotal > 0
          ? 'Completed'
          : m.practiceUniqueAnswered > 0
          ? `${m.practiceUniqueAnswered}/${pTotal}`
          : m.diagnosticAnsweredCount > 0
          ? `Diag ${m.diagnosticAnsweredCount}/5`
          : 'Not Started';
      const nextMode: AssessmentMode = m.diagnosticCompleted ? 'practice' : 'initial';
      return { slug, name, statusText, nextMode };
    };

    const registered = SKILLS_CATALOG.filter(
      (s) => registeredSlugs.has(s.slug) && getSkillCoverage(s.slug)?.assessmentAvailable
    ).map((s) => buildEntry(s.slug, s.name));
    const others = SKILLS_CATALOG.filter(
      (s) => !registeredSlugs.has(s.slug) && getSkillCoverage(s.slug)?.assessmentAvailable
    ).map((s) => buildEntry(s.slug, s.name));
    return { registered, others };
  }, [dashboard]);

  const handleSwitchSkill = (nextSlug: string) => {
    if (!nextSlug || nextSlug === skillSlug) return;
    if (
      currentQuestion &&
      !isReviewMode &&
      user &&
      (currentQuestion.questionType === 'short_written' ||
        currentQuestion.questionType === 'numerical')
    ) {
      const draftVal =
        currentQuestion.questionType === 'short_written' ? writtenInput : numericInput;
      if (draftVal.trim()) {
        void saveCodeDraft({
          userId: user.id,
          isSandbox: isSandboxMode,
          missionId: `assessment:${skillSlug}:${currentQuestion.id}`,
          code: draftVal,
          hintsUsed,
        }).catch(() => undefined);
      }
    }
    focusMonitor.suppressInterrupts();
    setCameraStream(null);
    const target = [...skillSwitcherGroups.registered, ...skillSwitcherGroups.others].find(
      (e) => e.slug === nextSlug
    );
    navigate(`/assessment/${nextSlug}?mode=${target?.nextMode ?? 'initial'}`);
  };

  const handleBackToDashboard = () => {
    focusMonitor.suppressInterrupts();
    setCameraStream(null);
    navigate('/dashboard');
  };

  const openCompletedReview = (onlyIncorrect: boolean) => {
    if (reviewItems.length === 0) return;
    setIncorrectOnlyNav(onlyIncorrect);
    setJustSubmittedId(null);
    if (onlyIncorrect) {
      const firstWrong = reviewItems.findIndex((r) => !r.isCorrect);
      setActiveIndex(firstWrong >= 0 ? firstWrong : 0);
    } else {
      setActiveIndex(0);
    }
    setStatus('ready');
  };

  if (!isSupported || (status === 'unavailable' && !displayedQuestion)) {
    const relatedReadySkills = SKILLS_CATALOG.filter(
      (s) => s.isSupported && s.slug !== skillSlug
    )
      .sort((a, b) => {
        const sameA = Number(a.category === skillItem?.category);
        const sameB = Number(b.category === skillItem?.category);
        return sameB - sameA;
      })
      .slice(0, 3);

    return (
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-12">
        <div className="glass-panel space-y-4 rounded-3xl border border-amber-500/30 p-8 text-center">
          <span className="inline-block rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-200">
            0/50 Scored Bank · Questions Not Published Yet
          </span>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            {skillItem?.name ?? skillSlug}
          </h1>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-300">
            {error ??
              'A reviewed 5-question initial assessment and 50-question scored practice bank are not published for this skill yet. LogicGalaxy never fabricates questions or scores — you can practice any ready skill below right now or optionally open the AI Tutor for informal study.'}
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setGlobalTutorContext({
                  skillSlug,
                  skillName: skillItem?.name ?? skillSlug,
                  question: null,
                  mode: 'general',
                  isAnswered: false,
                });
                openGlobalTutor(
                  `Teach me ${skillItem?.name ?? skillSlug} step by step with practical real-world examples.`
                );
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-violet-500/45 bg-violet-500/15 px-5 py-2.5 text-xs font-bold text-violet-100 hover:bg-violet-500/25"
            >
              <Bot className="h-4 w-4" /> Ask AI Tutor (Optional Study)
            </button>
            <Link
              to="/live-tutor"
              className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20"
            >
              Open Full Live 3D Tutor
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {!reviewRequested ? (
              <button
                type="button"
                onClick={async () => {
                  await requestSkillContentReview({
                    isSandbox: isSandboxMode,
                    userId: user?.id ?? 'local-sandbox-user',
                    skillSlug,
                    skillName: skillItem?.name ?? skillSlug,
                    category: skillItem?.category ?? 'Custom',
                  });
                  setReviewRequested(true);
                }}
                className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
              >
                Request Scored Question Bank Review
              </button>
            ) : (
              <span className="rounded-xl bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200">
                Review request saved!
              </span>
            )}
            <Link
              to="/dashboard"
              className="rounded-xl border border-slate-700 bg-space-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        <div className="glass-panel space-y-3 rounded-2xl p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Related Ready Skills (5Q Diagnostic + 50Q Practice)
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {relatedReadySkills.map((rel) => (
              <Link
                key={rel.slug}
                to={`/assessment/${rel.slug}?mode=initial`}
                className="rounded-xl border border-slate-800 bg-space-950/75 p-3.5 text-left transition hover:border-cyan-400/60"
              >
                <div className="text-xs font-bold text-white">{rel.name}</div>
                <div className="mt-0.5 text-[10px] text-slate-400">{rel.category}</div>
                <div className="mt-2 text-[11px] font-semibold text-cyan-300">
                  Start Skill →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const currentStageLabel =
    displayedQuestion?.stageLabel ??
    (mode === 'initial'
      ? STAGE_LABELS[Math.min(activeIndex, 4)]
      : mode === 'mistakes'
      ? 'Revisit Mistakes'
      : 'Adaptive Practice');
  const wordCount = writtenInput.trim() ? writtenInput.trim().split(/\s+/).length : 0;

  // Helpers for read-only highlighted answer rendering in Review Mode
  const reviewSubmittedSet = new Set(
    activeReviewItem ? parseListAnswer(activeReviewItem.submittedAnswer).map((s) => s.toLowerCase()) : []
  );
  const reviewCorrectLower = (activeReviewItem?.correctOption ?? '').trim().toLowerCase();
  const reviewOrderingItems = activeReviewItem
    ? parseListAnswer(activeReviewItem.submittedAnswer)
    : [];

  if (isSupported && preflightOpen) {
    return (
      <AssessmentPreflightModal
        skillName={skillItem?.name ?? skillSlug}
        modeLabel={
          pendingModeConfig.mode === 'initial'
            ? '5-Question Level Test'
            : pendingModeConfig.mode === 'mistakes'
            ? 'Revisit Mistakes'
            : `${practiceBankTotal}-Question Practice`
        }
        isResuming={Boolean(
          dashboard?.assessmentSessions.some(
            (s) =>
              s.skillSlug === skillSlug &&
              s.mode === pendingModeConfig.mode &&
              (s.status === 'interrupted' || s.status === 'in_progress')
          )
        )}
        onCancel={() => {
          setCameraStream(null);
          setCameraLabel(null);
          navigate('/dashboard');
        }}
        onStart={({ focusMode: chosenFocus, cameraStream: stream, cameraLabel: chosenLabel }) => {
          setFocusMode(chosenFocus);
          setCameraStream(stream);
          setCameraLabel(chosenLabel);
          setPreflightOpen(false);
          void beginSession(pendingModeConfig.mode, pendingModeConfig.forceNew, chosenFocus);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6">
      {/* Secondary focus blur warning & gentle camera absence grace countdown */}
      {(focusMonitor.secondaryWarning || focusMonitor.absenceWarning) && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/45 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-100"
        >
          <span>
            {focusMonitor.absenceWarning
              ? `${focusMonitor.absenceWarning}${
                  focusMonitor.graceCountdown !== null
                    ? ` Pausing in ${focusMonitor.graceCountdown}s — your progress will be saved automatically.`
                    : ''
                }`
              : focusMonitor.secondaryWarning}
          </span>
        </div>
      )}

      {/* Neutral, dismissible local object-detection reminders (NEVER pause, accuse, or log out) */}
      {(focusMonitor.phoneReminder || focusMonitor.multiPersonReminder) && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-2 rounded-2xl border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs text-amber-100"
        >
          {focusMonitor.phoneReminder && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="font-semibold text-amber-100">
                  Possible Phone Detected — {focusMonitor.phoneReminder.message}
                </div>
                <div className="text-[11px] text-amber-200/80">
                  Uncertain local camera observation (cannot detect devices outside the camera field
                  of view). Never treated as proof of cheating and will not log you out.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={focusMonitor.recheckPhoneReminder}
                  className="rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/25"
                >
                  Re-check
                </button>
                <button
                  type="button"
                  onClick={focusMonitor.dismissPhoneReminder}
                  className="rounded-lg border border-slate-600 bg-space-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-400"
                >
                  Not a Phone / Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => {
                    focusMonitor.stopAllCameraTracks();
                    handleFocusInterrupt(
                      'assessment_ended',
                      'Learner confirmed using another device — assessment ended and submitted answers saved.',
                      'end'
                    );
                  }}
                  className="rounded-lg border border-rose-400/60 bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-100 hover:bg-rose-500/30"
                >
                  I Used Another Device · End &amp; Save
                </button>
              </div>
            </div>
          )}
          {focusMonitor.multiPersonReminder && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="font-semibold text-amber-100">
                  {focusMonitor.multiPersonReminder.message}
                </div>
                <div className="text-[11px] text-amber-200/80">
                  Uncertain local camera observation — never treated as cheating and will not log you out.
                </div>
              </div>
              <button
                type="button"
                onClick={focusMonitor.dismissMultiPersonReminder}
                className="rounded-lg border border-slate-600 bg-space-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-400"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      {/* Optional local camera live preview & REAL MediaPipe detector status */}
      {focusMode === 'fullscreen_camera' &&
        (cameraStream ||
          focusMonitor.presenceStatus === 'camera_disconnected' ||
          focusMonitor.presenceStatus === 'detector_unavailable') && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs ${
            focusMonitor.presenceStatus === 'face_detected'
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : focusMonitor.presenceStatus === 'camera_disconnected'
              ? 'border-rose-500/45 bg-rose-500/10'
              : focusMonitor.presenceStatus === 'face_not_detected' ||
                focusMonitor.presenceStatus === 'detector_unavailable'
              ? 'border-amber-500/45 bg-amber-500/10'
              : 'border-cyan-500/35 bg-cyan-500/10'
          }`}
        >
          <div className="flex items-center gap-3">
            {cameraStream && (
              <video
                ref={cameraPreviewRef}
                autoPlay
                muted
                playsInline
                className={`h-14 w-20 rounded-lg border bg-black object-cover ${
                  focusMonitor.presenceStatus === 'face_detected'
                    ? 'border-emerald-500/50'
                    : focusMonitor.presenceStatus === 'face_not_detected'
                    ? 'border-amber-400/60'
                    : 'border-slate-700'
                }`}
              />
            )}
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    focusMonitor.presenceStatus === 'face_detected'
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : focusMonitor.presenceStatus === 'camera_disconnected'
                      ? 'bg-rose-500/20 text-rose-200'
                      : focusMonitor.presenceStatus === 'face_not_detected' ||
                        focusMonitor.presenceStatus === 'detector_unavailable'
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'bg-cyan-500/20 text-cyan-200'
                  }`}
                >
                  {focusMonitor.presenceStatus === 'initializing' ? (
                    <Loader2 className={`h-3 w-3 ${reducedMotion ? '' : 'animate-spin'}`} />
                  ) : focusMonitor.presenceStatus === 'camera_disconnected' ? (
                    <CameraOff className="h-3 w-3" />
                  ) : (
                    <Camera className="h-3 w-3" />
                  )}
                  <span>
                    {focusMonitor.presenceStatus === 'face_detected'
                      ? `${focusMonitor.presenceStatusLabel} · Face Visible`
                      : focusMonitor.presenceStatus === 'face_not_detected'
                      ? `${focusMonitor.presenceStatusLabel} · Face Outside Camera View`
                      : focusMonitor.presenceStatus === 'detector_unavailable'
                      ? `${focusMonitor.presenceStatusLabel} · Detection Unavailable`
                      : focusMonitor.presenceStatusLabel}
                  </span>
                </span>
                {cameraPreviewPlaying && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Camera Active
                  </span>
                )}
                {cameraLabel && (
                  <span className="text-[11px] text-slate-300">{cameraLabel}</span>
                )}
              </div>
              <div className="text-[10px] text-slate-300">
                {focusMonitor.detectorError
                  ? focusMonitor.detectorError
                  : cameraPreviewPlaying
                  ? `Local MediaPipe face-presence check · ${
                      focusMonitor.objectDetectorStatus === 'active'
                        ? 'Local object check active'
                        : focusMonitor.objectDetectorStatus === 'unavailable'
                        ? focusMonitor.objectDetectorError ?? 'Camera detection is temporarily unavailable.'
                        : 'Loading object detector...'
                    } · Video only · No recording · No facial recognition`
                  : 'Waiting for live camera frames...'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(focusMonitor.presenceStatus === 'detector_unavailable' ||
              focusMonitor.presenceStatus === 'camera_disconnected') && (
              <button
                type="button"
                onClick={() => {
                  focusMonitor.stopAllCameraTracks();
                  setCameraStream(null);
                  setCameraLabel(null);
                  setFocusMode(document.fullscreenElement ? 'fullscreen' : 'standard');
                }}
                className="rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/25"
              >
                Continue in Accessible Camera-Free Mode
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                focusMonitor.stopAllCameraTracks();
                setCameraStream(null);
                setCameraLabel(null);
                setFocusMode(document.fullscreenElement ? 'fullscreen' : 'standard');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-rose-400/50"
            >
              <CameraOff className="h-3 w-3" /> Disable Camera
            </button>
          </div>
        </div>
      )}
      {/* Header Bar */}
      {/* Header Bar with Independent Skill Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
            {skillItem?.category ?? 'Skill'} ·{' '}
            {mode === 'initial'
              ? '5-Question Level Test'
              : mode === 'mistakes'
              ? 'Revisit Mistakes'
              : `${practiceBankTotal}-Question Practice`}{' '}
            · Untimed
          </span>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            {skillItem?.name ?? skillSlug}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="skill-switcher-select">
            Select Skill
          </label>
          <select
            id="skill-switcher-select"
            aria-label="Select Skill"
            value={skillSlug}
            onChange={(e) => handleSwitchSkill(e.target.value)}
            className="rounded-xl border border-cyan-500/40 bg-space-900 px-3 py-1.5 text-xs font-semibold text-cyan-100 focus:border-cyan-400 focus:outline-none"
          >
            {skillSwitcherGroups.registered.length > 0 && (
              <optgroup label="My Registered Skills">
                {skillSwitcherGroups.registered.map((e) => (
                  <option key={e.slug} value={e.slug}>
                    {e.name} ({e.statusText})
                  </option>
                ))}
              </optgroup>
            )}
            {skillSwitcherGroups.others.length > 0 && (
              <optgroup label="Other Available Skills">
                {skillSwitcherGroups.others.map((e) => (
                  <option key={e.slug} value={e.slug}>
                    {e.name} ({e.statusText})
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <StudyTimerPill
            formattedTime={studyTimer.formattedTime}
            isPaused={studyTimer.isPaused || isReviewMode}
          />
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="rounded-xl border border-slate-700 bg-space-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => void beginSession('initial', true)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'initial'
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            5Q Level Test
          </button>
          <button
            type="button"
            onClick={() => void beginSession('practice', false)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isPracticeLike
                ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                : 'border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            Practice ({practiceBankTotal}Q)
          </button>
          <Link
            to={`/answer-history?skill=${skillSlug}`}
            className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
          >
            Answer History
          </Link>
          <Link
            to={`/skills/${skillSlug}`}
            className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-cyan-400 hover:text-white"
          >
            Skill Graphs
          </Link>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400">
          <span>
            {status === 'completed'
              ? `Completed ${reviewItems.length} of ${totalTarget}`
              : `Question ${displayedNumber} of ${totalTarget} · ${currentStageLabel}`}
            {resumedNotice && status === 'ready' && (
              <span className="ml-2 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                Resumed saved progress
              </span>
            )}
          </span>
          <span className="font-semibold text-cyan-300">Progress {progressPct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-space-900">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Compact Collapsible Question Navigator (1–50 in practice, 1–5 in diagnostic) */}
      {(status === 'ready' || status === 'submitting') && (reviewItems.length > 0 || currentQuestion) && (
        <QuestionNavigator
          totalTarget={totalTarget}
          reviewItems={reviewItems}
          hasCurrentUnanswered={Boolean(currentQuestion)}
          activeIndex={activeIndex}
          incorrectOnly={incorrectOnlyNav}
          onToggleIncorrectOnly={() => {
            setIncorrectOnlyNav((prev) => {
              const next = !prev;
              if (next && activeReviewItem?.isCorrect) {
                const firstWrong = reviewItems.findIndex((r) => !r.isCorrect);
                if (firstWrong >= 0) setActiveIndex(firstWrong);
              }
              return next;
            });
          }}
          onSelectIndex={navigateToIndex}
        />
      )}

      {/* Error State Card */}
      {status === 'error' && (
        <div
          role="alert"
          className="glass-panel mx-auto max-w-2xl space-y-4 rounded-3xl border border-rose-500/40 p-8 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Assessment Notice</h2>
          <p className="text-sm leading-relaxed text-rose-100">{error}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void beginSession(mode, false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
            <Link
              to="/dashboard"
              className="rounded-xl border border-slate-700 bg-space-900 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-cyan-400"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* Loading State */}
      {status === 'loading' && (
        <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-3xl p-12 text-center">
          <Loader2 className={`h-7 w-7 text-cyan-400 ${reducedMotion ? '' : 'animate-spin'}`} />
          <div className="text-sm font-semibold text-white">Loading scenario question...</div>
          <div className="text-xs text-slate-400">
            Checking saved progress and restoring your session order.
          </div>
        </div>
      )}

      {/* Completed / Practice Completed Summary */}
      {status === 'completed' && finalEstimate && (
        <div className="glass-panel mx-auto max-w-4xl space-y-5 rounded-3xl p-6 sm:p-8">
          <LevelUpBanner
            level={finalEstimate.level}
            skillName={skillItem?.name ?? skillSlug}
            reducedMotion={reducedMotion}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                {isPracticeLike ? 'Practice Completed' : 'Saved to Your Skill Evidence'}
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-white">
                {isPracticeLike ? 'Session Summary' : 'Preliminary Estimate'}:{' '}
                <span className="text-cyan-300">{finalEstimate.level}</span>
              </h2>
            </div>
            <div className="rounded-2xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3 text-center">
              <div className="text-2xl font-black text-white">
                {sessionSummary
                  ? sessionSummary.accuracyPct
                  : diagnosticSummary
                  ? diagnosticSummary.accuracyPct
                  : finalEstimate.score}
                %
              </div>
              <div className="text-[10px] text-cyan-200">
                {sessionSummary
                  ? `${sessionSummary.correctCount}/${sessionSummary.totalCompleted} Accuracy`
                  : diagnosticSummary
                  ? `${diagnosticSummary.correct}/${diagnosticSummary.correct + diagnosticSummary.incorrect} Accuracy`
                  : 'Weighted Score'}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-space-950/70 p-3 text-center">
              <div className="text-xl font-black text-white">
                {sessionSummary?.totalCompleted ?? reviewItems.length}
              </div>
              <div className="text-[11px] text-slate-400">Questions Completed</div>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
              <div className="text-xl font-black text-emerald-300">
                {sessionSummary?.correctCount ?? reviewItems.filter((r) => r.isCorrect).length}
              </div>
              <div className="text-[11px] text-emerald-200/80">Correct Answers</div>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-center">
              <div className="text-xl font-black text-rose-300">
                {sessionSummary?.incorrectCount ?? incorrectCount}
              </div>
              <div className="text-[11px] text-rose-200/80">Incorrect Answers</div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-200">{finalEstimate.explanation}</p>

          {!isPracticeLike && (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
              <strong>Important:</strong> Five questions provide only a preliminary estimate and do
              not prove mastery. Continue with the {practiceBankTotal}-question adaptive practice
              bank to strengthen your evidence.
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.values(finalEstimate.conceptBreakdown).map((c) => (
              <div key={c.conceptSlug} className="rounded-xl border border-slate-800 bg-space-950/70 p-3">
                <div className="text-xs font-semibold capitalize text-white">
                  {c.conceptSlug.replace(/-/g, ' ')}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">
                    {c.correct}/{c.total} correct
                  </span>
                  <span
                    className={
                      c.status === 'Demonstrated'
                        ? 'font-semibold text-emerald-300'
                        : 'font-semibold text-amber-300'
                    }
                  >
                    {c.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {!isPracticeLike ? (
              <button
                type="button"
                onClick={() => void beginSession('practice', false)}
                className="glow-cyan inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:brightness-110"
              >
                <span>Continue to 50 Practice Questions</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void beginSession('practice', true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" /> Start New Practice
              </button>
            )}
            {reviewItems.length > 0 && (
              <button
                type="button"
                onClick={() => openCompletedReview(false)}
                className="rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-5 py-2.5 text-sm font-bold text-cyan-100 hover:bg-cyan-500/25"
              >
                Review All Questions
              </button>
            )}
            {incorrectCount > 0 && (
              <button
                type="button"
                onClick={() => openCompletedReview(true)}
                className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-5 py-2.5 text-sm font-bold text-rose-200 hover:bg-rose-500/25"
              >
                Review Incorrect Answers ({incorrectCount})
              </button>
            )}
            <Link
              to={`/skills/${skillSlug}`}
              className="rounded-xl border border-slate-700 bg-space-900 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:border-cyan-400"
            >
              View Skill Progress
            </Link>
          </div>
        </div>
      )}

      {/* Two-Column Interactive Workspace (Answering & Read-Only Review Mode) */}
      {(status === 'ready' || status === 'submitting') && displayedQuestion && (
        <div
          key={`${displayedQuestion.id}-${isReviewMode ? 'review' : 'answer'}`}
          className={`grid items-start gap-6 lg:grid-cols-12 ${reducedMotion ? '' : 'lg-fade-slide'}`}
        >
          {/* LEFT: Scenario, Answer Options / Read-Only Review & Navigation */}
          <div className="glass-panel space-y-5 rounded-3xl p-6 sm:p-8 lg:col-span-7">
            {/* Review Mode Visible Badge */}
            {showReadOnlyBadge && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100"
              >
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Lock className="h-3.5 w-3.5 text-amber-300" />
                  Review Mode · Answer Already Submitted
                </span>
                {currentQuestion && (
                  <button
                    type="button"
                    onClick={handleReturnToCurrent}
                    className="rounded-lg bg-cyan-500/20 px-2.5 py-1 font-bold text-cyan-200 hover:bg-cyan-500/30"
                  >
                    Return to Current Question →
                  </button>
                )}
              </div>
            )}

            {duplicateNotice && (
              <div role="status" className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
                {duplicateNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-cyan-200">
                <Compass className="h-4 w-4 shrink-0 text-cyan-400" />
                <span>
                  {isReviewMode
                    ? `Question ${activeIndex + 1} · Read-only review (scores & streak unchanged)`
                    : currentSelectionReason}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full border border-slate-700 bg-space-950 px-2.5 py-0.5 capitalize text-slate-300">
                  {displayedQuestion.conceptSlug.replace(/-/g, ' ')}
                </span>
                <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-0.5 capitalize text-violet-200">
                  {DIFF_LABEL[displayedQuestion.difficulty]}
                </span>
                <button
                  type="button"
                  onClick={() => openGlobalTutor()}
                  className="inline-flex items-center gap-1 rounded-full border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-0.5 font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <Bot className="h-3 w-3" /> Ask AI Tutor
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-100"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{error}</span>
              </div>
            )}

            {displayedQuestion.scenario && (
              <div className="whitespace-pre-line rounded-2xl border border-cyan-500/25 bg-cyan-500/5 p-4 text-sm leading-relaxed text-slate-200">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  {displayedQuestion.scenarioTitle ?? 'Real-World Scenario'}
                </div>
                {displayedQuestion.scenario}
              </div>
            )}

            {displayedQuestion.codeSnippet && (
              <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-space-950 p-4 font-mono text-xs text-cyan-200">
                <code>{displayedQuestion.codeSnippet}</code>
              </pre>
            )}

            <h2 className="text-lg font-bold leading-snug text-white">{displayedQuestion.prompt}</h2>

            {/* Answer Inputs (fully disabled & highlighted in Review Mode) */}
            {displayedQuestion.questionType === 'numerical' && (
              <div className="space-y-2">
                <label htmlFor="numeric-answer" className="block text-xs text-slate-300">
                  {isReviewMode
                    ? 'Your submitted numeric value'
                    : `Enter your calculated value ${displayedQuestion.numericUnit ? `(${displayedQuestion.numericUnit})` : ''}`}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="numeric-answer"
                    type="text"
                    inputMode="decimal"
                    disabled={isReviewMode}
                    value={activeReviewItem ? activeReviewItem.submittedAnswer : numericInput}
                    onChange={(e) => setNumericInput(e.target.value)}
                    placeholder="e.g. 30"
                    className={`w-56 rounded-xl border bg-space-950 px-4 py-3 font-mono text-lg text-white focus:outline-none ${
                      activeReviewItem
                        ? activeReviewItem.isCorrect
                          ? 'border-emerald-500/60 opacity-90'
                          : 'border-rose-500/60 opacity-90'
                        : 'border-slate-700 focus:border-cyan-400'
                    }`}
                  />
                  {displayedQuestion.numericUnit && (
                    <span className="text-sm font-semibold text-cyan-200">
                      {displayedQuestion.numericUnit}
                    </span>
                  )}
                </div>
              </div>
            )}

            {displayedQuestion.questionType === 'short_written' && (
              <div className="space-y-2">
                {displayedQuestion.rubricCriteria && (
                  <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-xs text-violet-100">
                    <div className="font-semibold">What strong responses include:</div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-200">
                      {displayedQuestion.rubricCriteria.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <textarea
                  rows={5}
                  disabled={isReviewMode}
                  value={activeReviewItem ? activeReviewItem.submittedAnswer : writtenInput}
                  onChange={(e) => setWrittenInput(e.target.value)}
                  placeholder="Write your clear, structured response here... (draft autosaves)"
                  className={`w-full rounded-xl border bg-space-950 p-3 text-sm text-white focus:outline-none ${
                    isReviewMode ? 'border-slate-800 opacity-90' : 'border-slate-700 focus:border-cyan-400'
                  }`}
                />
                {!isReviewMode && (
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{wordCount} word(s)</span>
                    <span>Evaluated against transparent rubric signals</span>
                  </div>
                )}
              </div>
            )}

            {displayedQuestion.questionType === 'multi_select' && displayedQuestion.options && (
              <div className="space-y-2.5">
                <div className="text-xs text-cyan-200">
                  {isReviewMode ? 'Your saved selections (read-only):' : 'Select ALL options that apply:'}
                </div>
                {displayedQuestion.options.map((opt) => {
                  const checked = isReviewMode
                    ? reviewSubmittedSet.has(opt.trim().toLowerCase())
                    : multiSelected.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isReviewMode}
                      onClick={() =>
                        setMultiSelected((prev) =>
                          prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
                        )
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                        checked
                          ? isReviewMode
                            ? activeReviewItem?.isCorrect
                              ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                              : 'border-violet-400/70 bg-violet-500/15 text-white'
                            : 'border-violet-400 bg-violet-500/15 text-white'
                          : 'border-slate-700/80 bg-space-950/70 text-slate-200'
                      } ${isReviewMode ? 'cursor-default opacity-90' : 'hover:border-slate-500'}`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-bold ${
                          checked ? 'border-violet-300 bg-violet-500 text-white' : 'border-slate-600'
                        }`}
                      >
                        {checked ? '✓' : ''}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {displayedQuestion.questionType === 'ordering' && (
              <div className="space-y-2">
                <div className="text-xs text-cyan-200">
                  {isReviewMode
                    ? 'Your submitted order (read-only):'
                    : 'Arrange items from 1st (top) to last (bottom):'}
                </div>
                {(isReviewMode && reviewOrderingItems.length > 0
                  ? reviewOrderingItems
                  : orderedItems
                ).map((item, idx) => (
                  <div
                    key={`${item}-${idx}`}
                    className={`flex items-center justify-between gap-3 rounded-xl border bg-space-950 px-4 py-3 text-sm text-white ${
                      isReviewMode
                        ? activeReviewItem?.isCorrect
                          ? 'border-emerald-500/40'
                          : 'border-rose-500/40'
                        : 'border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-500/20 text-xs font-bold text-cyan-200">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </div>
                    {!isReviewMode && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveOrderItem(idx, -1)}
                          aria-label={`Move ${item} up`}
                          className="rounded-lg border border-slate-700 p-1 text-slate-300 hover:border-cyan-400 disabled:opacity-30"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === orderedItems.length - 1}
                          onClick={() => moveOrderItem(idx, 1)}
                          aria-label={`Move ${item} down`}
                          className="rounded-lg border border-slate-700 p-1 text-slate-300 hover:border-cyan-400 disabled:opacity-30"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {(displayedQuestion.questionType === 'multiple_choice' ||
              displayedQuestion.questionType === 'scenario_mcq' ||
              displayedQuestion.questionType === 'situational_judgment' ||
              displayedQuestion.questionType === 'code_output' ||
              displayedQuestion.questionType === 'debugging') &&
              displayedQuestion.options && (
                <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
                  {displayedQuestion.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isPicked = isReviewMode
                      ? opt.trim().toLowerCase() ===
                        (activeReviewItem?.submittedAnswer ?? '').trim().toLowerCase()
                      : selectedOption === opt;
                    const isRightOpt =
                      isReviewMode && opt.trim().toLowerCase() === reviewCorrectLower;

                    let cardCls = 'border-slate-700/80 bg-space-950/70 text-slate-200';
                    let badgeCls = 'bg-space-900 text-slate-400';

                    if (isReviewMode) {
                      if (isRightOpt) {
                        cardCls = 'border-emerald-400 bg-emerald-500/15 text-emerald-100';
                        badgeCls = 'bg-emerald-500 text-space-950';
                      } else if (isPicked && !isRightOpt) {
                        cardCls = 'border-rose-400 bg-rose-500/15 text-rose-100';
                        badgeCls = 'bg-rose-500 text-white';
                      } else {
                        cardCls = 'border-slate-800 bg-space-950/50 text-slate-400';
                      }
                    } else if (isPicked) {
                      cardCls = 'border-cyan-400 bg-cyan-500/15 text-white';
                      badgeCls = 'bg-cyan-500 text-space-950';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={isPicked}
                        disabled={isReviewMode}
                        onClick={() => setSelectedOption(opt)}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${cardCls} ${
                          isReviewMode ? 'cursor-default' : 'hover:border-slate-500'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${badgeCls}`}
                          >
                            {letter}
                          </span>
                          <span className="pt-0.5 leading-snug">{opt}</span>
                        </div>
                        {isReviewMode && isRightOpt && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                            <CheckCircle2 className="h-3 w-3" /> Correct
                          </span>
                        )}
                        {isReviewMode && isPicked && !isRightOpt && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                            <XCircle className="h-3 w-3" /> Your pick
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

            {/* Self-reported confidence (only when answering) */}
            {!isReviewMode && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-space-950/60 px-4 py-3 text-xs">
                  <span className="text-slate-300">Optional confidence check (self-reported):</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setConfidence(n)}
                        className={`h-7 w-7 rounded-lg font-bold transition ${
                          confidence === n
                            ? 'bg-violet-500 text-white'
                            : 'bg-space-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <HintLadder
                  hints={displayedQuestion.hints}
                  hintsUsed={hintsUsed}
                  onUnlockHint={setHintsUsed}
                />
              </>
            )}

            {/* Instant celebration banner on freshly submitted answer OR full read-only review panel */}
            {isReviewMode && activeReviewItem && (
              <div className={`space-y-3 ${reducedMotion ? '' : 'lg-fade-slide'}`}>
                {isJustSubmitted && (
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
                    {activeReviewItem.isCorrect ? (
                      <CheckmarkPop reducedMotion={reducedMotion} />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-400" />
                    )}
                    <span>
                      {activeReviewItem.isCorrect
                        ? 'Strong response — saved to your evidence!'
                        : 'Saved — review the explanation & Mistake Detective below.'}
                    </span>
                  </div>
                )}
                <ReviewAnswerPanel item={activeReviewItem} />
              </div>
            )}

            {/* Navigation & Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={handlePrevious}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-space-900 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-cyan-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous Question
              </button>

              <div className="flex flex-wrap items-center justify-end gap-2">
                {isReviewMode && currentQuestion && activeIndex < reviewItems.length - 1 && (
                  <button
                    type="button"
                    onClick={handleReturnToCurrent}
                    className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20"
                  >
                    Return to Current Question
                  </button>
                )}

                {!isReviewMode ? (
                  <button
                    type="button"
                    disabled={!canSubmit() || status === 'submitting'}
                    onClick={() => void handleSubmitAnswer()}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className={`h-4 w-4 ${reducedMotion ? '' : 'animate-spin'}`} />
                        <span>Checking...</span>
                      </>
                    ) : (
                      <span>Submit Answer</span>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    <span>
                      {!currentQuestion && activeIndex >= reviewItems.length - 1
                        ? 'View Estimate Summary'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Visualization Panel (read-only in Review Mode) */}
          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <QuestionVisualization
              question={displayedQuestion}
              orderedItems={
                displayedQuestion.questionType === 'ordering'
                  ? isReviewMode && reviewOrderingItems.length > 0
                    ? reviewOrderingItems
                    : orderedItems
                  : undefined
              }
              onMoveOrderItem={
                !isReviewMode && displayedQuestion.questionType === 'ordering'
                  ? moveOrderItem
                  : undefined
              }
              submitted={isReviewMode}
              correctSummary={activeReviewItem?.correctOption}
              reducedMotion={reducedMotion}
            />
          </div>
        </div>
      )}
    </div>
  );
}
