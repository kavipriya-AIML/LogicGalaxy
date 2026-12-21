import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { getSupabaseAdmin } from '../supabaseAdmin.js';
import {
  MISSION_TEST_SUITES,
  ROBOT_MISSION_HIDDEN_SCENARIOS,
  BUG_DETECTIVE_SUITES,
} from '../data/authoritativeContent.js';
import { evaluateRobotIsolated, runPythonIsolated } from '../engines/pythonRunner.js';
import { executeReadOnlySql } from '../engines/sqlEngine.js';
import { analyzeMistake } from '../../../shared/mistakeDetective.js';
import { generateMentorFeedbackWithFallback } from '../ai/index.js';

const router = Router();

const runSchema = z.object({
  missionId: z.string().min(1).max(80),
  code: z.string().min(1).max(10000),
  isWhatIf: z.boolean().default(false),
});

const submitSchema = z.object({
  missionId: z.string().min(1).max(80),
  code: z.string().min(1).max(10000),
  isWhatIf: z.boolean().default(false),
  whatIfPrediction: z.string().max(500).optional(),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

async function loadMissionMetaAndTests(missionId: string) {
  const admin = getSupabaseAdmin()!;
  const { data: mission } = await admin.from('missions').select('*').eq('id', missionId).single();
  const { data: testRows } = await admin
    .from('mission_test_cases')
    .select('*')
    .eq('mission_id', missionId);

  const fallback = MISSION_TEST_SUITES[missionId];
  return { mission, testRows: testRows ?? [], fallback };
}

router.post('/run', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = runSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid mission run payload.' });
    return;
  }
  const { missionId, code, isWhatIf } = parsed.data;
  const { mission, testRows, fallback } = await loadMissionMetaAndTests(missionId);
  if (!mission || mission.coming_soon) {
    res.status(404).json({ error: 'Playable mission not found.' });
    return;
  }

  if (mission.skill_slug === 'python') {
    const pyResult = await runPythonIsolated({ code });
    res.json({
      skillSlug: 'python',
      supported: pyResult.supported,
      unsupportedReason: pyResult.unsupportedReason,
      success: pyResult.success,
      error: pyResult.error,
      errorLine: pyResult.errorLine,
      output: pyResult.output.join('\n'),
      steps: pyResult.steps,
      truncated: pyResult.truncated,
    });
    return;
  }

  const testCase = testRows.find((r) => Boolean(r.is_what_if) === isWhatIf);
  const schemaSql =
    (testCase?.schema_sql as string | undefined) ??
    (fallback?.skillSlug === 'sql'
      ? isWhatIf
        ? fallback.whatIfSchemaSql
        : fallback.schemaSql
      : (mission.schema_sql as string) ?? '');

  const sqlResult = await executeReadOnlySql(schemaSql, code);
  res.json({
    skillSlug: 'sql',
    supported: true,
    success: sqlResult.success,
    error: sqlResult.error,
    columns: sqlResult.columns,
    rows: sqlResult.rows,
  });
});

