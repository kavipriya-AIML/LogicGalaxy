import { supabase, isSupabaseConfigured } from './supabaseClient';
import type {
  EvidenceCrossSkillAttempt,
  EvidenceRecallAttempt,
  EvidenceRecallSchedule,
  EvidenceSimulationAttempt,
  EvidenceStudioProgress,
  EvidenceTransferAttempt,
} from '@shared/evidenceEngine';
import type { Difficulty } from '@shared/adaptiveEngine';

export interface GeneratedChallengeRecord {
  id: string;
  skillSlug: string;
  conceptSlug: string;
  difficulty: Difficulty;
  scenarioType: string;
  language: string;
  challenge: {
    title: string;
    scenario: string;
    prompt: string;
    options?: string[];
    expectedAnswer?: string;
    rubric?: string[];
    explanation: string;
    diagramType?: string;
  };
  isVerified: boolean;
  source: 'ollama' | 'structured-generator';
  createdAt: string;
}

export interface InnovativeRecordsBundle {
  transferAttempts: EvidenceTransferAttempt[];
  recallSchedules: EvidenceRecallSchedule[];
  recallAttempts: EvidenceRecallAttempt[];
  crossSkillAttempts: EvidenceCrossSkillAttempt[];
  simulationAttempts: EvidenceSimulationAttempt[];
  studioProgress: EvidenceStudioProgress[];
  generatedChallenges: GeneratedChallengeRecord[];
}

export const EMPTY_INNOVATIVE_RECORDS: InnovativeRecordsBundle = {
  transferAttempts: [],
  recallSchedules: [],
  recallAttempts: [],
  crossSkillAttempts: [],
  simulationAttempts: [],
  studioProgress: [],
  generatedChallenges: [],
};

const lsKey = (name: string, userId: string) => `lg_innov_${name}_${userId || 'local'}`;

