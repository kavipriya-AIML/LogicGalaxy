import { supabase, isSupabaseConfigured } from './supabaseClient';
import { apiRequest } from './apiClient';
import { executeReadOnlySql } from './sqlClient';
import { executePython } from '@shared/pythonEngine';
import {
  estimateSkillLevel,
  selectNextQuestion,
  type AnsweredRecord,
  type Difficulty,
} from '@shared/adaptiveEngine';
import { analyzeMistake } from '@shared/mistakeDetective';
import { buildBilingualGuidedTutorResponse } from '@shared/bilingualTutor';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import { COURSES_CATALOG } from '../data/coursesCatalog';
import { CONCEPTS_DATA } from '../data/conceptsData';
import { QUESTIONS_DATA } from '../data/questionsData';
import { MISSIONS_DATA } from '../data/missionsData';
import { ACHIEVEMENTS_DATA } from '../data/achievementsData';
import type {
  AIFeedbackResponse,
  AssessmentAnswerRecord,
  AssessmentFocusEvent,
  AssessmentSession,
  ContentReviewRequest,
  CourseItem,
  FocusEventType,
  FocusMode,
  MissionAttempt,
  PracticeCompletionSummary,
  Profile,
  PublicMission,
  PublicQuestion,
  SessionReviewItem,
  SharedReport,
  SharedReportSnapshot,
  SkillItem,
  TutorChatMessage,
  TutorPreferences,
  TutorProgressRecord,
  TutorResolvedLanguage,
  TutorSpeechSpeed,
  TutorVoiceStyle,
  StudyActivityType,
  StudySessionRecord,
  TutorRequestPayload,
  TutorResponsePayload,
  UserAchievement,
  UserCourse,
  UserSkill,
} from '../types';
import type { RubricCriterionResult } from '@shared/scenarioGrader';

export interface StudentDashboardState {
  profile: Profile;
  userSkills: UserSkill[];
  archivedSkills: UserSkill[];
  userCourses: UserCourse[];
  assessmentSessions: AssessmentSession[];
  assessmentAnswers: AssessmentAnswerRecord[];
  missionAttempts: MissionAttempt[];
  codeDrafts: Record<string, { code: string; hintsUsed: number; updatedAt: string }>;
  achievements: UserAchievement[];
  studySessions: StudySessionRecord[];
  focusEvents: AssessmentFocusEvent[];
}

export type AssessmentMode = 'initial' | 'adaptive' | 'practice' | 'mistakes';

export interface DiagnosticSummary {
  correct: number;
  incorrect: number;
  accuracyPct: number;
  demonstratedConcepts: string[];
  weakConcepts: string[];
  preliminaryLevel: string;
  recommendedPracticeDifficulty: Difficulty;
}

export interface StartAssessmentResult {
  session: AssessmentSession;
  nextQuestion: PublicQuestion | null;
  selectionReason: string;
  answeredCount?: number;
  practiceAnsweredCount?: number;
  practiceBankTotal?: number;
  mistakeCount?: number;
  recommendedDifficulty?: Difficulty;
  resumed?: boolean;
  reviewItems?: SessionReviewItem[];
  currentPosition?: number;
  estimate?: ReturnType<typeof estimateSkillLevel>;
  sessionSummary?: PracticeCompletionSummary;
}

export interface SubmitAssessmentAnswerResult {
  alreadySubmitted?: boolean;
  isCorrect: boolean;
  scorePct?: number;
  correctOption: string;
  explanation: string;
  reasoningSteps?: string[];
  rubricBreakdown?: RubricCriterionResult[];
  uncertaintyNote?: string;
  mistakeAnalysis: ReturnType<typeof analyzeMistake>;
  learningTip?: string;
  questionPosition?: number;
  submittedAt?: string;
  reviewItem?: SessionReviewItem;
  estimate: ReturnType<typeof estimateSkillLevel>;
  diagnosticSummary?: DiagnosticSummary;
  sessionSummary?: PracticeCompletionSummary;
  answeredCount: number;
  practiceAnsweredCount?: number;
  practiceBankTotal?: number;
  isCompleted: boolean;
  nextQuestion: PublicQuestion | null;
  selectionReason: string;
}

export interface SessionReviewResult {
  session: AssessmentSession;
  reviewItems: SessionReviewItem[];
  currentQuestion: PublicQuestion | null;
  estimate: ReturnType<typeof estimateSkillLevel>;
  sessionSummary: PracticeCompletionSummary;
  practiceBankTotal: number;
}

export interface RunMissionResult {
  skillSlug: 'python' | 'sql';
  supported: boolean;
  unsupportedReason?: string;
  success: boolean;
  error?: string;
  errorLine?: number;
  output?: string;
  steps?: ReturnType<typeof executePython>['steps'];
  columns?: string[];
  rows?: unknown[][];
  truncated?: boolean;
}

export interface SubmitMissionResult {
  attemptId?: string;
  passed: boolean;
  output: string;
  errorMessage?: string;
  errorLine?: number;
  expectedSummary?: string;
  predictionCorrect?: boolean;
  mistakeAnalysis: ReturnType<typeof analyzeMistake>;
  feedback: AIFeedbackResponse;
  awardedBadges: string[];
}

const SANDBOX_STORAGE_KEY = 'logicgalaxy_local_sandbox_v1';

interface LocalSandboxStore {
  profile: Profile;
  userSkills: UserSkill[];
  userCourses: UserCourse[];
  assessmentSessions: AssessmentSession[];
  assessmentAnswers: AssessmentAnswerRecord[];
  missionAttempts: MissionAttempt[];
  codeDrafts: Record<string, { code: string; hintsUsed: number; updatedAt: string }>;
  achievements: UserAchievement[];
  reports: SharedReport[];
  studySessions?: StudySessionRecord[];
  focusEvents?: AssessmentFocusEvent[];
}

function defaultSandboxStore(): LocalSandboxStore {
  return {
    profile: {
      id: 'local-sandbox-user',
      email: null,
      displayName: 'Explorer',
      onboardingCompleted: false,
      isAdmin: false,
      reducedMotion: false,
      lowGraphics: false,
      soundEnabled: false,
      createdAt: new Date().toISOString(),
    },
    userSkills: [],
    userCourses: [],
    assessmentSessions: [],
    assessmentAnswers: [],
    missionAttempts: [],
    codeDrafts: {},
    achievements: [],
    reports: [],
  };
}

function readSandboxStore(): LocalSandboxStore {
  try {
    const raw = localStorage.getItem(SANDBOX_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as LocalSandboxStore;
  } catch {
    // ignore
  }
  const fresh = defaultSandboxStore();
  writeSandboxStore(fresh);
  return fresh;
}

function writeSandboxStore(store: LocalSandboxStore): void {
  localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(store));
}

function buildRuleBasedFeedbackClient(params: {
  skillSlug: 'python' | 'sql';
  conceptSlug?: string;
  missionTitle?: string;
  code?: string;
  errorMessage?: string;
  actualOutput?: string;
  isCorrect?: boolean;
  studentQuestion?: string;
  hintsUsed?: number;
}): AIFeedbackResponse {
  if (params.isCorrect) {
    return {
      message: `Great work${params.missionTitle ? ` on "${params.missionTitle}"` : ''}! ${
        params.hintsUsed && params.hintsUsed > 0
          ? `Solved using ${params.hintsUsed} hint(s) — try the What If Lab variation to deepen mastery.`
          : 'Solved cleanly without hints!'
      }`,
      followUpQuestion: 'Can your solution also handle empty inputs or NULL values?',
      source: 'rule-based-fallback',
      modelLabel: 'Rule-Based Mentor (Local Sandbox)',
      isFallback: true,
    };
  }
  const mistake = analyzeMistake({
    language: params.skillSlug,
    code: params.code,
    actual: params.actualOutput,
    errorMessage: params.errorMessage,
    concept: params.conceptSlug,
    isCorrect: false,
  });
  return {
    message:
      params.studentQuestion
        ? `In Local Sandbox Mode, only deterministic guidance is available: focus on "${params.conceptSlug ?? params.skillSlug}" rules and test small inputs in the 3D Code Time Machine.`
        : mistake?.explanation ?? 'Your submission did not pass all checks yet. Review the objective and edge cases.',
    followUpQuestion: mistake?.followUpQuestion ?? 'Which line or clause behaves differently from what you expected?',
    source: 'rule-based-fallback',
    modelLabel: 'Rule-Based Mentor (Local Sandbox)',
    isFallback: true,
  };
}

export async function getCatalogs(): Promise<{
  skills: SkillItem[];
  courses: CourseItem[];
  concepts: typeof CONCEPTS_DATA;
  missions: PublicMission[];
  achievements: typeof ACHIEVEMENTS_DATA;
}> {
  if (isSupabaseConfigured && supabase) {
    const [skillsRes, coursesRes, missionsRes] = await Promise.all([
      supabase.from('skills').select('*').order('name'),
      supabase.from('courses').select('*').order('title'),
      supabase.from('missions').select('*').order('id'),
    ]);
    const skills: SkillItem[] =
      skillsRes.data && skillsRes.data.length > 0
        ? skillsRes.data.map((r) => ({
            id: r.id,
            slug: r.slug,
            name: r.name,
            category: r.category,
            description: r.description,
            planetName: r.planet_name ?? undefined,
            planetTheme: r.planet_theme ?? undefined,
            isFeatured: Boolean(r.is_featured),
            isSupported: Boolean(r.is_supported),
            accentColor: r.accent_color,
          }))
        : SKILLS_CATALOG;
    const courses: CourseItem[] =
      coursesRes.data && coursesRes.data.length > 0 ? coursesRes.data : COURSES_CATALOG;
    const missions: PublicMission[] =
      missionsRes.data && missionsRes.data.length > 0
        ? missionsRes.data.map((m) => ({
            id: m.id,
            slug: m.slug,
            skillSlug: m.skill_slug,
            conceptSlug: m.concept_slug,
            title: m.title,
            planetArea: m.planet_area,
            difficulty: m.difficulty,
            story: m.story,
            objective: m.objective,
            starterCode: m.starter_code,
            schemaSql: m.schema_sql ?? undefined,
            examples: m.examples ?? [],
            hints: m.hints ?? ['', '', ''],
            whatIf: m.what_if ?? undefined,
            comingSoon: Boolean(m.coming_soon),
          }))
        : MISSIONS_DATA;
    return { skills, courses, concepts: CONCEPTS_DATA, missions, achievements: ACHIEVEMENTS_DATA };
  }
  return {
    skills: SKILLS_CATALOG,
    courses: COURSES_CATALOG,
    concepts: CONCEPTS_DATA,
    missions: MISSIONS_DATA,
    achievements: ACHIEVEMENTS_DATA,
  };
}