router.post('/submit', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid mission submission payload.' });
    return;
  }

  const admin = getSupabaseAdmin()!;
  const { missionId, code, isWhatIf, whatIfPrediction, hintsUsed } = parsed.data;
  const { mission, testRows, fallback } = await loadMissionMetaAndTests(missionId);

  if (!mission || mission.coming_soon) {
    res.status(404).json({ error: 'Playable mission not found.' });
    return;
  }

  const skillSlug = mission.skill_slug as 'python' | 'sql';
  const conceptSlug = mission.concept_slug as string;
  const testRow = testRows.find((r) => Boolean(r.is_what_if) === isWhatIf);

  let passed = false;
  let outputText = '';
  let errorMessage: string | undefined;
  let errorLine: number | undefined;
  let expectedSummary = '';
  let predictionCorrect: boolean | undefined;

  if (skillSlug === 'python') {
    const pyFallback = fallback?.skillSlug === 'python' ? fallback : undefined;
    const harness =
      (testRow?.harness_code as string | undefined) ??
      (isWhatIf ? pyFallback?.whatIfHarness : pyFallback?.standardHarness) ??
      '';
    const expected =
      (testRow?.expected_output as string | undefined) ??
      (isWhatIf ? pyFallback?.whatIfExpectedOutput : pyFallback?.standardExpectedOutput) ??
      '';
    const expectedPred =
      (testRow?.expected_prediction as string | undefined) ?? pyFallback?.whatIfExpectedPrediction;

    if (isWhatIf && whatIfPrediction && expectedPred) {
      predictionCorrect = whatIfPrediction === expectedPred;
    }

    expectedSummary = expected.replace('__VERIFY__: ', '');
    const pyRes = await runPythonIsolated({ code, harnessCode: harness });

    if (!pyRes.supported) {
      errorMessage = pyRes.unsupportedReason ?? 'Unsupported Python construct.';
      errorLine = pyRes.errorLine;
      outputText = pyRes.output.join('\n');
    } else if (!pyRes.success) {
      errorMessage = pyRes.error ?? 'Runtime error';
      errorLine = pyRes.errorLine;
      outputText = pyRes.output.join('\n');
    } else {
      const verifyLine = [...pyRes.output].reverse().find((l) => l.startsWith('__VERIFY__:'));
      const cleanOut = pyRes.output.filter((l) => !l.startsWith('__VERIFY__:')).join('\n');
      passed = verifyLine?.trim() === expected.trim();
      outputText = verifyLine
        ? `${cleanOut ? cleanOut + '\n' : ''}Result: ${verifyLine.replace('__VERIFY__: ', '')}`
        : cleanOut;
    }
  } else {
    const sqlFallback = fallback?.skillSlug === 'sql' ? fallback : undefined;
    const schemaSql =
      (testRow?.schema_sql as string | undefined) ??
      (isWhatIf ? sqlFallback?.whatIfSchemaSql : sqlFallback?.schemaSql) ??
      (mission.schema_sql as string) ??
      '';
    const expectedCols =
      (testRow?.expected_columns as string[] | undefined) ??
      (isWhatIf ? sqlFallback?.whatIfExpectedColumns : sqlFallback?.standardExpectedColumns) ??
      [];
    const expectedRows =
      (testRow?.expected_rows as unknown[][] | undefined) ??
      (isWhatIf ? sqlFallback?.whatIfExpectedRows : sqlFallback?.standardExpectedRows) ??
      [];
    const expectedPred =
      (testRow?.expected_prediction as string | undefined) ?? sqlFallback?.whatIfExpectedPrediction;

    if (isWhatIf && whatIfPrediction && expectedPred) {
      predictionCorrect = whatIfPrediction === expectedPred;
    }

    expectedSummary = JSON.stringify({ columns: expectedCols, rows: expectedRows });
    const sqlRes = await executeReadOnlySql(schemaSql, code);
    if (!sqlRes.success) {
      errorMessage = sqlRes.error ?? 'SQL error';
    } else {
      const colsMatch =
        sqlRes.columns.length === expectedCols.length &&
        sqlRes.columns.every((c, i) => c.toLowerCase() === expectedCols[i].toLowerCase());
      const rowsMatch = JSON.stringify(sqlRes.rows) === JSON.stringify(expectedRows);
      passed = colsMatch && rowsMatch;
      outputText = JSON.stringify({ columns: sqlRes.columns, rows: sqlRes.rows });
    }
  }

  const mistakeAnalysis = analyzeMistake({
    language: skillSlug,
    code,
    expected: expectedSummary,
    actual: outputText,
    errorMessage,
    concept: conceptSlug,
    isCorrect: passed,
    isWhatIf,
  });

  const aiFeedback = await generateMentorFeedbackWithFallback({
    skillSlug,
    conceptSlug,
    missionTitle: mission.title as string,
    objective: mission.objective as string,
    code,
    errorMessage,
    actualOutput: outputText,
    isCorrect: passed,
    mistakeCategory: mistakeAnalysis?.category,
    hintsUsed,
  });

  // Persist attempt
  const { data: attempt } = await admin
    .from('mission_attempts')
    .insert({
      user_id: req.userId!,
      mission_id: missionId,
      skill_slug: skillSlug,
      concept_slug: conceptSlug,
      code,
      passed,
      is_what_if: isWhatIf,
      what_if_prediction: whatIfPrediction ?? null,
      what_if_prediction_correct: predictionCorrect ?? null,
      output: outputText,
      error_message: errorMessage ?? null,
      hints_used: hintsUsed,
      mistake_analysis: mistakeAnalysis ?? null,
    })
    .select()
    .single();

  // Persist feedback
  if (attempt) {
    await admin.from('feedback').insert({
      user_id: req.userId!,
      attempt_id: attempt.id,
      mission_id: missionId,
      source: aiFeedback.source,
      is_fallback: aiFeedback.isFallback,
      feedback_text: aiFeedback.message,
      follow_up_question: aiFeedback.followUpQuestion ?? null,
    });
  }

  // Check and award badges based on real completed attempts
  const awardedBadges: string[] = [];
  if (passed) {
    const { data: allPassed } = await admin
      .from('mission_attempts')
      .select('mission_id, skill_slug, concept_slug, is_what_if')
      .eq('user_id', req.userId!)
      .eq('passed', true);

    const { data: allFailed } = await admin
      .from('mission_attempts')
      .select('mission_id')
      .eq('user_id', req.userId!)
      .eq('mission_id', missionId)
      .eq('passed', false);

    const uniqueMissions = new Set((allPassed ?? []).map((a) => a.mission_id));
    const toAward = new Set<string>(['first-mission']);
    if (skillSlug === 'python' && conceptSlug === 'loops') toAward.add('loop-explorer');
    if (skillSlug === 'sql') toAward.add('sql-navigator');
    if (isWhatIf) toAward.add('what-if-challenger');
    if ((allFailed?.length ?? 0) > 0) toAward.add('debug-detective');
    if (uniqueMissions.size >= 5) toAward.add('galaxy-builder');

    for (const slug of toAward) {
      await admin
        .from('user_achievements')
        .upsert({ user_id: req.userId!, achievement_slug: slug }, { onConflict: 'user_id,achievement_slug' });
      awardedBadges.push(slug);
    }
  }

  res.json({
    attemptId: attempt?.id,
    passed,
    output: outputText,
    errorMessage,
    errorLine,
    predictionCorrect,
    mistakeAnalysis,
    feedback: aiFeedback,
    awardedBadges,
  });
});

