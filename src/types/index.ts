import type {
  Difficulty,
  SkillLevel,
  ConceptStatus,
  ConceptEvidenceSummary,
  SkillEstimateResult,
} from '@shared/adaptiveEngine';
import type { MistakeAnalysis } from '@shared/mistakeDetective';
import type { PythonExecutionResult, TraceStep } from '@shared/pythonEngine';
import type { RubricCriterionResult } from '@shared/scenarioGrader';
import type { VisualizationType } from './visualization';
import type { StudyActivityType, StudySessionRecord } from '@shared/learningMetrics';

export type { VisualizationType, StudyActivityType, StudySessionRecord };

export type {
  Difficulty,
  SkillLevel,
  ConceptStatus,
  ConceptEvidenceSummary,
  SkillEstimateResult,
  MistakeAnalysis,
  PythonExecutionResult,
  TraceStep,
};

export type SkillCategory =
  | 'Programming'
  | 'Databases'
  | 'Data Science'
  | 'Artificial Intelligence'
  | 'Machine Learning'
  | 'Data Analytics'
  | 'Cybersecurity Fundamentals'
  | 'Cloud Computing'
  | 'Web Development'
  | 'Communication'
  | 'Aptitude'
  | 'Logical Reasoning'
  | 'Business'
  | 'Management'
  | 'Design'
  | 'Leadership'
  | 'Teamwork'
  | 'Professional Skills';

export interface Profile {
  id: string;
  email: string | null;
  displayName: string;
  onboardingCompleted: boolean;
  isAdmin: boolean;
  reducedMotion: boolean;
  lowGraphics: boolean;
  soundEnabled: boolean;
  learningGoals?: string[];
  createdAt: string;
}

export interface ContentReviewRequest {
  id: string;
  skillName: string;
  skillSlug: string;
  category: string;
  notes?: string;
  status: 'pending' | 'reviewed';
  requestedAt: string;
}

export interface BattleRecord {
  id: string;
  mode: 'practice' | 'speed' | 'debugging' | 'logic' | 'daily' | 'aptitude' | 'communication';
  challengeId: string;
  passed: boolean;
  accuracyPct: number;
  testsPassed: number;
  testsTotal: number;
  elapsedSeconds: number;
  completedAt: string;
}

// Future multiplayer match architecture (unused until real authenticated matches are built)
export interface MultiplayerMatchSession {
  matchId: string;
  mode: 'speed' | 'debugging' | 'logic';
  status: 'waiting' | 'in_progress' | 'completed';
  participantIds: string[];
  challengeId: string;
  createdAt: string;
}

export interface SkillItem {
  id: string;
  slug: string;
  name: string;
  category: SkillCategory;
  description: string;
  planetName?: string;
  planetTheme?: string;
  isFeatured: boolean;
  isSupported: boolean;
  accentColor: string;
}

export interface CourseItem {
  id: string;
  slug: string;
  title: string;
  provider: string;
  category: string;
}

export interface UserSkill {
  id: string;
  skillSlug: string;
  skillName: string;
  isCustom: boolean;
  estimatedLevel: SkillLevel;
  confidenceRating?: number; // 1..5 self-reported
  lastAssessedAt?: string;
  isArchived?: boolean;
  archivedAt?: string | null;
}

export interface UserCourse {
  id: string;
  courseSlug?: string;
  title: string;
  provider?: string;
  isCustom: boolean;
  isSelfReported: true;
  completedDate?: string;
}

export interface ConceptItem {
  id: string;
  skillSlug: string;
  slug: string;
  name: string;
  description: string;
  orderIndex: number;
}

export type QuestionType =
  | 'multiple_choice'
  | 'scenario_mcq'
  | 'multi_select'
  | 'situational_judgment'
  | 'numerical'
  | 'short_written'
  | 'ordering'
  | 'code_output'
  | 'debugging';

export interface QuestionDataTable {
  headers: string[];
  rows: Array<Array<string | number>>;
}

export interface PublicQuestion {
  id: string;
  skillSlug: string;
  conceptSlug: string;
  difficulty: Difficulty;
  scenario?: string;
  scenarioTitle?: string;
  prompt: string;
  codeSnippet?: string;
  questionType: QuestionType;
  options?: string[];
  orderingItems?: string[];
  numericUnit?: string;
  rubricCriteria?: string[];
  dataTable?: QuestionDataTable;
  stageLabel?: string;
  visualizationType?: VisualizationType;
  visualizationData?: Record<string, unknown>;
  accessibleDescription?: string;
  reviewStatus?: 'draft' | 'reviewed' | 'archived';
  hints: [string, string, string];
  isInitial: boolean;
  initialOrder?: number;
}