export async function getStudentDashboardState(
  userId: string,
  isSandbox: boolean
): Promise<StudentDashboardState> {
  if (isSandbox || !supabase) {
    const store = readSandboxStore();
    return {
      profile: store.profile,
      userSkills: store.userSkills.filter((s) => !s.isArchived),
      archivedSkills: store.userSkills.filter((s) => Boolean(s.isArchived)),
      userCourses: store.userCourses,
      assessmentSessions: store.assessmentSessions,
      assessmentAnswers: store.assessmentAnswers,
      missionAttempts: store.missionAttempts,
      codeDrafts: store.codeDrafts,
      achievements: store.achievements,
      studySessions: store.studySessions ?? [],
      focusEvents: store.focusEvents ?? [],
    };
  }

  const [
    profileRes,
    skillsRes,
    coursesRes,
    sessionsRes,
    answersRes,
    attemptsRes,
    draftsRes,
    achRes,
    feedbackRes,
    studyRes,
    focusRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('user_skills').select('*').eq('user_id', userId).order('created_at'),
    supabase.from('user_courses').select('*').eq('user_id', userId).order('created_at'),
    supabase.from('assessment_sessions').select('*').eq('user_id', userId).order('started_at', { ascending: true }),
    supabase.from('assessment_answers').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    supabase.from('mission_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    supabase.from('code_drafts').select('*').eq('user_id', userId),
    supabase.from('user_achievements').select('*').eq('user_id', userId),
    supabase.from('feedback').select('*').eq('user_id', userId),
    supabase.from('study_sessions').select('*').eq('user_id', userId).order('started_at', { ascending: true }),
    supabase.from('assessment_focus_events').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
  ]);

  const failedQuery = [
    profileRes, skillsRes, coursesRes, sessionsRes, answersRes,
    attemptsRes, draftsRes, achRes, feedbackRes,
  ].find((result) => result.error);
  if (failedQuery?.error) throw new Error(failedQuery.error.message);

  const p = profileRes.data;
  const profile: Profile = p
    ? {
        id: p.id,
        email: p.email,
        displayName: p.display_name,
        onboardingCompleted: Boolean(p.onboarding_completed),
        isAdmin: Boolean(p.is_admin),
        reducedMotion: Boolean(p.reduced_motion),
        lowGraphics: Boolean(p.low_graphics),
        soundEnabled: Boolean(p.sound_enabled),
        createdAt: p.created_at,
      }
    : {
        id: userId,
        email: null,
        displayName: 'Space Explorer',
        onboardingCompleted: false,
        isAdmin: false,
        reducedMotion: false,
        lowGraphics: false,
        soundEnabled: false,
        createdAt: new Date().toISOString(),
      };

  const feedbackByAttempt = new Map<string, { text: string; source: string; isFallback: boolean }>();
  for (const f of feedbackRes.data ?? []) {
    if (f.attempt_id) {
      feedbackByAttempt.set(f.attempt_id, {
        text: f.feedback_text,
        source: f.source,
        isFallback: Boolean(f.is_fallback),
      });
    }
  }

  const codeDrafts: Record<string, { code: string; hintsUsed: number; updatedAt: string }> = {};
  for (const d of draftsRes.data ?? []) {
    codeDrafts[d.mission_id] = {
      code: d.code,
      hintsUsed: d.hints_used ?? 0,
      updatedAt: d.updated_at,
    };
  }

  const allMappedSkills: UserSkill[] = (skillsRes.data ?? []).map((s) => ({
    id: s.id,
    skillSlug: s.skill_slug,
    skillName: s.skill_name,
    isCustom: Boolean(s.is_custom),
    estimatedLevel: s.estimated_level,
    confidenceRating: s.confidence_rating ?? undefined,
    lastAssessedAt: s.last_assessed_at ?? undefined,
    isArchived: Boolean(s.is_archived),
    archivedAt: s.archived_at ?? null,
  }));

  return {
    profile,
    userSkills: allMappedSkills.filter((s) => !s.isArchived),
    archivedSkills: allMappedSkills.filter((s) => Boolean(s.isArchived)),
    userCourses: (coursesRes.data ?? []).map((c) => ({
      id: c.id,
      courseSlug: c.course_slug ?? undefined,
      title: c.title,
      provider: c.provider ?? undefined,
      isCustom: Boolean(c.is_custom),
      isSelfReported: true,
      completedDate: c.completed_date ?? undefined,
    })),
    assessmentSessions: (sessionsRes.data ?? []).map((s) => ({
      id: s.id,
      skillSlug: s.skill_slug,
      mode: s.mode,
      status: s.status,
      score: s.score,
      estimatedLevel: s.estimated_level,
      explanation: s.explanation,
      questionOrder: Array.isArray(s.question_order) ? (s.question_order as string[]) : undefined,
      currentQuestionId: s.current_question_id ?? null,
      focusMode: (s.focus_mode as FocusMode | undefined) ?? 'standard',
      interruptionCount: Number(s.interruption_count ?? 0),
      lastInterruptionReason: s.last_interruption_reason ?? null,
      interruptedAt: s.interrupted_at ?? null,
      resumedAt: s.resumed_at ?? null,
      assistedByTutor: Boolean(s.assisted_by_tutor),
      startedAt: s.started_at,
      completedAt: s.completed_at,
    })),
    assessmentAnswers: (answersRes.data ?? []).map((a) => ({
      id: a.id,
      sessionId: a.session_id,
      questionId: a.question_id,
      skillSlug: a.skill_slug,
      conceptSlug: a.concept_slug,
      difficulty: a.difficulty,
      submittedAnswer: a.submitted_answer,
      isCorrect: Boolean(a.is_correct),
      hintsUsed: a.hints_used ?? 0,
      confidenceRating: a.confidence_rating ?? undefined,
      mistakeCategory: a.mistake_category ?? undefined,
      createdAt: a.created_at,
    })),
    missionAttempts: (attemptsRes.data ?? []).map((m) => {
      const fb = feedbackByAttempt.get(m.id);
      return {
        id: m.id,
        missionId: m.mission_id,
        skillSlug: m.skill_slug,
        conceptSlug: m.concept_slug,
        code: m.code,
        passed: Boolean(m.passed),
        isWhatIf: Boolean(m.is_what_if),
        whatIfPrediction: m.what_if_prediction ?? undefined,
        whatIfPredictionCorrect: m.what_if_prediction_correct ?? undefined,
        output: m.output,
        errorMessage: m.error_message ?? undefined,
        hintsUsed: m.hints_used ?? 0,
        mistakeAnalysis: m.mistake_analysis ?? null,
        feedbackText: fb?.text,
        feedbackSource: fb?.source as MissionAttempt['feedbackSource'],
        isFallbackFeedback: fb?.isFallback,
        createdAt: m.created_at,
      };
    }),
    codeDrafts,
    achievements: (achRes.data ?? []).map((a) => ({
      slug: a.achievement_slug,
      awardedAt: a.awarded_at,
    })),
    studySessions: (studyRes.error ? [] : studyRes.data ?? []).map((st) => ({
      id: st.id,
      skillSlug: st.skill_slug,
      activityType: st.activity_type,
      startedAt: st.started_at,
      endedAt: st.ended_at ?? null,
      activeSeconds: Number(st.active_seconds ?? 0),
    })),
    focusEvents: (focusRes.error ? [] : focusRes.data ?? []).map((ev) => ({
      id: ev.id,
      sessionId: ev.session_id,
      skillSlug: ev.skill_slug,
      eventType: ev.event_type as FocusEventType,
      reasonLabel: ev.reason_label,
      completedQuestions: Number(ev.completed_questions ?? 0),
      createdAt: ev.created_at,
    })),
  };
}

export async function saveStudySessionProgress(params: {
  id: string;
  userId: string;
  isSandbox: boolean;
  skillSlug: string;
  activityType: StudyActivityType;
  startedAt: string;
  endedAt: string;
  activeSeconds: number;
}): Promise<void> {
  const safeSeconds = Math.max(0, Math.min(14400, Math.round(params.activeSeconds)));
  if (safeSeconds <= 0) return;

  if (params.isSandbox || !supabase || !isSupabaseConfigured) {
    const store = readSandboxStore();
    const list = store.studySessions ?? [];
    const idx = list.findIndex((s) => s.id === params.id);
    const entry: StudySessionRecord = {
      id: params.id,
      skillSlug: params.skillSlug,
      activityType: params.activityType,
      startedAt: params.startedAt,
      endedAt: params.endedAt,
      activeSeconds: safeSeconds,
    };
    if (idx >= 0) list[idx] = entry;
    else list.push(entry);
    store.studySessions = list;
    writeSandboxStore(store);
    return;
  }

  await supabase.from('study_sessions').upsert(
    {
      id: params.id,
      user_id: params.userId,
      skill_slug: params.skillSlug,
      activity_type: params.activityType,
      started_at: params.startedAt,
      ended_at: params.endedAt,
      active_seconds: safeSeconds,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
}

export async function saveOnboardingSelections(params: {
  userId: string;
  isSandbox: boolean;
  displayName: string;
  skills: Array<{ slug: string; name: string; isCustom: boolean }>;
  courses: Array<{ slug?: string; title: string; provider?: string; isCustom: boolean }>;
}): Promise<void> {
  const { userId, isSandbox, displayName, skills, courses } = params;
  if (isSandbox || !supabase) {
    const store = readSandboxStore();
    store.profile.displayName = displayName.trim() || 'Explorer';
    store.profile.onboardingCompleted = true;
    store.userSkills = skills.map((s) => ({
      id: `us-${s.slug}`,
      skillSlug: s.slug,
      skillName: s.name,
      isCustom: s.isCustom,
      estimatedLevel: 'More Evidence Needed',
    }));
    store.userCourses = courses.map((c, idx) => ({
      id: `uc-${idx}-${Date.now()}`,
      courseSlug: c.slug,
      title: c.title,
      provider: c.provider,
      isCustom: c.isCustom,
      isSelfReported: true,
    }));
    writeSandboxStore(store);
    return;
  }

  await supabase
    .from('profiles')
    .update({ display_name: displayName.trim() || 'Space Explorer', onboarding_completed: true })
    .eq('id', userId);

  await supabase.from('user_skills').delete().eq('user_id', userId);
  if (skills.length > 0) {
    const { error } = await supabase.from('user_skills').insert(
      skills.map((s) => ({
        user_id: userId,
        skill_slug: s.slug,
        skill_name: s.name,
        is_custom: s.isCustom,
        estimated_level: 'More Evidence Needed',
      }))
    );
    if (error) throw new Error(error.message);
  }

  await supabase.from('user_courses').delete().eq('user_id', userId);
  if (courses.length > 0) {
    const { error } = await supabase.from('user_courses').insert(
      courses.map((c) => ({
        user_id: userId,
        course_slug: c.slug ?? null,
        title: c.title,
        provider: c.provider ?? null,
        is_custom: c.isCustom,
        is_self_reported: true,
      }))
    );
    if (error) throw new Error(error.message);
  }
}

export async function updateSkillConfidence(params: {
  userId: string;
  isSandbox: boolean;
  skillSlug: string;
  skillName: string;
  rating: number;
}): Promise<void> {
  if (params.isSandbox || !supabase) {
    const store = readSandboxStore();
    const existing = store.userSkills.find((s) => s.skillSlug === params.skillSlug);
    if (existing) {
      existing.confidenceRating = params.rating;
    } else {
      store.userSkills.push({
        id: `us-${params.skillSlug}`,
        skillSlug: params.skillSlug,
        skillName: params.skillName,
        isCustom: false,
        estimatedLevel: 'More Evidence Needed',
        confidenceRating: params.rating,
      });
    }
    writeSandboxStore(store);
    return;
  }

  const { error } = await supabase.from('user_skills').upsert(
    {
      user_id: params.userId,
      skill_slug: params.skillSlug,
      skill_name: params.skillName,
      confidence_rating: params.rating,
    },
    { onConflict: 'user_id,skill_slug' }
  );
  if (error) throw new Error(error.message);
}

export async function saveCodeDraft(params: {
  userId: string;
  isSandbox: boolean;
  missionId: string;
  code: string;
  hintsUsed: number;
}): Promise<void> {
  if (params.isSandbox || !supabase) {
    const store = readSandboxStore();
    store.codeDrafts[params.missionId] = {
      code: params.code,
      hintsUsed: params.hintsUsed,
      updatedAt: new Date().toISOString(),
    };
    writeSandboxStore(store);
    return;
  }

  const { error } = await supabase.from('code_drafts').upsert(
    {
      user_id: params.userId,
      mission_id: params.missionId,
      code: params.code,
      hints_used: params.hintsUsed,
    },
    { onConflict: 'user_id,mission_id' }
  );
  if (error) throw new Error(error.message);
}

const ASSESSMENTS_FUNCTION_URL = (import.meta.env.VITE_ASSESSMENTS_FUNCTION_URL as string | undefined)?.replace(/\/+$/, '') || '';
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

async function assessmentApiRequest<T>(
  subPath: '/start' | '/answer' | '/review' | '/interrupt' | '/observation',
  body: unknown,
  callerSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(new Error('Assessment request timed out after 15 seconds. Please retry.')), 15000);
  const onCallerAbort = () => controller.abort(callerSignal?.reason);
  if (callerSignal) {
    if (callerSignal.aborted) {
      window.clearTimeout(timeoutId);
      throw callerSignal.reason ?? new DOMException('Aborted', 'AbortError');
    }
    callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  }

  try {
    if (ASSESSMENTS_FUNCTION_URL) {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (SUPABASE_ANON_KEY) headers.apikey = SUPABASE_ANON_KEY;
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) {
          throw new Error('Authentication session required. Please sign in again.');
        }
        headers.Authorization = `Bearer ${token}`;
      }
      const resp = await fetch(`${ASSESSMENTS_FUNCTION_URL}${subPath}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const data = (await resp.json().catch(() => ({}))) as { error?: string; code?: string };
      if (!resp.ok) {
        const err = new Error(data.error || `Assessment request failed (${resp.status})`) as Error & {
          status?: number;
          code?: string;
        };
        err.status = resp.status;
        err.code = data.code;
        throw err;
      }
      return data as T;
    }

    const tokenData = supabase ? (await supabase.auth.getSession()).data.session?.access_token : null;
    if (!tokenData) throw new Error('Authentication session required. Please sign in again.');
    const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api';
    const resp = await fetch(`${apiBase}/assessments${subPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenData}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await resp.json().catch(() => ({}))) as { error?: string; code?: string };
    if (!resp.ok) {
      const err = new Error(data.error || `Assessment request failed (${resp.status})`) as Error & {
        status?: number;
        code?: string;
      };
      err.status = resp.status;
      err.code = data.code;
      throw err;
    }
    return data as T;
  } finally {
    window.clearTimeout(timeoutId);
    if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort);
  }
}

