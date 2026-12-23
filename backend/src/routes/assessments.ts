import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { getSupabaseAdmin } from '../supabaseAdmin.js';
import { QUESTION_ANSWER_KEYS } from '../data/authoritativeContent.js';
import {
  estimateSkillLevel,
  selectNextQuestion,
  type AnsweredRecord,
  type Difficulty,
} from '../../../shared/adaptiveEngine.js';
import { analyzeMistake, type MistakeDomainLanguage } from '../../../shared/mistakeDetective.js';
import { gradeScenarioAnswer, type ScenarioQuestionType } from '../../../shared/scenarioGrader.js';

const router = Router();

export const SUPPORTED_SKILL_SLUGS = [
  'python',
  'sql',
  'communication',
  'quantitative-aptitude',
  'logical-reasoning',
  'problem-solving',
  'teamwork',
  'leadership',
  'javascript',
  'java',
  'time-management',
  'data-science',
  'active-listening',
  'strategic-prioritization',
  'interview-problem-walkthroughs',
  'graphql',
  'pandas-dataframes',
  'business-analytics',
] as const;

const SKILL_NAMES: Record<string, string> = {
  python: 'Python',
  sql: 'SQL',
  communication: 'Communication',
  'quantitative-aptitude': 'Quantitative Aptitude',
  'logical-reasoning': 'Logical Reasoning',
  'problem-solving': 'Problem Solving',
  teamwork: 'Teamwork',
  leadership: 'Leadership',
  javascript: 'JavaScript',
  java: 'Java',
  'time-management': 'Time Management',
  'data-science': 'Data Science',
  'active-listening': 'Active Listening',
  'strategic-prioritization': 'Strategic Prioritization',
  'interview-problem-walkthroughs': 'Interview & Problem Walkthroughs',
  graphql: 'GraphQL',
  'pandas-dataframes': 'Pandas & DataFrames',
  'business-analytics': 'Business Analytics',
};

function mistakeLanguageForSkill(skillSlug: string): MistakeDomainLanguage {
  switch (skillSlug) {
    case 'quantitative-aptitude':
    case 'business-analytics':
      return 'aptitude';
    case 'communication':
    case 'active-listening':
    case 'interview-problem-walkthroughs':
      return 'communication';
    case 'logical-reasoning':
    case 'problem-solving':
      return 'logic';
    case 'teamwork':
      return 'teamwork';
    case 'leadership':
    case 'strategic-prioritization':
      return 'leadership';
    case 'pandas-dataframes':
      return 'python';
    case 'graphql':
      return 'javascript';
    case 'python':
    case 'sql':
    case 'javascript':
    case 'java':
      return skillSlug;
    default:
      return 'multiple_choice';
  }
}

const startSchema = z.object({
  skillSlug: z.enum(SUPPORTED_SKILL_SLUGS),
  mode: z.enum(['initial', 'adaptive', 'practice', 'mistakes']).default('initial'),
});

const answerSchema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().min(1).max(100),
  submittedAnswer: z.string().min(1).max(4000),
  hintsUsed: z.number().int().min(0).max(3).default(0),
  confidenceRating: z.number().int().min(1).max(5).optional(),
});