export interface MissionExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface WhatIfChallenge {
  title: string;
  changedCondition: string;
  prompt: string;
  predictionOptions: string[];
}

export interface PublicMission {
  id: string;
  slug: string;
  skillSlug: string;
  conceptSlug: string;
  title: string;
  planetArea: string;
  difficulty: Difficulty;
  story: string;
  objective: string;
  starterCode: string;
  schemaSql?: string;
  examples: MissionExample[];
  hints: [string, string, string];
  whatIf?: WhatIfChallenge;
  comingSoon?: boolean;
}

export type FocusMode = 'standard' | 'fullscreen' | 'fullscreen_camera';

export type FocusEventType =
  | 'fullscreen_exited'
  | 'tab_switched'
  | 'window_hidden'
  | 'camera_unavailable'
  | 'camera_permission_revoked'
  | 'presence_unconfirmed'
  | 'possible_phone_visible'
  | 'multiple_people_visible'
  | 'assessment_paused'
  | 'assessment_ended'
  | 'session_resumed';

export interface AssessmentFocusEvent {
  id: string;
  sessionId: string;
  skillSlug: string;
  eventType: FocusEventType;
  reasonLabel: string;
  completedQuestions: number;
  createdAt: string;
}

export type TutorLanguageMode = 'en' | 'ta' | 'tanglish' | 'auto';
export type TutorResolvedLanguage = 'en' | 'ta' | 'tanglish';
export type TutorAvatarMode = 'robot' | 'human' | 'lightweight' | 'text';
export type TutorVoiceStyle = 'soft' | 'calm' | 'friendly' | 'professional';
export type TutorSpeechSpeed = 'slow' | 'normal' | 'fast';
export type TutorState =
  | 'ready'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'paused'
  | 'finished'
  | 'error';

export interface TutorPreferences {
  languageMode: TutorLanguageMode;
  avatarMode: TutorAvatarMode;
  voiceStyle: TutorVoiceStyle;
  voiceName: string;
  speechSpeed: TutorSpeechSpeed;
  pitch: number; // 0.75..1.25 gentle classroom range
  volume: number; // 0..1
  autoSpeak: boolean;
}

export interface TutorProgressRecord {
  id: string;
  skillSlug: string;
  lessonId: string;
  lessonTitle: string;
  lastStep: number;
  totalSteps: number;
  completed: boolean;
  languageMode: TutorLanguageMode;
  studiedAt: string;
}

export interface TutorVisualSpec {
  type: VisualizationType;
  data: Record<string, unknown>;
  accessibleDescription: string;
  codeTrace?: {
    code: string;
    steps: Array<{
      line: number;
      variables: Record<string, unknown>;
      output: string[];
    }>;
    finalOutput: string[];
  };
}

export interface TutorLearnerContext {
  weakConcepts?: string[];
  lastMistakeSummary?: string;
  trackedSkills?: string[];
}

export interface TutorChatMessage {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  steps?: string[];
  highlightSentence?: string;
  example?: string;
  practicePrompt?: string;
  conceptSummary?: string;
  commonMistakes?: string[];
  lessonId?: string;
  visualSpec?: TutorVisualSpec;
  resolvedLanguage?: TutorResolvedLanguage;
  questionId?: string;
  source?: 'ollama' | 'configured-llm' | 'guided-lesson' | 'guided-tutor-fallback';
  modelLabel?: string;
  isFallback?: boolean;
  createdAt: string;
}

export interface TutorRequestPayload {
  skillSlug: string;
  skillName: string;
  questionId?: string;
  questionNumber?: number;
  totalQuestions?: number;
  currentLesson?: string;
  conceptSlug?: string;
  difficulty?: Difficulty;
  scenario?: string;
  prompt?: string;
  questionType?: QuestionType;
  visualizationType?: VisualizationType;
  visualizationData?: Record<string, unknown>;
  hints?: string[];
  mode?: 'initial' | 'adaptive' | 'practice' | 'mistakes' | 'general';
  isAnswered?: boolean;
  submittedAnswer?: string;
  availableExplanation?: string;
  languageMode?: TutorLanguageMode;
  preferredLanguage?: TutorResolvedLanguage;
  learnerContext?: TutorLearnerContext;
  userMessage: string;
  history?: Array<{ role: 'user' | 'tutor'; text: string }>;
  stream?: boolean;
  useGuidedFallback?: boolean;
}