export async function fetchSessionReview(params: {
  isSandbox: boolean;
  sessionId: string;
  signal?: AbortSignal;
}): Promise<SessionReviewResult> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return assessmentApiRequest<SessionReviewResult>(
      '/review',
      { sessionId: params.sessionId },
      params.signal
    );
  }
  const store = readSandboxStore();
  const session = store.assessmentSessions.find((s) => s.id === params.sessionId);
  if (!session) throw new Error('Assessment session not found.');
  const answers = store.assessmentAnswers.filter((a) => a.sessionId === params.sessionId);
  const pool = QUESTIONS_DATA.filter((q) => q.skillSlug === session.skillSlug);
  const qById = new Map(pool.map((q) => [q.id, q]));
  const reviewItems: SessionReviewItem[] = answers
    .map((a, idx): SessionReviewItem | null => {
      const q = qById.get(a.questionId);
      if (!q) return null;
      const stored = (a.feedbackJson ?? {}) as Record<string, unknown>;
      return {
        position: a.questionPosition ?? idx + 1,
        questionId: a.questionId,
        question: q,
        submittedAnswer: a.submittedAnswer,
        isCorrect: a.isCorrect,
        scorePct: a.scorePct ?? (a.isCorrect ? 100 : 0),
        correctOption: String(stored.correctOption ?? ''),
        explanation: String(stored.explanation ?? 'Saved in local sandbox.'),
        reasoningSteps: Array.isArray(stored.reasoningSteps) ? (stored.reasoningSteps as string[]) : undefined,
        rubricBreakdown: Array.isArray(stored.rubricBreakdown)
          ? (stored.rubricBreakdown as RubricCriterionResult[])
          : undefined,
        uncertaintyNote: typeof stored.uncertaintyNote === 'string' ? stored.uncertaintyNote : undefined,
        mistakeAnalysis: (stored.mistakeAnalysis as ReturnType<typeof analyzeMistake>) ?? null,
        learningTip: String(stored.learningTip ?? q.hints[0] ?? 'Review the scenario clues carefully.'),
        hintsUsed: a.hintsUsed,
        confidenceRating: a.confidenceRating,
        submittedAt: a.createdAt,
      };
    })
    .filter((x): x is SessionReviewItem => x !== null);

  const rec: AnsweredRecord[] = answers.map((a) => ({
    questionId: a.questionId,
    conceptSlug: a.conceptSlug,
    difficulty: a.difficulty,
    isCorrect: a.isCorrect,
    hintsUsed: a.hintsUsed,
    confidenceRating: a.confidenceRating,
  }));
  const estimate = estimateSkillLevel(rec);
  const correctCount = rec.filter((r) => r.isCorrect).length;
  return {
    session,
    reviewItems,
    currentQuestion:
      session.currentQuestionId && !answers.some((a) => a.questionId === session.currentQuestionId)
        ? qById.get(session.currentQuestionId) ?? null
        : null,
    estimate,
    sessionSummary: {
      totalCompleted: rec.length,
      correctCount,
      incorrectCount: rec.length - correctCount,
      accuracyPct: rec.length > 0 ? Math.round((correctCount / rec.length) * 100) : 0,
      estimatedLevel: estimate.level,
      demonstratedConcepts: Object.values(estimate.conceptBreakdown)
        .filter((c) => c.status === 'Demonstrated')
        .map((c) => c.conceptSlug),
      weakConcepts: Object.values(estimate.conceptBreakdown)
        .filter((c) => c.status !== 'Demonstrated')
        .map((c) => c.conceptSlug),
    },
    practiceBankTotal: pool.filter((q) => !q.isInitial).length,
  };
}

export async function startAssessmentSession(params: {
  isSandbox: boolean;
  skillSlug: string;
  mode: AssessmentMode;
  forceNew?: boolean;
  focusMode?: FocusMode;
  signal?: AbortSignal;
}): Promise<StartAssessmentResult> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return assessmentApiRequest<StartAssessmentResult>(
      '/start',
      {
        skillSlug: params.skillSlug,
        mode: params.mode,
        forceNew: Boolean(params.forceNew),
        focusMode: params.focusMode ?? 'standard',
      },
      params.signal
    );
  }

  const store = readSandboxStore();
  const allPool = QUESTIONS_DATA.filter((q) => q.skillSlug === params.skillSlug);
  const pool =
    params.mode === 'initial'
      ? allPool.filter((q) => q.isInitial)
      : params.mode === 'practice' || params.mode === 'adaptive'
      ? allPool.filter((q) => !q.isInitial)
      : allPool;
  const next = selectNextQuestion({ pool, answered: [] });
  const session: AssessmentSession = {
    id: crypto.randomUUID(),
    skillSlug: params.skillSlug,
    mode: params.mode,
    status: 'in_progress',
    score: null,
    estimatedLevel: 'More Evidence Needed',
    explanation: null,
    questionOrder: next.question ? [next.question.id] : [],
    currentQuestionId: next.question?.id ?? null,
    startedAt: new Date().toISOString(),
    completedAt: null,
  };
  store.assessmentSessions.push(session);
  writeSandboxStore(store);

  return {
    session,
    nextQuestion: next.question,
    selectionReason: next.reason,
    answeredCount: 0,
    practiceBankTotal: allPool.filter((q) => !q.isInitial).length,
    resumed: false,
    reviewItems: [],
    currentPosition: 1,
  };
}