router.post('/start', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = startSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid or unsupported skill assessment request.' });
    return;
  }

  const admin = getSupabaseAdmin()!;
  const { skillSlug, mode } = parsed.data;

  const { data: session, error: sessErr } = await admin
    .from('assessment_sessions')
    .insert({
      user_id: req.userId!,
      skill_slug: skillSlug,
      mode,
      status: 'in_progress',
      estimated_level: 'More Evidence Needed',
    })
    .select()
    .single();

  if (sessErr || !session) {
    res.status(500).json({ error: 'Failed to create assessment session.' });
    return;
  }

  const { data: pool, error: qErr } = await admin
    .from('questions')
    .select('*')
    .eq('skill_slug', skillSlug);

  if (qErr || !pool || pool.length === 0) {
    res.status(404).json({ error: `No reviewed assessment questions available yet for ${skillSlug}.` });
    return;
  }

  const mappedPool = pool.map((q) => ({
    id: q.id as string,
    skillSlug: q.skill_slug as string,
    conceptSlug: q.concept_slug as string,
    difficulty: q.difficulty as Difficulty,
    scenarioTitle: (q.scenario_title as string | undefined) ?? undefined,
    scenario: q.scenario as string | undefined,
    prompt: q.prompt as string,
    codeSnippet: q.code_snippet as string | undefined,
    questionType: q.question_type as ScenarioQuestionType,
    options: q.options as string[] | undefined,
    orderingItems: q.ordering_items as string[] | undefined,
    numericUnit: q.numeric_unit as string | undefined,
    rubricCriteria: q.rubric_criteria as string[] | undefined,
    dataTable: q.data_table as { headers: string[]; rows: Array<Array<string | number>> } | undefined,
    stageLabel: q.stage_label as string | undefined,
    visualizationType: q.visualization_type as string | undefined,
    visualizationData: q.visualization_data as Record<string, unknown> | undefined,
    accessibleDescription: q.accessible_description as string | undefined,
    reviewStatus: (q.review_status as string | undefined) ?? 'reviewed',
    hints: q.hints as [string, string, string],
    isInitial: Boolean(q.is_initial),
    initialOrder: q.initial_order as number | undefined,
  }));

  const next = selectNextQuestion({ pool: mappedPool, answered: [] });
  res.json({
    session,
    nextQuestion: next.question,
    selectionReason: next.reason,
  });
});