export interface TutorResponsePayload {
  reply: string;
  steps: string[];
  highlightSentence?: string;
  example?: string;
  practicePrompt?: string;
  conceptSummary?: string;
  commonMistakes?: string[];
  lessonId?: string;
  followUpSuggestions?: string[];
  visualSpec?: TutorVisualSpec;
  resolvedLanguage: TutorResolvedLanguage;
  followUpQuestion?: string;
  source: 'ollama' | 'configured-llm' | 'guided-lesson' | 'guided-tutor-fallback';
  modelLabel: string;
  isFallback: boolean;
  policyNote: string;
}

export interface AssessmentSession {
  id: string;
  skillSlug: string;
  mode: 'initial' | 'adaptive' | 'practice' | 'mistakes';
  status: 'in_progress' | 'completed' | 'abandoned' | 'interrupted' | 'ended';
  score: number | null;
  estimatedLevel: SkillLevel;
  explanation: string | null;
  questionOrder?: string[];
  currentQuestionId?: string | null;
  focusMode?: FocusMode;
  interruptionCount?: number;
  lastInterruptionReason?: string | null;
  interruptedAt?: string | null;
  resumedAt?: string | null;
  assistedByTutor?: boolean;
  startedAt: string;
  completedAt: string | null;
}

export interface SessionReviewItem {
  position: number;
  questionId: string;
  question: PublicQuestion;
  submittedAnswer: string;
  isCorrect: boolean;
  scorePct?: number;
  correctOption: string;
  explanation: string;
  reasoningSteps?: string[];
  rubricBreakdown?: RubricCriterionResult[];
  uncertaintyNote?: string;
  mistakeAnalysis: MistakeAnalysis | null;
  learningTip: string;
  hintsUsed: number;
  confidenceRating?: number;
  submittedAt: string;
}

export interface PracticeCompletionSummary {
  totalCompleted: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPct: number;
  estimatedLevel: SkillLevel;
  weakConcepts: string[];
  demonstratedConcepts: string[];
}

export interface AssessmentAnswerRecord {
  id: string;
  sessionId: string;
  questionId: string;
  questionPosition?: number;
  skillSlug: string;
  conceptSlug: string;
  difficulty: Difficulty;
  submittedAnswer: string;
  isCorrect: boolean;
  hintsUsed: number;
  confidenceRating?: number;
  mistakeCategory?: string;
  scorePct?: number;
  feedbackJson?: Record<string, unknown> | null;
  createdAt: string;
}

export interface MissionAttempt {
  id: string;
  missionId: string;
  skillSlug: string;
  conceptSlug: string;
  code: string;
  passed: boolean;
  isWhatIf: boolean;
  whatIfPrediction?: string;
  whatIfPredictionCorrect?: boolean;
  output: string;
  errorMessage?: string;
  hintsUsed: number;
  mistakeAnalysis?: MistakeAnalysis | null;
  feedbackText?: string;
  feedbackSource?: 'ollama' | 'configured-llm' | 'rule-based-fallback';
  isFallbackFeedback?: boolean;
  createdAt: string;
}

export interface AchievementItem {
  slug: string;
  title: string;
  description: string;
  icon: string;
}

export interface UserAchievement {
  slug: string;
  awardedAt: string;
}

export interface AIFeedbackResponse {
  message: string;
  followUpQuestion?: string;
  suggestedNextConcept?: string;
  source: 'ollama' | 'configured-llm' | 'rule-based-fallback';
  modelLabel: string;
  isFallback: boolean;
}

export interface SharedReportSnapshot {
  generatedAt: string;
  displayName: string;
  skillsAssessed: Array<{
    skillSlug: string;
    skillName: string;
    estimatedLevel: SkillLevel;
    latestScore: number | null;
  }>;
  completedMissions: Array<{
    missionId: string;
    title: string;
    skillSlug: string;
    conceptSlug: string;
    passedAt: string;
    whatIfPassed: boolean;
  }>;
  conceptsDemonstrated: Array<{
    skillSlug: string;
    conceptSlug: string;
    status: ConceptStatus;
  }>;
  progressHistory: Array<{
    date: string;
    skillSlug: string;
    score: number;
    estimatedLevel: SkillLevel;
  }>;
  selectedFeedback: Array<{
    missionTitle: string;
    feedbackText: string;
    source: string;
  }>;
}

export interface SharedReport {
  id: string;
  token: string;
  title: string;
  isRevoked: boolean;
  snapshot: SharedReportSnapshot;
  createdAt: string;
}