export async function submitAssessmentAnswer(params: {
  isSandbox: boolean;
  sessionId: string;
  questionId: string;
  submittedAnswer: string;
  hintsUsed: number;
  confidenceRating?: number;
  assistedByTutor?: boolean;
  signal?: AbortSignal;
}): Promise<SubmitAssessmentAnswerResult> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return assessmentApiRequest<SubmitAssessmentAnswerResult>(
      '/answer',
      {
        sessionId: params.sessionId,
        questionId: params.questionId,
        submittedAnswer: params.submittedAnswer,
        hintsUsed: params.hintsUsed,
        confidenceRating: params.confidenceRating,
        assistedByTutor: Boolean(params.assistedByTutor),
      },
      params.signal
    );
  }

  const store = readSandboxStore();
  const session = store.assessmentSessions.find((s) => s.id === params.sessionId);
  const question = QUESTIONS_DATA.find((q) => q.id === params.questionId);
  if (!session || !question) {
    throw new Error('Assessment session or question not found.');
  }

  // Sandbox immutability: prevent duplicate scoring for (sessionId, questionId)
  const existingLocal = store.assessmentAnswers.find(
    (a) => a.sessionId === session.id && a.questionId === question.id
  );
  if (existingLocal) {
    const existingList = store.assessmentAnswers
      .filter((a) => a.sessionId === session.id)
      .map((a) => ({
        questionId: a.questionId,
        conceptSlug: a.conceptSlug,
        difficulty: a.difficulty,
        isCorrect: a.isCorrect,
        hintsUsed: a.hintsUsed,
        confidenceRating: a.confidenceRating,
      }));
    const est = estimateSkillLevel(existingList);
    const fb = (existingLocal.feedbackJson ?? {}) as Record<string, unknown>;
    const curQ =
      session.currentQuestionId && session.currentQuestionId !== question.id
        ? QUESTIONS_DATA.find((q) => q.id === session.currentQuestionId) ?? null
        : null;
    const revItem: SessionReviewItem = {
      position: existingLocal.questionPosition ?? existingList.length,
      questionId: question.id,
      question,
      submittedAnswer: existingLocal.submittedAnswer,
      isCorrect: existingLocal.isCorrect,
      scorePct: existingLocal.scorePct ?? (existingLocal.isCorrect ? 100 : 0),
      correctOption: String(fb.correctOption ?? ''),
      explanation: String(fb.explanation ?? 'Answer already submitted.'),
      reasoningSteps: Array.isArray(fb.reasoningSteps) ? (fb.reasoningSteps as string[]) : undefined,
      rubricBreakdown: Array.isArray(fb.rubricBreakdown)
        ? (fb.rubricBreakdown as RubricCriterionResult[])
        : undefined,
      uncertaintyNote: typeof fb.uncertaintyNote === 'string' ? fb.uncertaintyNote : undefined,
      mistakeAnalysis: (fb.mistakeAnalysis as ReturnType<typeof analyzeMistake>) ?? null,
      learningTip: String(fb.learningTip ?? question.hints[0] ?? 'Check every clue carefully.'),
      hintsUsed: existingLocal.hintsUsed,
      confidenceRating: existingLocal.confidenceRating,
      submittedAt: existingLocal.createdAt,
    };
    return {
      alreadySubmitted: true,
      isCorrect: revItem.isCorrect,
      scorePct: revItem.scorePct,
      correctOption: revItem.correctOption,
      explanation: revItem.explanation,
      reasoningSteps: revItem.reasoningSteps,
      rubricBreakdown: revItem.rubricBreakdown,
      uncertaintyNote: revItem.uncertaintyNote,
      mistakeAnalysis: revItem.mistakeAnalysis,
      learningTip: revItem.learningTip,
      questionPosition: revItem.position,
      submittedAt: revItem.submittedAt,
      reviewItem: revItem,
      estimate: est,
      answeredCount: existingList.length,
      isCompleted: session.status === 'completed',
      nextQuestion: curQ,
      selectionReason: 'Answer already submitted for this question. Showing saved result.',
    };
  }

  let graded: {
    isCorrect: boolean;
    scorePct?: number;
    correctOption: string;
    explanation: string;
    rubricBreakdown?: RubricCriterionResult[];
    uncertaintyNote?: string;
    mistakeAnalysis: ReturnType<typeof analyzeMistake>;
  };
  try {
    graded = await apiRequest('/sandbox/assessments/grade', {
      method: 'POST',
      requireAuth: false,
      body: {
        questionId: params.questionId,
        submittedAnswer: params.submittedAnswer,
        conceptSlug: question.conceptSlug,
        skillSlug: session.skillSlug,
      },
    });
  } catch (err) {
    throw new Error(
      `Secure grading server unavailable (${err instanceof Error ? err.message : 'network error'}). Start the backend API (npm.cmd run backend:dev) — answer keys are never bundled in the browser.`
    );
  }
  const mistakeAnalysis = graded.mistakeAnalysis;

  const submittedAt = new Date().toISOString();
  const priorSessionCount = store.assessmentAnswers.filter((a) => a.sessionId === session.id).length;
  const questionPosition = priorSessionCount + 1;
  const learningTip =
    mistakeAnalysis?.followUpQuestion ??
    question.hints[0] ??
    `Review the stated constraints for ${question.conceptSlug.replace(/-/g, ' ')}.`;
  const feedbackJson = {
    correctOption: graded.correctOption,
    explanation: graded.explanation,
    rubricBreakdown: graded.rubricBreakdown,
    uncertaintyNote: graded.uncertaintyNote,
    mistakeAnalysis,
    learningTip,
  };

  store.assessmentAnswers.push({
    id: crypto.randomUUID(),
    sessionId: session.id,
    questionId: question.id,
    questionPosition,
    skillSlug: session.skillSlug,
    conceptSlug: question.conceptSlug,
    difficulty: question.difficulty,
    submittedAnswer: params.submittedAnswer,
    isCorrect: graded.isCorrect,
    scorePct: graded.scorePct,
    hintsUsed: params.hintsUsed,
    confidenceRating: params.confidenceRating,
    mistakeCategory: mistakeAnalysis?.category,
    feedbackJson,
    createdAt: submittedAt,
  });

  const sessionAnswers: AnsweredRecord[] = store.assessmentAnswers
    .filter((a) => a.sessionId === session.id)
    .map((a) => ({
      questionId: a.questionId,
      conceptSlug: a.conceptSlug,
      difficulty: a.difficulty,
      isCorrect: a.isCorrect,
      hintsUsed: a.hintsUsed,
      confidenceRating: a.confidenceRating,
    }));

  const estimate = estimateSkillLevel(sessionAnswers);
  const allPool = QUESTIONS_DATA.filter((q) => q.skillSlug === session.skillSlug);
  const pool =
    session.mode === 'initial'
      ? allPool.filter((q) => q.isInitial)
      : session.mode === 'practice' || session.mode === 'adaptive'
      ? allPool.filter((q) => !q.isInitial)
      : allPool;
  const targetCount = session.mode === 'initial' ? 5 : pool.length;
  const reachedTarget = sessionAnswers.length >= targetCount;
  const next = reachedTarget
    ? { question: null, reason: 'Assessment target completed.', chosenDifficulty: 'medium' as Difficulty }
    : selectNextQuestion({ pool, answered: sessionAnswers });

  const isCompleted = reachedTarget || next.question === null;
  session.status = isCompleted ? 'completed' : 'in_progress';
  session.score = estimate.score;
  session.estimatedLevel = estimate.level;
  session.explanation = estimate.explanation;
  session.currentQuestionId = next.question?.id ?? null;
  const qOrder = [...(session.questionOrder ?? [])];
  if (!qOrder.includes(question.id)) qOrder.push(question.id);
  if (next.question && !qOrder.includes(next.question.id)) qOrder.push(next.question.id);
  session.questionOrder = qOrder;
  session.completedAt = isCompleted ? new Date().toISOString() : null;

  if (isCompleted) {
    const existingSkill = store.userSkills.find((s) => s.skillSlug === session.skillSlug);
    if (existingSkill) {
      existingSkill.estimatedLevel = estimate.level;
      existingSkill.lastAssessedAt = new Date().toISOString();
      if (params.confidenceRating) existingSkill.confidenceRating = params.confidenceRating;
    } else {
      const skillMeta = SKILLS_CATALOG.find((s) => s.slug === session.skillSlug);
      store.userSkills.push({
        id: `us-${session.skillSlug}`,
        skillSlug: session.skillSlug,
        skillName: skillMeta?.name ?? session.skillSlug,
        isCustom: false,
        estimatedLevel: estimate.level,
        confidenceRating: params.confidenceRating,
        lastAssessedAt: new Date().toISOString(),
      });
    }
    if (session.mode === 'initial' && sessionAnswers.length >= 5) {
      if (!store.achievements.some((a) => a.slug === 'initial-explorer')) {
        store.achievements.push({ slug: 'initial-explorer', awardedAt: new Date().toISOString() });
      }
    }
  }

  writeSandboxStore(store);

  const correctCount = sessionAnswers.filter((a) => a.isCorrect).length;
  const reviewItem: SessionReviewItem = {
    position: questionPosition,
    questionId: question.id,
    question,
    submittedAnswer: params.submittedAnswer,
    isCorrect: graded.isCorrect,
    scorePct: graded.scorePct,
    correctOption: graded.correctOption,
    explanation: graded.explanation,
    rubricBreakdown: graded.rubricBreakdown,
    uncertaintyNote: graded.uncertaintyNote,
    mistakeAnalysis,
    learningTip,
    hintsUsed: params.hintsUsed,
    confidenceRating: params.confidenceRating,
    submittedAt,
  };

  return {
    alreadySubmitted: false,
    isCorrect: graded.isCorrect,
    scorePct: graded.scorePct,
    correctOption: graded.correctOption,
    explanation: graded.explanation,
    rubricBreakdown: graded.rubricBreakdown,
    uncertaintyNote: graded.uncertaintyNote,
    mistakeAnalysis,
    learningTip,
    questionPosition,
    submittedAt,
    reviewItem,
    estimate,
    sessionSummary: {
      totalCompleted: sessionAnswers.length,
      correctCount,
      incorrectCount: sessionAnswers.length - correctCount,
      accuracyPct: sessionAnswers.length > 0 ? Math.round((correctCount / sessionAnswers.length) * 100) : 0,
      estimatedLevel: estimate.level,
      demonstratedConcepts: Object.values(estimate.conceptBreakdown)
        .filter((c) => c.status === 'Demonstrated')
        .map((c) => c.conceptSlug),
      weakConcepts: Object.values(estimate.conceptBreakdown)
        .filter((c) => c.status !== 'Demonstrated')
        .map((c) => c.conceptSlug),
    },
    answeredCount: sessionAnswers.length,
    practiceBankTotal: allPool.filter((q) => !q.isInitial).length,
    isCompleted,
    nextQuestion: next.question,
    selectionReason: next.reason,
  };
}

export async function runMissionCode(params: {
  isSandbox: boolean;
  mission: PublicMission;
  code: string;
  isWhatIf: boolean;
}): Promise<RunMissionResult> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return apiRequest<RunMissionResult>('/missions/run', {
      method: 'POST',
      body: { missionId: params.mission.id, code: params.code, isWhatIf: params.isWhatIf },
    });
  }

  if (params.mission.skillSlug === 'python') {
    const py = executePython(params.code);
    return {
      skillSlug: 'python',
      supported: py.supported,
      unsupportedReason: py.unsupportedReason,
      success: py.success,
      error: py.error,
        errorLine: py.errorLine,
      output: py.output.join('\n'),
      steps: py.steps,
      truncated: py.truncated,
    };
  }

  const sql = await executeReadOnlySql(params.mission.schemaSql ?? '', params.code);
  return {
    skillSlug: 'sql',
    supported: true,
    success: sql.success,
    error: sql.error,
    columns: sql.columns,
    rows: sql.rows,
  };
}

export async function submitMissionAttempt(params: {
  isSandbox: boolean;
  mission: PublicMission;
  code: string;
  isWhatIf: boolean;
  whatIfPrediction?: string;
  hintsUsed: number;
}): Promise<SubmitMissionResult> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return apiRequest<SubmitMissionResult>('/missions/submit', {
      method: 'POST',
      body: {
        missionId: params.mission.id,
        code: params.code,
        isWhatIf: params.isWhatIf,
        whatIfPrediction: params.whatIfPrediction,
        hintsUsed: params.hintsUsed,
      },
    });
  }

  let graded: {
    passed: boolean;
    output: string;
    errorMessage?: string;
    errorLine?: number;
    predictionCorrect?: boolean;
    mistakeAnalysis: ReturnType<typeof analyzeMistake>;
    feedback: AIFeedbackResponse;
  };
  try {
    graded = await apiRequest('/sandbox/missions/grade', {
      method: 'POST',
      requireAuth: false,
      body: {
        missionId: params.mission.id,
        code: params.code,
        isWhatIf: params.isWhatIf,
        whatIfPrediction: params.whatIfPrediction,
        hintsUsed: params.hintsUsed,
      },
    });
  } catch (err) {
    throw new Error(
      `Secure grading server unavailable (${err instanceof Error ? err.message : 'network error'}). Start the backend API (npm.cmd run backend:dev) — hidden test cases are never bundled in the browser.`
    );
  }

  const skillSlug = params.mission.skillSlug as 'python' | 'sql';
  const mistakeAnalysis = graded.mistakeAnalysis;
  const feedback = graded.feedback;

  const store = readSandboxStore();
  const attemptId = crypto.randomUUID();
  store.missionAttempts.push({
    id: attemptId,
    missionId: params.mission.id,
    skillSlug,
    conceptSlug: params.mission.conceptSlug,
    code: params.code,
    passed: graded.passed,
    isWhatIf: params.isWhatIf,
    whatIfPrediction: params.whatIfPrediction,
    whatIfPredictionCorrect: graded.predictionCorrect,
    output: graded.output,
    errorMessage: graded.errorMessage,
    hintsUsed: params.hintsUsed,
    mistakeAnalysis,
    feedbackText: feedback.message,
    feedbackSource: feedback.source,
    isFallbackFeedback: feedback.isFallback,
    createdAt: new Date().toISOString(),
  });

  const awardedBadges: string[] = [];
  if (graded.passed) {
    const candidates = new Set<string>(['first-mission']);
    if (skillSlug === 'python' && params.mission.conceptSlug === 'loops') candidates.add('loop-explorer');
    if (skillSlug === 'sql') candidates.add('sql-navigator');
    if (params.isWhatIf) candidates.add('what-if-challenger');
    if (store.missionAttempts.some((a) => a.missionId === params.mission.id && !a.passed)) {
      candidates.add('debug-detective');
    }
    const passedIds = new Set(store.missionAttempts.filter((a) => a.passed).map((a) => a.missionId));
    if (passedIds.size >= 5) candidates.add('galaxy-builder');

    for (const slug of candidates) {
      if (!store.achievements.some((a) => a.slug === slug)) {
        store.achievements.push({ slug, awardedAt: new Date().toISOString() });
        awardedBadges.push(slug);
      }
    }
  }

  writeSandboxStore(store);

  return {
    attemptId,
    passed: graded.passed,
    output: graded.output,
    errorMessage: graded.errorMessage,
    errorLine: graded.errorLine,
    predictionCorrect: graded.predictionCorrect,
    mistakeAnalysis,
    feedback,
    awardedBadges,
  };
}