router.post('/answer', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = answerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid answer payload.' });
    return;
  }

  const admin = getSupabaseAdmin()!;
  const { sessionId, questionId, submittedAnswer, hintsUsed, confidenceRating } = parsed.data;

  const { data: session, error: sErr } = await admin
    .from('assessment_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', req.userId!)
    .single();

  if (sErr || !session) {
    res.status(404).json({ error: 'Assessment session not found.' });
    return;
  }

  const { data: questionRow } = await admin
    .from('questions')
    .select('*')
    .eq('id', questionId)
    .single();

  if (!questionRow) {
    res.status(404).json({ error: 'Question not found.' });
    return;
  }

  const { data: dbKey } = await admin
    .from('question_answer_keys')
    .select('*')
    .eq('question_id', questionId)
    .single();

  const fallbackKey = QUESTION_ANSWER_KEYS[questionId];
  const gradeKey = fallbackKey
    ? fallbackKey
    : dbKey
      ? {
          questionType: (questionRow.question_type as ScenarioQuestionType) ?? 'multiple_choice',
          correctOption: dbKey.correct_option as string,
          explanation: (dbKey.explanation as string) ?? 'Answer evaluated.',
          numericAnswer: dbKey.numeric_answer ?? undefined,
          numericTolerance: dbKey.numeric_tolerance ?? undefined,
          correctOptions: dbKey.correct_options ?? undefined,
          correctOrder: dbKey.correct_order ?? undefined,
          partialOptions: dbKey.partial_options ?? undefined,
          rubricCriteria: dbKey.rubric_json ?? undefined,
        }
      : null;

  if (!gradeKey) {
    res.status(500).json({ error: 'Answer key missing for question.' });
    return;
  }

  // Enforce immutability: return saved result if (session_id, question_id) was already answered
  const { data: existingAns } = await admin
    .from('assessment_answers')
    .select('*')
    .eq('session_id', sessionId)
    .eq('question_id', questionId)
    .eq('user_id', req.userId!)
    .maybeSingle();

  if (existingAns) {
    const fb = (existingAns.feedback_json as Record<string, unknown> | null) ?? {};
    const { data: sessAnswers } = await admin
      .from('assessment_answers')
      .select('*')
      .eq('session_id', sessionId)
      .eq('user_id', req.userId!)
      .order('question_position', { ascending: true });
    const records: AnsweredRecord[] = (sessAnswers ?? []).map((a) => ({
      questionId: a.question_id as string,
      conceptSlug: a.concept_slug as string,
      difficulty: a.difficulty as Difficulty,
      isCorrect: Boolean(a.is_correct),
      hintsUsed: Number(a.hints_used ?? 0),
      confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
    }));
    const curEstimate = estimateSkillLevel(records);
    res.json({
      alreadySubmitted: true,
      isCorrect: Boolean(existingAns.is_correct),
      scorePct: typeof existingAns.score_pct === 'number' ? existingAns.score_pct : existingAns.is_correct ? 100 : 0,
      correctOption: String(fb.correctOption ?? ''),
      explanation: String(fb.explanation ?? 'Answer already submitted.'),
      reasoningSteps: Array.isArray(fb.reasoningSteps) ? fb.reasoningSteps : undefined,
      rubricBreakdown: Array.isArray(fb.rubricBreakdown) ? fb.rubricBreakdown : undefined,
      uncertaintyNote: typeof fb.uncertaintyNote === 'string' ? fb.uncertaintyNote : undefined,
      mistakeAnalysis: fb.mistakeAnalysis ?? null,
      learningTip: String(fb.learningTip ?? 'Review the scenario clues carefully.'),
      questionPosition: typeof existingAns.question_position === 'number' ? existingAns.question_position : records.length,
      submittedAt: existingAns.created_at,
      estimate: curEstimate,
      answeredCount: records.length,
      isCompleted: session.status === 'completed',
      nextQuestion: null,
      selectionReason: 'Answer already submitted for this question. Showing saved result.',
    });
    return;
  }

  const graded = gradeScenarioAnswer(submittedAnswer, gradeKey);
  const rawReasoning =
    (fallbackKey as { reasoningSteps?: string[] } | undefined)?.reasoningSteps ??
    (Array.isArray(dbKey?.reasoning_steps) ? (dbKey.reasoning_steps as string[]) : undefined);
  const mistake = analyzeMistake({
    language: mistakeLanguageForSkill(session.skill_slug as string),
    skillSlug: session.skill_slug as string,
    questionType: (questionRow.question_type as string) ?? 'multiple_choice',
    scenario: (questionRow.scenario as string | undefined) ?? undefined,
    prompt: (questionRow.prompt as string | undefined) ?? undefined,
    code: (questionRow.code_snippet as string | undefined) ?? undefined,
    options: Array.isArray(questionRow.options) ? (questionRow.options as string[]) : undefined,
    actual: submittedAnswer,
    expected: graded.correctSummary,
    correctOrder: Array.isArray(gradeKey.correctOrder) ? gradeKey.correctOrder : undefined,
    correctOptions: Array.isArray(gradeKey.correctOptions) ? gradeKey.correctOptions : undefined,
    partialOptions: Array.isArray(gradeKey.partialOptions) ? gradeKey.partialOptions : undefined,
    numericAnswer: typeof gradeKey.numericAnswer === 'number' ? gradeKey.numericAnswer : undefined,
    rubricBreakdown: graded.rubricBreakdown?.map((r) => ({ label: r.label, matched: r.matched })),
    reasoningSteps: rawReasoning,
    concept: questionRow.concept_slug as string,
    hintsUsed,
    confidenceRating,
    isCorrect: graded.isCorrect,
  });

  const learningTip =
    mistake?.followUpQuestion ??
    (Array.isArray(questionRow.hints) && questionRow.hints[0]
      ? String(questionRow.hints[0])
      : `Verify each stated constraint for ${String(questionRow.concept_slug).replace(/-/g, ' ')}.`);
  const { count: priorCount } = await admin
    .from('assessment_answers')
    .select('id', { count: 'exact', head: true })
    .eq('session_id', sessionId)
    .eq('user_id', req.userId!);
  const questionPosition = (priorCount ?? 0) + 1;
  const feedbackJson = {
    correctOption: graded.correctSummary,
    explanation: graded.explanation,
    reasoningSteps: rawReasoning,
    rubricBreakdown: graded.rubricBreakdown,
    uncertaintyNote: graded.uncertaintyNote,
    mistakeAnalysis: mistake,
    learningTip,
  };

  const { error: insErr } = await admin.from('assessment_answers').insert({
    session_id: sessionId,
    user_id: req.userId!,
    question_id: questionId,
    question_position: questionPosition,
    skill_slug: session.skill_slug,
    concept_slug: questionRow.concept_slug,
    difficulty: questionRow.difficulty,
    submitted_answer: submittedAnswer,
    is_correct: graded.isCorrect,
    score_pct: graded.scorePct,
    hints_used: hintsUsed,
    confidence_rating: confidenceRating ?? null,
    mistake_category: mistake?.category ?? null,
    feedback_json: feedbackJson,
  });

  if (insErr) {
    if ((insErr as { code?: string }).code === '23505') {
      res.status(409).json({
        alreadySubmitted: true,
        error: 'Answer already submitted for this question in this session.',
      });
      return;
    }
    res.status(500).json({ error: 'Failed to store assessment answer.' });
    return;
  }

  const { data: sessionAnswers } = await admin
    .from('assessment_answers')
    .select('*')
    .eq('session_id', sessionId)
    .eq('user_id', req.userId!)
    .order('created_at', { ascending: true });

  const answeredRecords: AnsweredRecord[] = (sessionAnswers ?? []).map((a) => ({
    questionId: a.question_id as string,
    conceptSlug: a.concept_slug as string,
    difficulty: a.difficulty as Difficulty,
    isCorrect: Boolean(a.is_correct),
    hintsUsed: Number(a.hints_used ?? 0),
    confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
  }));

  const estimate = estimateSkillLevel(answeredRecords);

  const { data: pool } = await admin
    .from('questions')
    .select('*')
    .eq('skill_slug', session.skill_slug);

  const mappedPool = (pool ?? []).map((q) => ({
    id: q.id as string,
    skillSlug: q.skill_slug as string,
    conceptSlug: q.concept_slug as string,
    difficulty: q.difficulty as Difficulty,
    scenarioTitle: (q.scenario_title as string | undefined) ?? undefined,
    scenario: q.scenario as string | undefined,
    prompt: q.prompt as string,
    codeSnippet: q.code_snippet as string | undefined,
    questionType: q.question_type as ScenarioQuestionType,
    options: q.options as string[] | undefined,
    orderingItems: q.ordering_items as string[] | undefined,
    numericUnit: q.numeric_unit as string | undefined,
    rubricCriteria: q.rubric_criteria as string[] | undefined,
    dataTable: q.data_table as { headers: string[]; rows: Array<Array<string | number>> } | undefined,
    stageLabel: q.stage_label as string | undefined,
    visualizationType: q.visualization_type as string | undefined,
    visualizationData: q.visualization_data as Record<string, unknown> | undefined,
    accessibleDescription: q.accessible_description as string | undefined,
    reviewStatus: (q.review_status as string | undefined) ?? 'reviewed',
    hints: q.hints as [string, string, string],
    isInitial: Boolean(q.is_initial),
    initialOrder: q.initial_order as number | undefined,
  }));

  const targetCount = session.mode === 'initial' ? 5 : 10;
  const reachedTarget = answeredRecords.length >= targetCount;
  const nextSelection = reachedTarget
    ? { question: null, reason: 'Assessment target completed.', chosenDifficulty: 'medium' as Difficulty }
    : selectNextQuestion({ pool: mappedPool, answered: answeredRecords });

  const isCompleted = reachedTarget || nextSelection.question === null;

  await admin
    .from('assessment_sessions')
    .update({
      status: isCompleted ? 'completed' : 'in_progress',
      score: estimate.score,
      estimated_level: estimate.level,
      explanation: estimate.explanation,
      completed_at: isCompleted ? new Date().toISOString() : null,
    })
    .eq('id', sessionId);

  if (isCompleted) {
    await admin.from('user_skills').upsert(
      {
        user_id: req.userId!,
        skill_slug: session.skill_slug,
        skill_name: SKILL_NAMES[session.skill_slug as string] ?? String(session.skill_slug),
        is_custom: false,
        estimated_level: estimate.level,
        confidence_rating: confidenceRating ?? null,
        last_assessed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,skill_slug' }
    );

    if (session.mode === 'initial' && answeredRecords.length >= 5) {
      await admin
        .from('user_achievements')
        .upsert(
          { user_id: req.userId!, achievement_slug: 'initial-explorer' },
          { onConflict: 'user_id,achievement_slug' }
        );
    }
  }

  res.json({
    alreadySubmitted: false,
    isCorrect: graded.isCorrect,
    scorePct: graded.scorePct,
    correctOption: graded.correctSummary,
    explanation: graded.explanation,
    reasoningSteps: rawReasoning,
    rubricBreakdown: graded.rubricBreakdown,
    uncertaintyNote: graded.uncertaintyNote,
    mistakeAnalysis: mistake,
    learningTip,
    questionPosition,
    estimate,
    answeredCount: answeredRecords.length,
    isCompleted,
    nextQuestion: nextSelection.question,
    selectionReason: nextSelection.reason,
  });
});

