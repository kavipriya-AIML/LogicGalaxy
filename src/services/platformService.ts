import { apiRequest } from './apiClient';
import { isSupabaseConfigured } from './supabaseClient';
import { ROBOT_MISSIONS } from '../data/robotMissionsData';
import type { AIFeedbackResponse, AssessmentSession, BattleRecord, MissionAttempt, MistakeAnalysis } from '../types';
import type { CompilerTestResult } from '../components/CompilerConsole';

const SANDBOX_STORAGE_KEY = 'logicgalaxy_local_sandbox_v1';
const BATTLE_STORAGE_KEY = 'logicgalaxy_battle_records_v1';

export interface RobotSubmitResponse {
  passed: boolean;
  testResults: CompilerTestResult[];
  errorMessage?: string;
  errorLine?: number;
  mistakeAnalysis?: MistakeAnalysis | null;
  feedback?: AIFeedbackResponse;
}

export interface BugSubmitResponse {
  passed: boolean;
  output: string;
  errorMessage?: string;
  errorLine?: number;
  testResults: CompilerTestResult[];
  mistakeAnalysis?: MistakeAnalysis | null;
}

function appendSandboxAttempt(attempt: MissionAttempt, badgeSlug?: string) {
  try {
    const raw = localStorage.getItem(SANDBOX_STORAGE_KEY);
    if (!raw) return;
    const store = JSON.parse(raw) as {
      missionAttempts?: MissionAttempt[];
      achievements?: Array<{ slug: string; awardedAt: string }>;
    };
    store.missionAttempts = store.missionAttempts ?? [];
    store.missionAttempts.push(attempt);
    if (attempt.passed && badgeSlug) {
      store.achievements = store.achievements ?? [];
      if (!store.achievements.some((a) => a.slug === badgeSlug)) {
        store.achievements.push({ slug: badgeSlug, awardedAt: new Date().toISOString() });
      }
    }
    localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

export async function submitRobotMission(params: {
  isSandbox: boolean;
  missionId: string;
  conceptSlug: string;
  code: string;
  hintsUsed: number;
}): Promise<RobotSubmitResponse> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return apiRequest<RobotSubmitResponse>('/missions/robot/submit', {
      method: 'POST',
      body: {
        missionId: params.missionId,
        code: params.code,
        hintsUsed: params.hintsUsed,
      },
    });
  }

  let res: RobotSubmitResponse;
  try {
    res = await apiRequest<RobotSubmitResponse>('/sandbox/robot/grade', {
      method: 'POST',
      requireAuth: false,
      body: {
        missionId: params.missionId,
        code: params.code,
        hintsUsed: params.hintsUsed,
      },
    });
  } catch (err) {
    throw new Error(
      `Secure robot grading server unavailable (${err instanceof Error ? err.message : 'network error'}). Start the backend API (npm.cmd run backend:dev).`
    );
  }

  appendSandboxAttempt(
    {
      id: crypto.randomUUID(),
      missionId: params.missionId,
      skillSlug: 'python',
      conceptSlug: params.conceptSlug,
      code: params.code,
      passed: res.passed,
      isWhatIf: false,
      output: res.testResults.map((t) => `${t.label}: ${t.summary}`).join('\n'),
      errorMessage: res.errorMessage,
      hintsUsed: params.hintsUsed,
      mistakeAnalysis: res.mistakeAnalysis ?? null,
      feedbackText: res.feedback?.message,
      feedbackSource: res.feedback?.source,
      isFallbackFeedback: res.feedback?.isFallback,
      createdAt: new Date().toISOString(),
    },
    res.passed ? 'first-mission' : undefined
  );

  return res;
}

export async function submitBugFix(params: {
  isSandbox: boolean;
  bugId: string;
  skillSlug: 'python' | 'sql';
  conceptSlug: string;
  code: string;
  hintsUsed: number;
}): Promise<BugSubmitResponse> {
  if (!params.isSandbox && isSupabaseConfigured) {
    return apiRequest<BugSubmitResponse>('/missions/bugs/submit', {
      method: 'POST',
      body: {
        bugId: params.bugId,
        code: params.code,
        hintsUsed: params.hintsUsed,
      },
    });
  }

  let res: BugSubmitResponse;
  try {
    res = await apiRequest<BugSubmitResponse>('/sandbox/bugs/grade', {
      method: 'POST',
      requireAuth: false,
      body: {
        bugId: params.bugId,
        code: params.code,
        hintsUsed: params.hintsUsed,
      },
    });
  } catch (err) {
    throw new Error(
      `Secure bug grading server unavailable (${err instanceof Error ? err.message : 'network error'}). Start the backend API (npm.cmd run backend:dev).`
    );
  }

  appendSandboxAttempt(
    {
      id: crypto.randomUUID(),
      missionId: params.bugId,
      skillSlug: params.skillSlug,
      conceptSlug: params.conceptSlug,
      code: params.code,
      passed: res.passed,
      isWhatIf: false,
      output: res.output,
      errorMessage: res.errorMessage,
      hintsUsed: params.hintsUsed,
      mistakeAnalysis: res.mistakeAnalysis ?? null,
      createdAt: new Date().toISOString(),
    },
    res.passed ? 'debug-detective' : undefined
  );

  return res;
}

export function getBattleRecords(): BattleRecord[] {
  try {
    const raw = localStorage.getItem(BATTLE_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as BattleRecord[];
  } catch {
    return [];
  }
}

export function saveBattleRecord(record: BattleRecord): BattleRecord[] {
  const existing = getBattleRecords();
  const next = [record, ...existing].slice(0, 100);
  try {
    localStorage.setItem(BATTLE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function computeActiveLearningDays(
  attempts: MissionAttempt[],
  sessions: AssessmentSession[]
): { totalActiveDays: number; recentStreak: number } {
  const days = new Set<string>();
  for (const a of attempts) days.add(a.createdAt.slice(0, 10));
  for (const s of sessions) {
    days.add(s.startedAt.slice(0, 10));
    if (s.completedAt) days.add(s.completedAt.slice(0, 10));
  }
  if (days.size === 0) return { totalActiveDays: 0, recentStreak: 0 };

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today.getTime() - i * 86400_000).toISOString().slice(0, 10);
    if (days.has(d)) streak++;
    else if (i > 0) break; // do not break on day 0 if student hasn't coded today yet
  }
  return { totalActiveDays: days.size, recentStreak: streak };
}

export function getDailyChallengeMission() {
  const dayIndex = Math.floor(Date.now() / 86400_000);
  return ROBOT_MISSIONS[dayIndex % ROBOT_MISSIONS.length];
}