export async function askAIMentor(params: {
  isSandbox: boolean;
  skillSlug: 'python' | 'sql';
  conceptSlug?: string;
  missionTitle?: string;
  objective?: string;
  code?: string;
  errorMessage?: string;
  studentQuestion: string;
}): Promise<AIFeedbackResponse> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return apiRequest<AIFeedbackResponse>('/ai/mentor', {
      method: 'POST',
      body: {
        skillSlug: params.skillSlug,
        conceptSlug: params.conceptSlug,
        missionTitle: params.missionTitle,
        objective: params.objective,
        code: params.code,
        errorMessage: params.errorMessage,
        studentQuestion: params.studentQuestion,
      },
    });
  }
  try {
    return await apiRequest<AIFeedbackResponse>('/sandbox/ai/mentor', {
      method: 'POST',
      requireAuth: false,
      body: {
        skillSlug: params.skillSlug,
        conceptSlug: params.conceptSlug,
        missionTitle: params.missionTitle,
        objective: params.objective,
        code: params.code,
        errorMessage: params.errorMessage,
        studentQuestion: params.studentQuestion,
      },
    });
  } catch {
    return buildRuleBasedFeedbackClient(params);
  }
}

export async function listSharedReports(userId: string, isSandbox: boolean): Promise<SharedReport[]> {
  if (isSandbox || !supabase) {
    return readSandboxStore().reports;
  }
  const { data, error } = await supabase
    .from('shared_reports')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    token: r.token,
    title: r.title,
    isRevoked: Boolean(r.is_revoked),
    snapshot: r.snapshot as SharedReportSnapshot,
    createdAt: r.created_at,
  }));
}

export function getSandboxStoreSnapshot(): LocalSandboxStore {
  return readSandboxStore();
}

export function sanitizePublicReportSnapshot(snapshot: SharedReportSnapshot): SharedReportSnapshot {
  const copy = { ...snapshot } as SharedReportSnapshot & { email?: unknown; user_id?: unknown; userId?: unknown };
  delete copy.email;
  delete copy.user_id;
  delete copy.userId;
  return copy;
}

export async function createSharedReport(params: {
  isSandbox: boolean;
  title: string;
  snapshot: SharedReportSnapshot;
}): Promise<SharedReport> {
  const cleanSnapshot = sanitizePublicReportSnapshot(params.snapshot);
  if (!params.isSandbox && isSupabaseConfigured) {
    const r = await apiRequest<{
      id: string;
      token: string;
      title: string;
      is_revoked: boolean;
      snapshot: SharedReportSnapshot;
      created_at: string;
    }>('/reports', {
      method: 'POST',
      body: { title: params.title, snapshot: cleanSnapshot },
    });
    return {
      id: r.id,
      token: r.token,
      title: r.title,
      isRevoked: Boolean(r.is_revoked),
      snapshot: r.snapshot,
      createdAt: r.created_at,
    };
  }

  const store = readSandboxStore();
  const report: SharedReport = {
    id: crypto.randomUUID(),
    token: crypto.randomUUID().replace(/-/g, ''),
    title: params.title,
    isRevoked: false,
    snapshot: params.snapshot,
    createdAt: new Date().toISOString(),
  };
  store.reports.unshift(report);
  writeSandboxStore(store);
  return report;
}

export async function revokeSharedReport(isSandbox: boolean, reportId: string): Promise<void> {
  if (!isSandbox && isSupabaseConfigured) {
    await apiRequest(`/reports/${reportId}/revoke`, { method: 'POST' });
    return;
  }
  const store = readSandboxStore();
  const r = store.reports.find((x) => x.id === reportId);
  if (r) r.isRevoked = true;
  writeSandboxStore(store);
}

export async function fetchPublicReport(token: string): Promise<{
  title: string;
  snapshot: SharedReportSnapshot;
  createdAt: string;
}> {
  if (isSupabaseConfigured && supabase) {
    // Try Supabase SECURITY DEFINER RPC first, fallback to backend endpoint
    const { data, error } = await supabase.rpc('get_shared_report_by_token', { p_token: token });
    if (!error && Array.isArray(data) && data.length > 0) {
      return {
        title: data[0].title,
        snapshot: data[0].snapshot,
        createdAt: data[0].created_at,
      };
    }
    return apiRequest(`/reports/${token}`, { requireAuth: false });
  }

  const store = readSandboxStore();
  const found = store.reports.find((r) => r.token === token && !r.isRevoked);
  if (!found) {
    throw new Error('Report not found, revoked, or only exists on another device in Local Sandbox Mode.');
  }
  return { title: found.title, snapshot: found.snapshot, createdAt: found.createdAt };
}

export async function deleteStudentAccount(isSandbox: boolean): Promise<void> {
  if (isSandbox || !supabase) {
    localStorage.removeItem(SANDBOX_STORAGE_KEY);
    return;
  }
  await apiRequest('/account', { method: 'DELETE' });
  await supabase.auth.signOut();
}

const CONTENT_REVIEW_KEY = 'logicgalaxy_content_review_requests_v1';

export function getContentReviewRequests(): ContentReviewRequest[] {
  try {
    const raw = localStorage.getItem(CONTENT_REVIEW_KEY);
    if (raw) return JSON.parse(raw) as ContentReviewRequest[];
  } catch {
    // ignore
  }
  return [];
}

export async function requestSkillContentReview(params: {
  isSandbox: boolean;
  userId: string;
  skillSlug: string;
  skillName: string;
  category: string;
  notes?: string;
}): Promise<ContentReviewRequest> {
  const entry: ContentReviewRequest = {
    id: crypto.randomUUID(),
    skillSlug: params.skillSlug,
    skillName: params.skillName,
    category: params.category,
    notes: params.notes,
    status: 'pending',
    requestedAt: new Date().toISOString(),
  };

  if (!params.isSandbox && supabase) {
    try {
      await supabase.from('content_review_requests').insert({
        user_id: params.userId,
        skill_slug: params.skillSlug,
        skill_name: params.skillName,
        category: params.category,
        notes: params.notes ?? null,
        status: 'pending',
      });
    } catch {
      // Preserve local copy if migration 004 hasn't been applied yet
    }
  }

  const existing = getContentReviewRequests().filter((r) => r.skillSlug !== params.skillSlug);
  localStorage.setItem(CONTENT_REVIEW_KEY, JSON.stringify([entry, ...existing]));
  return entry;
}

/**
 * Updates tracked skills WITHOUT deleting historical assessment/mission evidence.
 */
export async function updateTrackedSkills(params: {
  userId: string;
  isSandbox: boolean;
  skills: Array<{ slug: string; name: string; isCustom: boolean }>;
}): Promise<void> {
  const { userId, isSandbox, skills } = params;
  if (isSandbox || !supabase) {
    const store = readSandboxStore();
    const prevBySlug = new Map(store.userSkills.map((u) => [u.skillSlug, u]));
    store.userSkills = skills.map((s) => {
      const prev = prevBySlug.get(s.slug);
      return (
        prev ?? {
          id: `us-${s.slug}`,
          skillSlug: s.slug,
          skillName: s.name,
          isCustom: s.isCustom,
          estimatedLevel: 'More Evidence Needed',
        }
      );
    });
    writeSandboxStore(store);
    return;
  }

  const { data: existingRows } = await supabase
    .from('user_skills')
    .select('skill_slug')
    .eq('user_id', userId);
  const existingSlugs = new Set((existingRows ?? []).map((r) => r.skill_slug as string));
  const nextSlugs = new Set(skills.map((s) => s.slug));

  const toDelete = [...existingSlugs].filter((slug) => !nextSlugs.has(slug));
  if (toDelete.length > 0) {
    await supabase
      .from('user_skills')
      .delete()
      .eq('user_id', userId)
      .in('skill_slug', toDelete);
  }

  const toInsert = skills.filter((s) => !existingSlugs.has(s.slug));
  if (toInsert.length > 0) {
    const { error } = await supabase.from('user_skills').insert(
      toInsert.map((s) => ({
        user_id: userId,
        skill_slug: s.slug,
        skill_name: s.name,
        is_custom: s.isCustom,
        estimated_level: 'More Evidence Needed',
      }))
    );
    if (error) throw new Error(error.message);
  }
}

export async function recordLabEvidence(params: {
  isSandbox: boolean;
  userId: string;
  missionId: string;
  skillSlug: string;
  conceptSlug: string;
  responseText: string;
  passed: boolean;
  output: string;
  feedbackText: string;
  hintsUsed?: number;
}): Promise<void> {
  if (params.isSandbox || !supabase) {
    const store = readSandboxStore();
    store.missionAttempts.push({
      id: crypto.randomUUID(),
      missionId: params.missionId,
      skillSlug: params.skillSlug,
      conceptSlug: params.conceptSlug,
      code: params.responseText,
      passed: params.passed,
      isWhatIf: false,
      output: params.output,
      hintsUsed: params.hintsUsed ?? 0,
      feedbackText: params.feedbackText,
      feedbackSource: 'rule-based-fallback',
      isFallbackFeedback: true,
      createdAt: new Date().toISOString(),
    });
    writeSandboxStore(store);
    return;
  }

  await supabase.from('mission_attempts').insert({
    user_id: params.userId,
    mission_id: params.missionId,
    skill_slug: params.skillSlug,
    concept_slug: params.conceptSlug,
    code: params.responseText,
    passed: params.passed,
    is_what_if: false,
    output: params.output,
    hints_used: params.hintsUsed ?? 0,
  });
}

const AI_TUTOR_FUNCTION_URL =
  (import.meta.env.VITE_AI_TUTOR_FUNCTION_URL as string | undefined)?.replace(/\/+$/, '') || '';

/**
 * Add newly selected skills without modifying or resetting existing skills or historical evidence.
 * Prevents duplicate registrations and automatically restores archived matches instead of duplicating.
 */