router.post('/review', requireAuth, async (req: AuthenticatedRequest, res) => {
  const sessionId = String(req.body?.sessionId ?? '').trim();
  if (!sessionId) {
    res.status(400).json({ error: 'Missing sessionId.' });
    return;
  }
  const admin = getSupabaseAdmin()!;
  const { data: session } = await admin
    .from('assessment_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', req.userId!)
    .maybeSingle();
  if (!session) {
    res.status(404).json({ error: 'Assessment session not found.' });
    return;
  }
  const [{ data: answers }, { data: pool }] = await Promise.all([
    admin
      .from('assessment_answers')
      .select('*')
      .eq('session_id', sessionId)
      .eq('user_id', req.userId!)
      .order('question_position', { ascending: true })
      .order('created_at', { ascending: true }),
    admin.from('questions').select('*').eq('skill_slug', session.skill_slug).eq('review_status', 'reviewed'),
  ]);
  const qById = new Map((pool ?? []).map((q) => [q.id as string, q]));
  const reviewItems = (answers ?? [])
    .map((a, idx) => {
      const q = qById.get(a.question_id as string);
      if (!q) return null;
      const fb = (a.feedback_json as Record<string, unknown> | null) ?? {};
      return {
        position: typeof a.question_position === 'number' ? a.question_position : idx + 1,
        questionId: a.question_id as string,
        question: {
          id: q.id as string,
          skillSlug: q.skill_slug as string,
          conceptSlug: q.concept_slug as string,
          difficulty: q.difficulty as Difficulty,
          scenarioTitle: (q.scenario_title as string | undefined) ?? undefined,
          scenario: q.scenario as string | undefined,
          prompt: q.prompt as string,
          codeSnippet: q.code_snippet as string | undefined,
          questionType: q.question_type as ScenarioQuestionType,
          options: q.options as string[] | undefined,
          orderingItems: q.ordering_items as string[] | undefined,
          numericUnit: q.numeric_unit as string | undefined,
          rubricCriteria: q.rubric_criteria as string[] | undefined,
          dataTable: q.data_table,
          stageLabel: q.stage_label as string | undefined,
          visualizationType: q.visualization_type as string | undefined,
          visualizationData: q.visualization_data as Record<string, unknown> | undefined,
          accessibleDescription: q.accessible_description as string | undefined,
          reviewStatus: (q.review_status as string | undefined) ?? 'reviewed',
          hints: q.hints as [string, string, string],
          isInitial: Boolean(q.is_initial),
          initialOrder: q.initial_order as number | undefined,
        },
        submittedAnswer: a.submitted_answer as string,
        isCorrect: Boolean(a.is_correct),
        scorePct: typeof a.score_pct === 'number' ? a.score_pct : a.is_correct ? 100 : 0,
        correctOption: String(fb.correctOption ?? ''),
        explanation: String(fb.explanation ?? ''),
        reasoningSteps: Array.isArray(fb.reasoningSteps) ? fb.reasoningSteps : undefined,
        rubricBreakdown: Array.isArray(fb.rubricBreakdown) ? fb.rubricBreakdown : undefined,
        uncertaintyNote: typeof fb.uncertaintyNote === 'string' ? fb.uncertaintyNote : undefined,
        mistakeAnalysis: fb.mistakeAnalysis ?? null,
        learningTip: String(fb.learningTip ?? 'Verify each stated constraint carefully.'),
        hintsUsed: Number(a.hints_used ?? 0),
        confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
        submittedAt: a.created_at as string,
      };
    })
    .filter((x) => x !== null);
  const records: AnsweredRecord[] = (answers ?? []).map((a) => ({
    questionId: a.question_id as string,
    conceptSlug: a.concept_slug as string,
    difficulty: a.difficulty as Difficulty,
    isCorrect: Boolean(a.is_correct),
    hintsUsed: Number(a.hints_used ?? 0),
    confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
  }));
  const estimate = estimateSkillLevel(records);
  const curId = typeof session.current_question_id === 'string' ? session.current_question_id : null;
  const curRow = curId && !records.some((r) => r.questionId === curId) ? qById.get(curId) : null;
  res.json({
    session,
    reviewItems,
    currentQuestion: curRow ?? null,
    estimate,
    sessionSummary: {
      totalCompleted: records.length,
      correctCount: records.filter((r) => r.isCorrect).length,
      incorrectCount: records.filter((r) => !r.isCorrect).length,
      accuracyPct:
        records.length > 0
          ? Math.round((records.filter((r) => r.isCorrect).length / records.length) * 100)
          : 0,
      estimatedLevel: estimate.level,
      demonstratedConcepts: Object.values(estimate.conceptBreakdown)
        .filter((c) => c.status === 'Demonstrated')
        .map((c) => c.conceptSlug),
      weakConcepts: Object.values(estimate.conceptBreakdown)
        .filter((c) => c.status !== 'Demonstrated')
        .map((c) => c.conceptSlug),
    },
    practiceBankTotal: (pool ?? []).filter((q) => !q.is_initial).length,
  });
});