function readLocal<T>(name: string, userId: string): T[] {
  try {
    const raw = localStorage.getItem(lsKey(name, userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(name: string, userId: string, rows: T[]): void {
  try {
    localStorage.setItem(lsKey(name, userId), JSON.stringify(rows.slice(0, 200)));
  } catch {
    // ignore quota errors
  }
}

export async function loadInnovativeRecords(
  userId: string,
  isSandbox: boolean
): Promise<InnovativeRecordsBundle> {
  const local: InnovativeRecordsBundle = {
    transferAttempts: readLocal<EvidenceTransferAttempt>('transfer', userId),
    recallSchedules: readLocal<EvidenceRecallSchedule>('recall_sched', userId),
    recallAttempts: readLocal<EvidenceRecallAttempt>('recall_att', userId),
    crossSkillAttempts: readLocal<EvidenceCrossSkillAttempt>('cross_skill', userId),
    simulationAttempts: readLocal<EvidenceSimulationAttempt>('simulations', userId),
    studioProgress: readLocal<EvidenceStudioProgress>('studio', userId),
    generatedChallenges: readLocal<GeneratedChallengeRecord>('generated', userId),
  };

  if (isSandbox || !isSupabaseConfigured || !supabase || !userId || userId === 'local-sandbox-user') {
    return local;
  }

  try {
    const [tr, rs, ra, cs, sim, st, gen] = await Promise.all([
      supabase.from('transfer_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(200),
      supabase.from('recall_schedules').select('*').eq('user_id', userId).limit(200),
      supabase.from('recall_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(200),
      supabase.from('cross_skill_mission_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
      supabase.from('decision_simulation_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
      supabase.from('studio_lesson_progress').select('*').eq('user_id', userId).limit(100),
      supabase.from('generated_practice_challenges').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
    ]);

    return {
      transferAttempts: !tr.error && tr.data
        ? tr.data.map((r) => ({
            id: String(r.id),
            challengeId: String(r.challenge_id),
            skillSlug: String(r.skill_slug),
            conceptSlug: String(r.concept_slug),
            difficulty: r.difficulty as Difficulty,
            submittedAnswer: String(r.submitted_answer),
            scorePct: Number(r.score_pct),
            passed: Boolean(r.passed),
            createdAt: String(r.created_at),
          }))
        : local.transferAttempts,
      recallSchedules: !rs.error && rs.data
        ? rs.data.map((r) => ({
            skillSlug: String(r.skill_slug),
            conceptSlug: String(r.concept_slug),
            intervalDays: (Number(r.interval_days) as 1 | 3 | 7 | 14) || 1,
            nextReviewAt: String(r.next_review_at),
            postponedUntil: r.postponed_until ? String(r.postponed_until) : null,
            lastReviewedAt: r.last_reviewed_at ? String(r.last_reviewed_at) : null,
            consecutiveCorrect: Number(r.consecutive_correct ?? 0),
            previousAccuracyPct: r.previous_accuracy_pct === null ? null : Number(r.previous_accuracy_pct),
            recallAccuracyPct: r.recall_accuracy_pct === null ? null : Number(r.recall_accuracy_pct),
            status: (r.status as EvidenceRecallSchedule['status']) ?? 'due',
          }))
        : local.recallSchedules,
      recallAttempts: !ra.error && ra.data
        ? ra.data.map((r) => ({
            id: String(r.id),
            skillSlug: String(r.skill_slug),
            conceptSlug: String(r.concept_slug),
            questionId: String(r.question_id),
            submittedAnswer: String(r.submitted_answer),
            isCorrect: Boolean(r.is_correct),
            intervalDaysAtAttempt: Number(r.interval_days_at_attempt ?? 1),
            createdAt: String(r.created_at),
          }))
        : local.recallAttempts,
      crossSkillAttempts: !cs.error && cs.data
        ? cs.data.map((r) => ({
            id: String(r.id),
            missionId: String(r.mission_id),
            skillScores: (r.skill_scores_json ?? {}) as Record<string, number>,
            overallScorePct: Number(r.overall_score_pct),
            passed: Boolean(r.passed),
            createdAt: String(r.created_at),
          }))
        : local.crossSkillAttempts,
      simulationAttempts: !sim.error && sim.data
        ? sim.data.map((r) => ({
            id: String(r.id),
            simulationId: String(r.simulation_id),
            skillSlug: String(r.skill_slug),
            inspectedClues: Array.isArray(r.inspected_clues_json) ? (r.inspected_clues_json as string[]) : [],
            outcomeId: String(r.outcome_id),
            scorePct: Number(r.score_pct),
            createdAt: String(r.created_at),
          }))
        : local.simulationAttempts,
      studioProgress: !st.error && st.data
        ? st.data.map((r) => ({
            lessonId: String(r.lesson_id),
            skillSlug: String(r.skill_slug),
            conceptSlug: String(r.concept_slug),
            completedSteps: Array.isArray(r.completed_steps_json) ? (r.completed_steps_json as string[]) : [],
            checkPassed: Boolean(r.check_passed),
            updatedAt: String(r.updated_at),
          }))
        : local.studioProgress,
      generatedChallenges: !gen.error && gen.data
        ? gen.data.map((r) => ({
            id: String(r.id),
            skillSlug: String(r.skill_slug),
            conceptSlug: String(r.concept_slug),
            difficulty: r.difficulty as Difficulty,
            scenarioType: String(r.scenario_type),
            language: String(r.language),
            challenge: r.challenge_json as GeneratedChallengeRecord['challenge'],
            isVerified: Boolean(r.is_verified),
            source: (r.source as GeneratedChallengeRecord['source']) ?? 'structured-generator',
            createdAt: String(r.created_at),
          }))
        : local.generatedChallenges,
    };
  } catch {
    return local;
  }
}

export async function saveTransferAttempt(
  userId: string,
  isSandbox: boolean,
  entry: Omit<EvidenceTransferAttempt, 'id' | 'createdAt'> & { rubric?: Record<string, unknown> }
): Promise<EvidenceTransferAttempt> {
  const rec: EvidenceTransferAttempt = {
    id: crypto.randomUUID(),
    challengeId: entry.challengeId,
    skillSlug: entry.skillSlug,
    conceptSlug: entry.conceptSlug,
    difficulty: entry.difficulty,
    submittedAnswer: entry.submittedAnswer,
    scorePct: entry.scorePct,
    passed: entry.passed,
    createdAt: new Date().toISOString(),
  };
  writeLocal('transfer', userId, [rec, ...readLocal<EvidenceTransferAttempt>('transfer', userId)]);
  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await supabase.from('transfer_attempts').insert({
      id: rec.id,
      user_id: userId,
      challenge_id: rec.challengeId,
      skill_slug: rec.skillSlug,
      concept_slug: rec.conceptSlug,
      difficulty: rec.difficulty,
      submitted_answer: rec.submittedAnswer,
      score_pct: rec.scorePct,
      passed: rec.passed,
      rubric_json: entry.rubric ?? null,
      created_at: rec.createdAt,
    }).then(() => undefined, () => undefined);
  }
  return rec;
}

export async function saveRecallAttemptAndSchedule(
  userId: string,
  isSandbox: boolean,
  attempt: Omit<EvidenceRecallAttempt, 'id' | 'createdAt'>,
  nextSchedule: EvidenceRecallSchedule
): Promise<EvidenceRecallAttempt> {
  const rec: EvidenceRecallAttempt = {
    id: crypto.randomUUID(),
    ...attempt,
    createdAt: new Date().toISOString(),
  };
  writeLocal('recall_att', userId, [rec, ...readLocal<EvidenceRecallAttempt>('recall_att', userId)]);
  const scheds = readLocal<EvidenceRecallSchedule>('recall_sched', userId).filter(
    (s) => !(s.skillSlug === nextSchedule.skillSlug && s.conceptSlug === nextSchedule.conceptSlug)
  );
  writeLocal('recall_sched', userId, [nextSchedule, ...scheds]);

  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await Promise.all([
      supabase.from('recall_attempts').insert({
        id: rec.id,
        user_id: userId,
        skill_slug: rec.skillSlug,
        concept_slug: rec.conceptSlug,
        question_id: rec.questionId,
        submitted_answer: rec.submittedAnswer,
        is_correct: rec.isCorrect,
        interval_days_at_attempt: rec.intervalDaysAtAttempt,
        created_at: rec.createdAt,
      }),
      supabase.from('recall_schedules').upsert(
        {
          user_id: userId,
          skill_slug: nextSchedule.skillSlug,
          concept_slug: nextSchedule.conceptSlug,
          interval_days: nextSchedule.intervalDays,
          next_review_at: nextSchedule.nextReviewAt,
          postponed_until: nextSchedule.postponedUntil,
          last_reviewed_at: nextSchedule.lastReviewedAt,
          consecutive_correct: nextSchedule.consecutiveCorrect,
          previous_accuracy_pct: nextSchedule.previousAccuracyPct,
          recall_accuracy_pct: nextSchedule.recallAccuracyPct,
          status: nextSchedule.status,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,skill_slug,concept_slug' }
      ),
    ]).then(() => undefined, () => undefined);
  }
  return rec;
}

export async function saveRecallScheduleOnly(
  userId: string,
  isSandbox: boolean,
  schedule: EvidenceRecallSchedule
): Promise<void> {
  const scheds = readLocal<EvidenceRecallSchedule>('recall_sched', userId).filter(
    (s) => !(s.skillSlug === schedule.skillSlug && s.conceptSlug === schedule.conceptSlug)
  );
  writeLocal('recall_sched', userId, [schedule, ...scheds]);
  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await supabase.from('recall_schedules').upsert(
      {
        user_id: userId,
        skill_slug: schedule.skillSlug,
        concept_slug: schedule.conceptSlug,
        interval_days: schedule.intervalDays,
        next_review_at: schedule.nextReviewAt,
        postponed_until: schedule.postponedUntil,
        last_reviewed_at: schedule.lastReviewedAt,
        consecutive_correct: schedule.consecutiveCorrect,
        previous_accuracy_pct: schedule.previousAccuracyPct,
        recall_accuracy_pct: schedule.recallAccuracyPct,
        status: schedule.status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,skill_slug,concept_slug' }
    ).then(() => undefined, () => undefined);
  }
}

export async function saveCrossSkillAttempt(
  userId: string,
  isSandbox: boolean,
  entry: Omit<EvidenceCrossSkillAttempt, 'id' | 'createdAt'> & { stepResponses: Record<string, string> }
): Promise<EvidenceCrossSkillAttempt> {
  const rec: EvidenceCrossSkillAttempt = {
    id: crypto.randomUUID(),
    missionId: entry.missionId,
    skillScores: entry.skillScores,
    overallScorePct: entry.overallScorePct,
    passed: entry.passed,
    createdAt: new Date().toISOString(),
  };
  writeLocal('cross_skill', userId, [rec, ...readLocal<EvidenceCrossSkillAttempt>('cross_skill', userId)]);
  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await supabase.from('cross_skill_mission_attempts').insert({
      id: rec.id,
      user_id: userId,
      mission_id: rec.missionId,
      step_responses_json: entry.stepResponses,
      skill_scores_json: rec.skillScores,
      overall_score_pct: rec.overallScorePct,
      passed: rec.passed,
      created_at: rec.createdAt,
    }).then(() => undefined, () => undefined);
  }
  return rec;
}

export async function saveSimulationAttempt(
  userId: string,
  isSandbox: boolean,
  entry: Omit<EvidenceSimulationAttempt, 'id' | 'createdAt'> & {
    decisions: Array<{ stepId: string; choiceId: string }>;
    reasoningText: string;
  }
): Promise<EvidenceSimulationAttempt> {
  const rec: EvidenceSimulationAttempt = {
    id: crypto.randomUUID(),
    simulationId: entry.simulationId,
    skillSlug: entry.skillSlug,
    inspectedClues: entry.inspectedClues,
    outcomeId: entry.outcomeId,
    scorePct: entry.scorePct,
    createdAt: new Date().toISOString(),
  };
  writeLocal('simulations', userId, [rec, ...readLocal<EvidenceSimulationAttempt>('simulations', userId)]);
  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await supabase.from('decision_simulation_attempts').insert({
      id: rec.id,
      user_id: userId,
      simulation_id: rec.simulationId,
      skill_slug: rec.skillSlug,
      inspected_clues_json: rec.inspectedClues,
      decisions_json: entry.decisions,
      reasoning_text: entry.reasoningText,
      outcome_id: rec.outcomeId,
      score_pct: rec.scorePct,
      created_at: rec.createdAt,
    }).then(() => undefined, () => undefined);
  }
  return rec;
}

export async function saveStudioProgress(
  userId: string,
  isSandbox: boolean,
  entry: Omit<EvidenceStudioProgress, 'updatedAt'> & { lastState?: Record<string, unknown> }
): Promise<EvidenceStudioProgress> {
  const rec: EvidenceStudioProgress = {
    lessonId: entry.lessonId,
    skillSlug: entry.skillSlug,
    conceptSlug: entry.conceptSlug,
    completedSteps: entry.completedSteps,
    checkPassed: entry.checkPassed,
    updatedAt: new Date().toISOString(),
  };
  const rest = readLocal<EvidenceStudioProgress>('studio', userId).filter((r) => r.lessonId !== rec.lessonId);
  writeLocal('studio', userId, [rec, ...rest]);
  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await supabase.from('studio_lesson_progress').upsert(
      {
        user_id: userId,
        skill_slug: rec.skillSlug,
        concept_slug: rec.conceptSlug,
        lesson_id: rec.lessonId,
        completed_steps_json: rec.completedSteps,
        check_passed: rec.checkPassed,
        last_state_json: entry.lastState ?? null,
        updated_at: rec.updatedAt,
      },
      { onConflict: 'user_id,lesson_id' }
    ).then(() => undefined, () => undefined);
  }
  return rec;
}

export async function saveGeneratedChallenge(
  userId: string,
  isSandbox: boolean,
  entry: Omit<GeneratedChallengeRecord, 'id' | 'createdAt'>
): Promise<GeneratedChallengeRecord> {
  const rec: GeneratedChallengeRecord = {
    id: crypto.randomUUID(),
    ...entry,
    createdAt: new Date().toISOString(),
  };
  writeLocal('generated', userId, [rec, ...readLocal<GeneratedChallengeRecord>('generated', userId)]);
  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await supabase.from('generated_practice_challenges').insert({
      id: rec.id,
      user_id: userId,
      skill_slug: rec.skillSlug,
      concept_slug: rec.conceptSlug,
      difficulty: rec.difficulty,
      scenario_type: rec.scenarioType,
      language: rec.language,
      challenge_json: rec.challenge,
      is_verified: rec.isVerified,
      source: rec.source,
      created_at: rec.createdAt,
    }).then(() => undefined, () => undefined);
  }
  return rec;
}

export async function reportChallengeIssue(
  userId: string,
  isSandbox: boolean,
  params: { challengeId: string; skillSlug: string; reason: string; details: string }
): Promise<void> {
  const entry = { id: crypto.randomUUID(), ...params, createdAt: new Date().toISOString() };
  writeLocal('reports', userId, [entry, ...readLocal<Record<string, unknown>>('reports', userId)]);
  if (!isSandbox && isSupabaseConfigured && supabase && userId && userId !== 'local-sandbox-user') {
    await supabase.from('challenge_reports').insert({
      id: entry.id,
      user_id: userId,
      challenge_id: params.challengeId,
      skill_slug: params.skillSlug,
      reason: params.reason,
      details: params.details,
      created_at: entry.createdAt,
    }).then(() => undefined, () => undefined);
  }
}