export async function addTrackedSkills(params: {
  userId: string;
  isSandbox: boolean;
  skills: Array<{ slug: string; name: string; isCustom: boolean }>;
}): Promise<{ addedCount: number; restoredCount: number }> {
  if (params.skills.length === 0) return { addedCount: 0, restoredCount: 0 };

  if (params.isSandbox || !supabase) {
    const store = readSandboxStore();
    let addedCount = 0;
    let restoredCount = 0;
    for (const s of params.skills) {
      const existing = store.userSkills.find((u) => u.skillSlug === s.slug);
      if (existing) {
        if (existing.isArchived) {
          existing.isArchived = false;
          existing.archivedAt = null;
          restoredCount++;
        }
      } else {
        store.userSkills.push({
          id: `us-${s.slug}`,
          skillSlug: s.slug,
          skillName: s.name,
          isCustom: s.isCustom,
          estimatedLevel: 'More Evidence Needed',
          isArchived: false,
          archivedAt: null,
        });
        addedCount++;
      }
    }
    writeSandboxStore(store);
    return { addedCount, restoredCount };
  }

  const { data: existingRows, error: exErr } = await supabase
    .from('user_skills')
    .select('skill_slug, is_archived')
    .eq('user_id', params.userId);
  if (exErr) throw new Error(exErr.message);

  const bySlug = new Map(
    (existingRows ?? []).map((r) => [r.skill_slug as string, Boolean(r.is_archived)])
  );

  const toRestore = params.skills.filter((s) => bySlug.get(s.slug) === true);
  const toInsert = params.skills.filter((s) => !bySlug.has(s.slug));

  if (toRestore.length > 0) {
    const { error } = await supabase
      .from('user_skills')
      .update({ is_archived: false, archived_at: null })
      .eq('user_id', params.userId)
      .in(
        'skill_slug',
        toRestore.map((s) => s.slug)
      );
    if (error) throw new Error(error.message);
  }

  if (toInsert.length > 0) {
    const { error } = await supabase.from('user_skills').insert(
      toInsert.map((s) => ({
        user_id: params.userId,
        skill_slug: s.slug,
        skill_name: s.name,
        is_custom: s.isCustom,
        estimated_level: 'More Evidence Needed',
        is_archived: false,
        archived_at: null,
      }))
    );
    if (error) throw new Error(error.message);
  }

  return { addedCount: toInsert.length, restoredCount: toRestore.length };
}

/**
 * Soft-archive a tracked skill while preserving all assessment history, answers, and achievements.
 */
export async function archiveTrackedSkill(params: {
  userId: string;
  isSandbox: boolean;
  skillSlug: string;
}): Promise<void> {
  if (params.isSandbox || !supabase) {
    const store = readSandboxStore();
    const target = store.userSkills.find((s) => s.skillSlug === params.skillSlug);
    if (target) {
      target.isArchived = true;
      target.archivedAt = new Date().toISOString();
      writeSandboxStore(store);
    }
    return;
  }

  const { error } = await supabase
    .from('user_skills')
    .update({ is_archived: true, archived_at: new Date().toISOString() })
    .eq('user_id', params.userId)
    .eq('skill_slug', params.skillSlug);
  if (error) throw new Error(error.message);
}

/**
 * Restore an archived skill along with all of its preserved historical evidence.
 */
export async function restoreTrackedSkill(params: {
  userId: string;
  isSandbox: boolean;
  skillSlug: string;
}): Promise<void> {
  if (params.isSandbox || !supabase) {
    const store = readSandboxStore();
    const target = store.userSkills.find((s) => s.skillSlug === params.skillSlug);
    if (target) {
      target.isArchived = false;
      target.archivedAt = null;
      writeSandboxStore(store);
    }
    return;
  }

  const { error } = await supabase
    .from('user_skills')
    .update({ is_archived: false, archived_at: null })
    .eq('user_id', params.userId)
    .eq('skill_slug', params.skillSlug);
  if (error) throw new Error(error.message);
}

/**
 * Record a neutral assessment session interruption (fullscreen exit, tab switch, or camera stream loss).
 * Preserves all submitted answers and never labels an interruption as proof of cheating.
 */
export async function recordSessionInterruption(params: {
  isSandbox: boolean;
  userId: string;
  sessionId: string;
  skillSlug: string;
  eventType: FocusEventType;
  reasonLabel: string;
  completedQuestions: number;
  action?: 'pause' | 'end';
}): Promise<boolean> {
  const action = params.action === 'end' ? 'end' : 'pause';
  if (params.isSandbox || !isSupabaseConfigured) {
    try {
      const store = readSandboxStore();
      const sess = store.assessmentSessions.find((s) => s.id === params.sessionId);
      const nowIso = new Date().toISOString();
      if (sess && sess.status !== 'completed' && sess.status !== 'ended') {
        sess.status = action === 'end' ? 'ended' : 'interrupted';
        sess.interruptionCount = (sess.interruptionCount ?? 0) + 1;
        sess.lastInterruptionReason = params.reasonLabel;
        sess.interruptedAt = nowIso;
        if (action === 'end') sess.completedAt = nowIso;
      }
      const events = store.focusEvents ?? [];
      events.unshift({
        id: crypto.randomUUID(),
        sessionId: params.sessionId,
        skillSlug: params.skillSlug,
        eventType: params.eventType,
        reasonLabel: params.reasonLabel,
        completedQuestions: params.completedQuestions,
        createdAt: nowIso,
      });
      store.focusEvents = events;
      writeSandboxStore(store);
      return true;
    } catch {
      return false;
    }
  }

  try {
    await assessmentApiRequest('/interrupt', {
      sessionId: params.sessionId,
      eventType: params.eventType,
      reasonLabel: params.reasonLabel,
      completedQuestions: params.completedQuestions,
      action,
    });
    return true;
  } catch {
    // Fallback direct owner-scoped insert of neutral metadata event if edge endpoint unreachable
    if (supabase) {
      const { error } = await supabase.from('assessment_focus_events').insert({
        session_id: params.sessionId,
        user_id: params.userId,
        skill_slug: params.skillSlug,
        event_type: params.eventType,
        reason_label: params.reasonLabel,
        completed_questions: params.completedQuestions,
      });
      return !error;
    }
    return false;
  }
}

export async function recordWorkspaceObservation(params: {
  isSandbox: boolean;
  userId: string;
  sessionId: string;
  skillSlug: string;
  eventType: 'possible_phone_visible' | 'multiple_people_visible';
  reasonLabel: string;
  completedQuestions: number;
}): Promise<boolean> {
  // Neutral metadata-only observation — NEVER interrupts, pauses, or logs out the session.
  if (params.isSandbox || !isSupabaseConfigured) {
    try {
      const store = readSandboxStore();
      const events = store.focusEvents ?? [];
      events.unshift({
        id: crypto.randomUUID(),
        sessionId: params.sessionId,
        skillSlug: params.skillSlug,
        eventType: params.eventType,
        reasonLabel: params.reasonLabel,
        completedQuestions: params.completedQuestions,
        createdAt: new Date().toISOString(),
      });
      store.focusEvents = events;
      writeSandboxStore(store);
      return true;
    } catch {
      return false;
    }
  }

  try {
    await assessmentApiRequest('/observation', {
      sessionId: params.sessionId,
      eventType: params.eventType,
      reasonLabel: params.reasonLabel,
      completedQuestions: params.completedQuestions,
    });
    return true;
  } catch {
    if (supabase) {
      const { error } = await supabase.from('assessment_focus_events').insert({
        session_id: params.sessionId,
        user_id: params.userId,
        skill_slug: params.skillSlug,
        event_type: params.eventType,
        reason_label: params.reasonLabel,
        completed_questions: params.completedQuestions,
      });
      return !error;
    }
    return false;
  }
}

export async function clearFocusHistory(params: {
  userId: string;
  isSandbox: boolean;
}): Promise<void> {
  if (params.isSandbox || !supabase) {
    const store = readSandboxStore();
    store.focusEvents = [];
    writeSandboxStore(store);
    return;
  }
  const { error } = await supabase
    .from('assessment_focus_events')
    .delete()
    .eq('user_id', params.userId);
  if (error) throw new Error(error.message);
}

export const DEFAULT_TUTOR_PREFERENCES: TutorPreferences = {
  languageMode: 'auto',
  avatarMode: 'robot',
  voiceStyle: 'soft',
  voiceName: '',
  speechSpeed: 'normal',
  pitch: 1.0,
  volume: 0.9,
  autoSpeak: false,
};

const TUTOR_PREFS_LS_KEY = 'logicgalaxy_tutor_preferences_v1';
const TUTOR_HIST_LS_KEY = 'logicgalaxy_tutor_history_v1';
const TUTOR_PROGRESS_LS_KEY = 'logicgalaxy_tutor_progress_v1';

/**
 * Bilingual question-aware & general Guided Lesson engine (Tamil, English, Tanglish).
 * Uses real executePython() traces when teaching Python; never pretends to be an LLM.
 */
export function buildGuidedTutorFallback(payload: TutorRequestPayload): TutorResponsePayload {
  return buildBilingualGuidedTutorResponse({
    skillSlug: payload.skillSlug,
    skillName: payload.skillName,
    questionId: payload.questionId,
    conceptSlug: payload.conceptSlug,
    difficulty: payload.difficulty,
    scenario: payload.scenario,
    prompt: payload.prompt,
    questionType: payload.questionType,
    visualizationType: payload.visualizationType,
    visualizationData: payload.visualizationData,
    hints: payload.hints,
    mode: payload.mode,
    isAnswered: payload.isAnswered,
    submittedAnswer: payload.submittedAnswer,
    availableExplanation: payload.availableExplanation,
    languageMode: payload.languageMode,
    preferredLanguage: payload.preferredLanguage,
    learnerContext: payload.learnerContext,
    userMessage: payload.userMessage,
  }) as TutorResponsePayload;
}

export interface TutorTTSResult {
  available: boolean;
  provider: 'google-cloud-tts' | 'browser-fallback';
  voiceName?: string;
  mimeType?: string;
  audioBase64?: string;
  reason?: string;
}

/**
 * Requests natural server-side TTS (Google Cloud ta-IN / en-IN neural voices when configured).
 * Returns { available: false, provider: 'browser-fallback' } cleanly when server TTS is not configured.
 */
export async function requestTutorTTS(
  params: {
    text: string;
    language: TutorResolvedLanguage;
    voiceStyle: TutorVoiceStyle;
    speechSpeed: TutorSpeechSpeed;
  },
  isSandbox: boolean,
  signal?: AbortSignal
): Promise<TutorTTSResult> {
  if (isSandbox || !isSupabaseConfigured) {
    return {
      available: false,
      provider: 'browser-fallback',
      reason: 'Server TTS requires an authenticated cloud session.',
    };
  }
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 9000);
  const onAbort = () => controller.abort();
  if (signal) signal.addEventListener('abort', onAbort, { once: true });
  try {
    const token = (await supabase?.auth.getSession())?.data.session?.access_token;
    if (!token) {
      return {
        available: false,
        provider: 'browser-fallback',
        reason: 'Sign in to use server-side neural voices.',
      };
    }
    const endpoint =
      AI_TUTOR_FUNCTION_URL ||
      `${((import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api')}/ai/tts`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
    if (AI_TUTOR_FUNCTION_URL && SUPABASE_ANON_KEY) {
      headers.apikey = SUPABASE_ANON_KEY;
    }
    const body = AI_TUTOR_FUNCTION_URL ? { action: 'tts', ...params } : params;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!resp.ok) {
      return {
        available: false,
        provider: 'browser-fallback',
        reason: `Server TTS returned HTTP ${resp.status}.`,
      };
    }
    const data = (await resp.json()) as TutorTTSResult;
    return data?.available && data.audioBase64
      ? data
      : {
          available: false,
          provider: 'browser-fallback',
          reason: data?.reason ?? 'Server TTS not configured.',
        };
  } catch {
    return {
      available: false,
      provider: 'browser-fallback',
      reason: 'Server TTS unavailable or timed out.',
    };
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', onAbort);
  }
}