const robotSubmitSchema = z.object({
  missionId: z.string().min(1).max(80),
  code: z.string().min(1).max(10000),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

router.post('/robot/submit', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = robotSubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid robot submission payload.' });
    return;
  }
  const admin = getSupabaseAdmin()!;
  const scenarios = ROBOT_MISSION_HIDDEN_SCENARIOS[parsed.data.missionId];
  if (!scenarios) {
    res.status(404).json({ error: 'Robot mission not found.' });
    return;
  }
  const evaluation = await evaluateRobotIsolated(parsed.data.code, scenarios);
  const firstFail = evaluation.results.find((r) => !r.passed);
  const mistakeAnalysis = analyzeMistake({
    language: 'python',
    code: parsed.data.code,
    actual: firstFail?.summary,
    errorMessage: firstFail?.error ?? firstFail?.finalState.collisionReason ?? undefined,
    concept: 'robotics',
    isCorrect: evaluation.passedAll,
  });
  const feedback = await generateMentorFeedbackWithFallback({
    skillSlug: 'python',
    conceptSlug: 'loops',
    missionTitle: parsed.data.missionId,
    code: parsed.data.code,
    errorMessage: firstFail?.error ?? undefined,
    isCorrect: evaluation.passedAll,
    hintsUsed: parsed.data.hintsUsed,
  });

  await admin.from('mission_attempts').insert({
    user_id: req.userId!,
    mission_id: parsed.data.missionId,
    skill_slug: 'python',
    concept_slug: 'loops',
    code: parsed.data.code,
    passed: evaluation.passedAll,
    is_what_if: false,
    output: evaluation.results.map((r) => `${r.label}: ${r.summary}`).join('\n'),
    error_message: firstFail?.error ?? firstFail?.finalState.collisionReason ?? null,
    hints_used: parsed.data.hintsUsed,
    mistake_analysis: mistakeAnalysis ?? null,
  });

  if (evaluation.passedAll) {
    await admin
      .from('user_achievements')
      .upsert(
        { user_id: req.userId!, achievement_slug: 'first-mission' },
        { onConflict: 'user_id,achievement_slug' }
      );
  }

  res.json({
    passed: evaluation.passedAll,
    testResults: evaluation.results.map((r) => ({
      id: r.scenarioId,
      label: r.label,
      passed: r.passed,
      summary: r.summary,
      errorLine: r.errorLine,
    })),
    errorMessage: firstFail?.error ?? firstFail?.finalState.collisionReason ?? undefined,
    errorLine: firstFail?.errorLine ?? firstFail?.finalState.collisionLine ?? undefined,
    mistakeAnalysis,
    feedback,
  });
});