router.post('/interrupt', requireAuth, async (req: AuthenticatedRequest, res) => {
  const sessionId = String(req.body?.sessionId ?? '').trim();
  const action = req.body?.action === 'end' ? 'end' : 'pause';
  const allowedEvents = new Set([
    'fullscreen_exited',
    'tab_switched',
    'window_hidden',
    'camera_unavailable',
    'camera_permission_revoked',
    'presence_unconfirmed',
    'possible_phone_visible',
    'multiple_people_visible',
    'assessment_paused',
    'assessment_ended',
  ]);
  const rawType = String(
    req.body?.eventType ?? (action === 'end' ? 'assessment_ended' : 'fullscreen_exited')
  );
  const eventType = allowedEvents.has(rawType)
    ? rawType
    : action === 'end'
    ? 'assessment_ended'
    : 'fullscreen_exited';
  const reasonLabel = String(
    req.body?.reasonLabel ??
      (action === 'end'
        ? 'Assessment ended by learner. All submitted answers were saved.'
        : 'Assessment session was paused.')
  ).slice(0, 240);
  const completedQuestions = Math.max(0, Number(req.body?.completedQuestions ?? 0) || 0);
  if (!sessionId) {
    res.status(400).json({ error: 'Missing sessionId.' });
    return;
  }
  const admin = getSupabaseAdmin()!;
  const { data: session } = await admin
    .from('assessment_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', req.userId!)
    .maybeSingle();
  if (!session) {
    res.status(404).json({ error: 'Assessment session not found.' });
    return;
  }
  const nowIso = new Date().toISOString();
  const nextStatus = action === 'end' ? 'ended' : 'interrupted';
  if (session.status !== 'completed' && session.status !== 'ended') {
    await admin
      .from('assessment_sessions')
      .update({
        status: nextStatus,
        interruption_count: Number(session.interruption_count ?? 0) + 1,
        last_interruption_reason: reasonLabel,
        interrupted_at: nowIso,
        ...(action === 'end' ? { completed_at: nowIso } : {}),
      })
      .eq('id', sessionId)
      .eq('user_id', req.userId!);
  }
  await admin.from('assessment_focus_events').insert({
    session_id: sessionId,
    user_id: req.userId!,
    skill_slug: session.skill_slug,
    event_type: eventType,
    reason_label: reasonLabel,
    completed_questions: completedQuestions,
  });
  res.json({ ok: true, status: nextStatus });
});