export async function loadTutorPreferences(
  userId: string | undefined,
  isSandbox: boolean
): Promise<TutorPreferences> {
  const key = userId ? `${TUTOR_PREFS_LS_KEY}_${userId}` : TUTOR_PREFS_LS_KEY;
  let localFallback: TutorPreferences = { ...DEFAULT_TUTOR_PREFERENCES };
  try {
    const raw = localStorage.getItem(key);
    if (raw) localFallback = { ...DEFAULT_TUTOR_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  if (isSandbox || !supabase || !userId) return localFallback;
  try {
    const { data, error } = await supabase
      .from('tutor_preferences')
      .select('language_mode, avatar_mode, voice_style, voice_name, speech_speed, pitch, volume, auto_speak')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return localFallback;
    return {
      languageMode: (data.language_mode as TutorPreferences['languageMode']) ?? 'auto',
      avatarMode: (data.avatar_mode as TutorPreferences['avatarMode']) ?? 'robot',
      voiceStyle: (data.voice_style as TutorPreferences['voiceStyle']) ?? 'soft',
      voiceName: String(data.voice_name ?? ''),
      speechSpeed: (data.speech_speed as TutorPreferences['speechSpeed']) ?? 'normal',
      pitch: Number(data.pitch ?? 1.0),
      volume: Number(data.volume ?? 0.9),
      autoSpeak: Boolean(data.auto_speak),
    };
  } catch {
    return localFallback;
  }
}

export async function saveTutorPreferences(
  userId: string | undefined,
  isSandbox: boolean,
  prefs: TutorPreferences
): Promise<boolean> {
  const key = userId ? `${TUTOR_PREFS_LS_KEY}_${userId}` : TUTOR_PREFS_LS_KEY;
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch {
    // ignore
  }
  if (isSandbox || !supabase || !userId) return true;
  try {
    const { error } = await supabase.from('tutor_preferences').upsert(
      {
        user_id: userId,
        language_mode: prefs.languageMode,
        avatar_mode: prefs.avatarMode,
        voice_style: prefs.voiceStyle,
        voice_name: prefs.voiceName,
        speech_speed: prefs.speechSpeed,
        pitch: Math.max(0.75, Math.min(1.25, Number(prefs.pitch ?? 1.0))),
        volume: Math.max(0, Math.min(1, prefs.volume)),
        auto_speak: prefs.autoSpeak,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function loadTutorHistory(
  userId: string | undefined,
  isSandbox: boolean
): Promise<TutorChatMessage[]> {
  const key = userId ? `${TUTOR_HIST_LS_KEY}_${userId}` : TUTOR_HIST_LS_KEY;
  const readLocal = (): TutorChatMessage[] => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(-40) : [];
    } catch {
      return [];
    }
  };
  if (isSandbox || !supabase || !userId) return readLocal();
  try {
    const { data, error } = await supabase
      .from('tutor_messages')
      .select('id, role, content, language, question_id, metadata_json, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error || !data) return readLocal();
    return data
      .reverse()
      .map((row) => {
        const meta = (row.metadata_json ?? {}) as Record<string, unknown>;
        return {
          id: String(row.id),
          role: row.role === 'user' ? 'user' : 'tutor',
          text: String(row.content),
          resolvedLanguage: (row.language as TutorResolvedLanguage) ?? 'en',
          questionId: row.question_id ? String(row.question_id) : undefined,
          steps: Array.isArray(meta.steps) ? (meta.steps as string[]) : undefined,
          highlightSentence:
            typeof meta.highlightSentence === 'string' ? meta.highlightSentence : undefined,
          example: typeof meta.example === 'string' ? meta.example : undefined,
          practicePrompt:
            typeof meta.practicePrompt === 'string' ? meta.practicePrompt : undefined,
          visualSpec: meta.visualSpec as TutorChatMessage['visualSpec'],
          source: meta.source as TutorChatMessage['source'],
          modelLabel: typeof meta.modelLabel === 'string' ? meta.modelLabel : undefined,
          isFallback: typeof meta.isFallback === 'boolean' ? meta.isFallback : undefined,
          createdAt: String(row.created_at),
        };
      });
  } catch {
    return readLocal();
  }
}

export async function saveTutorMessage(
  userId: string | undefined,
  isSandbox: boolean,
  skillSlug: string,
  msg: TutorChatMessage
): Promise<void> {
  const key = userId ? `${TUTOR_HIST_LS_KEY}_${userId}` : TUTOR_HIST_LS_KEY;
  try {
    const raw = localStorage.getItem(key);
    const list = raw ? (JSON.parse(raw) as TutorChatMessage[]) : [];
    const next = [...list.filter((m) => m.id !== msg.id), msg].slice(-40);
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore
  }
  if (isSandbox || !supabase || !userId) return;
  try {
    await supabase.from('tutor_messages').insert({
      id: msg.id,
      user_id: userId,
      skill_slug: skillSlug || 'general',
      question_id: msg.questionId ?? null,
      role: msg.role,
      language: msg.resolvedLanguage ?? 'en',
      content: msg.text,
      metadata_json:
        msg.role === 'tutor'
          ? {
              steps: msg.steps,
              highlightSentence: msg.highlightSentence,
              example: msg.example,
              practicePrompt: msg.practicePrompt,
              visualSpec: msg.visualSpec,
              source: msg.source,
              modelLabel: msg.modelLabel,
              isFallback: msg.isFallback,
            }
          : null,
    });
  } catch {
    // ignore transient sync error; local copy already kept
  }
}

export async function clearTutorHistory(
  userId: string | undefined,
  isSandbox: boolean
): Promise<void> {
  const key = userId ? `${TUTOR_HIST_LS_KEY}_${userId}` : TUTOR_HIST_LS_KEY;
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
  if (isSandbox || !supabase || !userId) return;
  try {
    await supabase.from('tutor_messages').delete().eq('user_id', userId);
  } catch {
    // ignore
  }
}

export async function loadTutorProgress(
  userId: string | undefined,
  isSandbox: boolean
): Promise<TutorProgressRecord[]> {
  const key = userId ? `${TUTOR_PROGRESS_LS_KEY}_${userId}` : TUTOR_PROGRESS_LS_KEY;
  const readLocal = (): TutorProgressRecord[] => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  if (isSandbox || !supabase || !userId) return readLocal();
  try {
    const { data, error } = await supabase
      .from('tutor_progress')
      .select('id, skill_slug, lesson_id, lesson_title, last_step, total_steps, completed, language_mode, studied_at')
      .eq('user_id', userId)
      .order('studied_at', { ascending: false })
      .limit(50);
    if (error || !data) return readLocal();
    return data.map((r) => ({
      id: String(r.id),
      skillSlug: String(r.skill_slug),
      lessonId: String(r.lesson_id),
      lessonTitle: String(r.lesson_title),
      lastStep: Number(r.last_step ?? 0),
      totalSteps: Number(r.total_steps ?? 1),
      completed: Boolean(r.completed),
      languageMode: (r.language_mode as TutorProgressRecord['languageMode']) ?? 'auto',
      studiedAt: String(r.studied_at),
    }));
  } catch {
    return readLocal();
  }
}

export async function saveTutorProgress(
  userId: string | undefined,
  isSandbox: boolean,
  record: Omit<TutorProgressRecord, 'id' | 'studiedAt'>
): Promise<void> {
  const key = userId ? `${TUTOR_PROGRESS_LS_KEY}_${userId}` : TUTOR_PROGRESS_LS_KEY;
  const now = new Date().toISOString();
  try {
    const raw = localStorage.getItem(key);
    const existing = raw ? (JSON.parse(raw) as TutorProgressRecord[]) : [];
    const nextRec: TutorProgressRecord = {
      id: existing.find((x) => x.lessonId === record.lessonId)?.id ?? `local-${record.lessonId}`,
      ...record,
      studiedAt: now,
    };
    const merged = [nextRec, ...existing.filter((x) => x.lessonId !== record.lessonId)].slice(0, 50);
    localStorage.setItem(key, JSON.stringify(merged));
  } catch {
    // ignore
  }
  if (isSandbox || !supabase || !userId) return;
  try {
    await supabase.from('tutor_progress').upsert(
      {
        user_id: userId,
        skill_slug: record.skillSlug,
        lesson_id: record.lessonId,
        lesson_title: record.lessonTitle,
        last_step: Math.max(0, record.lastStep),
        total_steps: Math.max(1, record.totalSteps),
        completed: Boolean(record.completed),
        language_mode: record.languageMode,
        studied_at: now,
      },
      { onConflict: 'user_id,lesson_id' }
    );
  } catch {
    // ignore transient sync error; local copy already preserved
  }
}

export async function clearTutorProgress(
  userId: string | undefined,
  isSandbox: boolean
): Promise<void> {
  const key = userId ? `${TUTOR_PROGRESS_LS_KEY}_${userId}` : TUTOR_PROGRESS_LS_KEY;
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
  if (isSandbox || !supabase || !userId) return;
  try {
    await supabase.from('tutor_progress').delete().eq('user_id', userId);
  } catch {
    // ignore
  }
}

export type TutorConnectionState =
  | 'checking'
  | 'real_ai_connected'
  | 'model_download_required'
  | 'ollama_not_running'
  | 'ai_unavailable'
  | 'guided_lesson_mode';

export interface TutorBackendStatus {
  state: TutorConnectionState;
  mode: 'local-model' | 'configured-llm' | 'guided-lesson';
  providerLabel: string;
  ollamaConfigured: boolean;
  ollamaReachable: boolean;
  modelInstalled?: boolean;
  modelName: string | null;
  paidApiRequired: boolean;
  message?: string;
}

export class TutorConnectionError extends Error {
  readonly aiStatus: TutorBackendStatus;
  readonly fallbackAvailable: boolean;

  constructor(message: string, aiStatus: TutorBackendStatus, fallbackAvailable = true) {
    super(message);
    this.name = 'TutorConnectionError';
    this.aiStatus = aiStatus;
    this.fallbackAvailable = fallbackAvailable;
  }
}

function isLocalhostBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

/**
 * Resolves the Express API base for AI Tutor requests.
 * - Uses VITE_API_BASE_URL when explicitly configured (hosted backend).
 * - Uses '/api' (Vite proxy -> http://localhost:4000/api) when running locally,
 *   so localhost always connects to the local Express backend + Ollama instead of
 *   jumping directly to a Supabase Edge Function that cannot reach localhost:11434.
 * - Returns null on static public hosts with no dedicated backend URL configured.
 */
export function resolveTutorBackendBase(): string | null {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '');
  if (configured) return configured;
  if (isLocalhostBrowser()) return '/api';
  return null;
}

async function getOptionalAuthToken(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    return (await supabase.auth.getSession())?.data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

export async function fetchTutorBackendStatus(_isSandbox: boolean): Promise<TutorBackendStatus> {
  const tutorBase = resolveTutorBackendBase();
  if (!tutorBase) {
    return {
      state: 'guided_lesson_mode',
      mode: 'guided-lesson',
      providerLabel: 'Guided Lesson Mode (Built-In · Static Hosting)',
      ollamaConfigured: false,
      ollamaReachable: false,
      modelInstalled: false,
      modelName: null,
      paidApiRequired: false,
      message:
        'Public static hosting is not connected to a live model server yet. Built-in Guided Lesson Mode is active.',
    };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const token = await getOptionalAuthToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const resp = await fetch(`${tutorBase}/tutor/status`, {
      headers,
      signal: controller.signal,
    });
    if (!resp.ok) {
      return {
        state: 'ai_unavailable',
        mode: 'guided-lesson',
        providerLabel: 'AI Temporarily Unavailable',
        ollamaConfigured: true,
        ollamaReachable: false,
        modelInstalled: false,
        modelName: null,
        paidApiRequired: false,
        message: 'Could not reach the LogicGalaxy backend AI server. Start the backend ("npm run backend:dev") and click Retry.',
      };
    }
    const data = (await resp.json()) as Partial<TutorBackendStatus>;
    const state: TutorConnectionState =
      data.state ?? (data.ollamaReachable ? 'real_ai_connected' : 'guided_lesson_mode');
    return {
      state,
      mode: data.mode ?? (state === 'real_ai_connected' ? 'local-model' : 'guided-lesson'),
      providerLabel: data.providerLabel ?? 'Guided Lesson Mode',
      ollamaConfigured: Boolean(data.ollamaConfigured),
      ollamaReachable: Boolean(data.ollamaReachable),
      modelInstalled: data.modelInstalled,
      modelName: data.modelName ?? null,
      paidApiRequired: false,
      message: data.message,
    };
  } catch {
    return {
      state: 'ai_unavailable',
      mode: 'guided-lesson',
      providerLabel: 'Backend Offline · AI Unavailable',
      ollamaConfigured: true,
      ollamaReachable: false,
      modelInstalled: false,
      modelName: null,
      paidApiRequired: false,
      message:
        'LogicGalaxy backend (port 4000) is not reachable right now. Start it with "npm.cmd run backend:dev", or switch to Guided Lesson Mode.',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function buildExplicitGuidedResponse(payload: TutorRequestPayload): TutorResponsePayload {
  const res = buildGuidedTutorFallback(payload);
  return {
    ...res,
    source: 'guided-lesson',
    modelLabel: 'Guided Lesson Mode (Built-In · Not AI Generated)',
    isFallback: true,
  };
}

export interface StreamTutorOptions {
  onToken?: (partialText: string) => void;
  signal?: AbortSignal;
}

/**
 * Streams a live AI response via Server-Sent Events from POST /api/tutor/chat.
 * Never silently disguises a failure as a Guided Lesson answer.
 */
export async function streamAITutor(
  payload: TutorRequestPayload,
  _isSandbox: boolean,
  options: StreamTutorOptions = {}
): Promise<TutorResponsePayload> {
  if (payload.useGuidedFallback) {
    return buildExplicitGuidedResponse(payload);
  }

  const tutorBase = resolveTutorBackendBase();
  if (!tutorBase) {
    if (AI_TUTOR_FUNCTION_URL) {
      return askAITutor(payload, _isSandbox, options.signal);
    }
    throw new TutorConnectionError(
      'No live AI server is connected on this static deployment.',
      {
        state: 'guided_lesson_mode',
        mode: 'guided-lesson',
        providerLabel: 'Guided Lesson Mode (Static Hosting)',
        ollamaConfigured: false,
        ollamaReachable: false,
        modelInstalled: false,
        modelName: null,
        paidApiRequired: false,
      },
      true
    );
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 95000);
  const onCallerAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener('abort', onCallerAbort, { once: true });
  }

  try {
    const token = await getOptionalAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream, application/json',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const resp = await fetch(`${tutorBase}/tutor/chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...payload, stream: true }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      const errBody = (await resp.json().catch(() => ({}))) as {
        error?: string;
        aiStatus?: TutorBackendStatus;
        fallbackAvailable?: boolean;
      };
      const status: TutorBackendStatus = errBody.aiStatus ?? {
        state: 'ai_unavailable',
        mode: 'guided-lesson',
        providerLabel: 'AI Temporarily Unavailable',
        ollamaConfigured: true,
        ollamaReachable: false,
        modelInstalled: false,
        modelName: null,
        paidApiRequired: false,
        message: errBody.error ?? 'AI Tutor request failed.',
      };
      throw new TutorConnectionError(
        errBody.error ?? status.message ?? 'AI Tutor is temporarily unavailable.',
        status,
        errBody.fallbackAvailable !== false
      );
    }

    const contentType = resp.headers.get('content-type') ?? '';
    if (!contentType.includes('text/event-stream') || !resp.body) {
      const data = (await resp.json()) as TutorResponsePayload;
      if (!data?.reply) {
        throw new TutorConnectionError(
          'AI Tutor returned an empty response.',
          {
            state: 'ai_unavailable',
            mode: 'guided-lesson',
            providerLabel: 'AI Temporarily Unavailable',
            ollamaConfigured: true,
            ollamaReachable: false,
            modelName: null,
            paidApiRequired: false,
          },
          true
        );
      }
      return data;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let accumulated = '';
    let finalResult: TutorResponsePayload | null = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split('\n\n');
      buffer = blocks.pop() ?? '';

      for (const block of blocks) {
        const lines = block.split('\n');
        let eventName = 'message';
        let dataRaw = '';
        for (const line of lines) {
          if (line.startsWith('event:')) eventName = line.slice(6).trim();
          else if (line.startsWith('data:')) dataRaw += line.slice(5).trim();
        }
        if (!dataRaw) continue;
        let parsed: Record<string, unknown>;
        try {
          parsed = JSON.parse(dataRaw) as Record<string, unknown>;
        } catch {
          continue;
        }
        if (eventName === 'token' && typeof parsed.token === 'string') {
          accumulated += parsed.token;
          options.onToken?.(accumulated);
        } else if (eventName === 'done') {
          finalResult = parsed as unknown as TutorResponsePayload;
        } else if (eventName === 'error') {
          const errStatus = (parsed.aiStatus as TutorBackendStatus | undefined) ?? {
            state: 'ai_unavailable',
            mode: 'guided-lesson',
            providerLabel: 'AI Temporarily Unavailable',
            ollamaConfigured: true,
            ollamaReachable: false,
            modelName: null,
            paidApiRequired: false,
          };
          throw new TutorConnectionError(
            String(parsed.error ?? 'AI Tutor streaming failed.'),
            errStatus,
            true
          );
        }
      }
    }

    if (finalResult?.reply) return finalResult;
    if (accumulated.trim()) {
      return {
        reply: accumulated.trim(),
        steps: [],
        resolvedLanguage: payload.preferredLanguage ?? 'en',
        source: 'ollama',
        modelLabel: 'Real AI (Ollama)',
        isFallback: false,
        policyNote: 'Generated live by local model via Ollama.',
      };
    }

    throw new TutorConnectionError(
      'AI Tutor stream ended without content.',
      {
        state: 'ai_unavailable',
        mode: 'guided-lesson',
        providerLabel: 'AI Temporarily Unavailable',
        ollamaConfigured: true,
        ollamaReachable: false,
        modelName: null,
        paidApiRequired: false,
      },
      true
    );
  } catch (err) {
    if (err instanceof TutorConnectionError) throw err;
    if (options.signal?.aborted) throw err;
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    throw new TutorConnectionError(
      isTimeout
        ? 'Local AI model took too long to respond. Click Retry or switch to Guided Lesson Mode.'
        : 'Could not reach the local AI Tutor backend. Start the backend server or switch to Guided Lesson Mode.',
      {
        state: 'ai_unavailable',
        mode: 'guided-lesson',
        providerLabel: 'AI Temporarily Unavailable',
        ollamaConfigured: true,
        ollamaReachable: false,
        modelName: null,
        paidApiRequired: false,
      },
      true
    );
  } finally {
    window.clearTimeout(timeoutId);
    if (options.signal) options.signal.removeEventListener('abort', onCallerAbort);
  }
}

export async function askAITutor(
  payload: TutorRequestPayload,
  isSandbox: boolean,
  signal?: AbortSignal
): Promise<TutorResponsePayload> {
  if (payload.useGuidedFallback) {
    return buildExplicitGuidedResponse(payload);
  }

  const tutorBase = resolveTutorBackendBase();
  const useEdgeFallback = !tutorBase && Boolean(AI_TUTOR_FUNCTION_URL);

  if (!tutorBase && !useEdgeFallback) {
    return buildExplicitGuidedResponse(payload);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 65000);
  const onCallerAbort = () => controller.abort();
  if (signal) signal.addEventListener('abort', onCallerAbort, { once: true });

  try {
    const token = await getOptionalAuthToken();
    const endpoint = tutorBase ? `${tutorBase}/tutor/chat` : AI_TUTOR_FUNCTION_URL;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (useEdgeFallback && SUPABASE_ANON_KEY) {
      headers.apikey = SUPABASE_ANON_KEY;
    }
    if (useEdgeFallback && (isSandbox || !token)) {
      return buildExplicitGuidedResponse(payload);
    }

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...payload, stream: false }),
      signal: controller.signal,
    });
    if (!resp.ok) {
      if (useEdgeFallback) return buildExplicitGuidedResponse(payload);
      const errBody = (await resp.json().catch(() => ({}))) as {
        error?: string;
        aiStatus?: TutorBackendStatus;
      };
      throw new TutorConnectionError(
        errBody.error ?? 'AI Tutor is temporarily unavailable.',
        errBody.aiStatus ?? {
          state: 'ai_unavailable',
          mode: 'guided-lesson',
          providerLabel: 'AI Temporarily Unavailable',
          ollamaConfigured: true,
          ollamaReachable: false,
          modelName: null,
          paidApiRequired: false,
        },
        true
      );
    }
    const data = (await resp.json()) as TutorResponsePayload;
    if (!data?.reply) {
      if (useEdgeFallback) return buildExplicitGuidedResponse(payload);
      throw new TutorConnectionError(
        'AI Tutor returned an empty response.',
        {
          state: 'ai_unavailable',
          mode: 'guided-lesson',
          providerLabel: 'AI Temporarily Unavailable',
          ollamaConfigured: true,
          ollamaReachable: false,
          modelName: null,
          paidApiRequired: false,
        },
        true
      );
    }
    return data;
  } catch (err) {
    if (err instanceof TutorConnectionError) throw err;
    if (signal?.aborted) throw err;
    if (useEdgeFallback) return buildExplicitGuidedResponse(payload);
    throw new TutorConnectionError(
      'Could not connect to the AI Tutor backend.',
      {
        state: 'ai_unavailable',
        mode: 'guided-lesson',
        providerLabel: 'AI Temporarily Unavailable',
        ollamaConfigured: true,
        ollamaReachable: false,
        modelName: null,
        paidApiRequired: false,
      },
      true
    );
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', onCallerAbort);
  }
}