const bugSubmitSchema = z.object({
  bugId: z.string().min(1).max(80),
  code: z.string().min(1).max(10000),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

router.post('/bugs/submit', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = bugSubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid bug detective payload.' });
    return;
  }
  const suite = BUG_DETECTIVE_SUITES[parsed.data.bugId];
  if (!suite) {
    res.status(404).json({ error: 'Bug challenge not found.' });
    return;
  }
  let passed = false;
  let errorMessage: string | undefined;
  let errorLine: number | undefined;
  let outputText = '';
  let testResults: Array<{ id: string; label: string; passed: boolean; summary: string; errorLine?: number }> = [];

  if (suite.mode === 'robot' && suite.robotScenarios) {
    const evalRes = await evaluateRobotIsolated(parsed.data.code, suite.robotScenarios);
    passed = evalRes.passedAll;
    const f = evalRes.results.find((r) => !r.passed);
    errorMessage = f?.error ?? f?.finalState.collisionReason ?? undefined;
    errorLine = f?.errorLine ?? f?.finalState.collisionLine ?? undefined;
    outputText = evalRes.results.map((r) => `${r.label}: ${r.summary}`).join('\n');
    testResults = evalRes.results.map((r) => ({ id: r.scenarioId, label: r.label, passed: r.passed, summary: r.summary, errorLine: r.errorLine }));
  } else if (suite.mode === 'python' && suite.pythonHarness && suite.pythonExpected) {
    const pyRes = await runPythonIsolated({ code: parsed.data.code, harnessCode: suite.pythonHarness });
    if (!pyRes.supported || !pyRes.success) {
      errorMessage = pyRes.unsupportedReason ?? pyRes.error;
      errorLine = pyRes.errorLine;
    } else {
      const verifyLine = [...pyRes.output].reverse().find((l) => l.startsWith('__VERIFY__:'));
      passed = verifyLine?.trim() === suite.pythonExpected.trim();
      outputText = verifyLine ? verifyLine.replace('__VERIFY__: ', 'Result: ') : pyRes.output.join('\n');
    }
    testResults = [{ id: suite.bugId, label: 'Bug Fix Verification', passed, summary: passed ? 'Fixed!' : errorMessage || 'Output differs from expected.', errorLine }];
  } else if (suite.mode === 'sql' && suite.sqlSchema && suite.sqlExpectedCols && suite.sqlExpectedRows) {
    const sqlRes = await executeReadOnlySql(suite.sqlSchema, parsed.data.code);
    if (!sqlRes.success) errorMessage = sqlRes.error;
    else {
      const colsOk =
        sqlRes.columns.length === suite.sqlExpectedCols.length &&
        sqlRes.columns.every((c, i) => c.toLowerCase() === suite.sqlExpectedCols![i].toLowerCase());
      passed = colsOk && JSON.stringify(sqlRes.rows) === JSON.stringify(suite.sqlExpectedRows);
      outputText = JSON.stringify({ columns: sqlRes.columns, rows: sqlRes.rows });
    }
    testResults = [{ id: suite.bugId, label: 'SQL Bug Verification', passed, summary: passed ? 'Query fixed!' : errorMessage || 'Rows do not match expected.' }];
  }

  const admin = getSupabaseAdmin()!;
  const mistakeAnalysis = analyzeMistake({
    language: suite.mode === 'sql' ? 'sql' : 'python',
    code: parsed.data.code,
    actual: outputText,
    errorMessage,
    concept: suite.conceptSlug,
    isCorrect: passed,
  });

  await admin.from('mission_attempts').insert({
    user_id: req.userId!,
    mission_id: parsed.data.bugId,
    skill_slug: suite.mode === 'sql' ? 'sql' : 'python',
    concept_slug: suite.conceptSlug,
    code: parsed.data.code,
    passed,
    is_what_if: false,
    output: outputText,
    error_message: errorMessage ?? null,
    hints_used: parsed.data.hintsUsed,
    mistake_analysis: mistakeAnalysis ?? null,
  });

  if (passed) {
    await admin
      .from('user_achievements')
      .upsert(
        { user_id: req.userId!, achievement_slug: 'debug-detective' },
        { onConflict: 'user_id,achievement_slug' }
      );
  }

  res.json({ passed, output: outputText, errorMessage, errorLine, testResults, mistakeAnalysis });
});

export default router;