router.post('/observation', requireAuth, async (req: AuthenticatedRequest, res) => {
  const sessionId = String(req.body?.sessionId ?? '').trim();
  const allowed = new Set(['possible_phone_visible', 'multiple_people_visible']);
  const rawType = String(req.body?.eventType ?? '');
  if (!sessionId || !allowed.has(rawType)) {
    res.status(400).json({ error: 'Invalid observation metadata request.' });
    return;
  }
  const reasonLabel = String(
    req.body?.reasonLabel ?? 'Uncertain local camera observation recorded.'
  ).slice(0, 240);
  const completedQuestions = Math.max(0, Number(req.body?.completedQuestions ?? 0) || 0);

  const admin = getSupabaseAdmin()!;
  const { data: session } = await admin
    .from('assessment_sessions')
    .select('id, skill_slug')
    .eq('id', sessionId)
    .eq('user_id', req.userId!)
    .maybeSingle();
  if (!session) {
    res.status(404).json({ error: 'Assessment session not found.' });
    return;
  }

  // Strictly metadata-only neutral observation: NEVER pauses, interrupts, or logs out the session.
  await admin.from('assessment_focus_events').insert({
    session_id: sessionId,
    user_id: req.userId!,
    skill_slug: session.skill_slug,
    event_type: rawType,
    reason_label: reasonLabel,
    completed_questions: completedQuestions,
  });
  res.json({ ok: true });
});

export default router;
