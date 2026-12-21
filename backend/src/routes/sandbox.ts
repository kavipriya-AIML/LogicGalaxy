import { Router } from 'express';
import { z } from 'zod';
import {
  QUESTION_ANSWER_KEYS,
  MISSION_TEST_SUITES,
  ROBOT_MISSION_HIDDEN_SCENARIOS,
  BUG_DETECTIVE_SUITES,
} from '../data/authoritativeContent.js';
import { evaluateRobotIsolated, runPythonIsolated } from '../engines/pythonRunner.js';
import { executeReadOnlySql } from '../engines/sqlEngine.js';
import { analyzeMistake, type MistakeDomainLanguage } from '../../../shared/mistakeDetective.js';
import { gradeScenarioAnswer } from '../../../shared/scenarioGrader.js';
import { generateMentorFeedbackWithFallback } from '../ai/index.js';
import { generateValidatedScenario } from '../ai/scenarioGenerator.js';

const SANDBOX_MISSION_META: Record<string, { title: string; conceptSlug: string; objective: string }> = {
  'py-m1': { title: 'Count Working Energy Cells', conceptSlug: 'loops', objective: 'Return how many cells have charge > 0.' },
  'py-m2': { title: 'Shield Temperature Alert', conceptSlug: 'conditionals', objective: 'Return CRITICAL (>=90), WARNING (>=70), or NORMAL.' },
  'py-m3': { title: 'Average Beacon Signal', conceptSlug: 'variables', objective: 'Return average signal rounded to 2 decimals.' },
  'py-m4': { title: 'Cargo Manifest Priority Filter', conceptSlug: 'lists', objective: 'Return list of weights >= 50 preserving order.' },
  'py-m5': { title: 'Safe Fuel Allocation', conceptSlug: 'error-handling', objective: 'Divide fuel safely, returning 0 on <= 0 thrusters or negative fuel.' },
  'sql-m1': { title: 'Find Missing Spaceship Tickets', conceptSlug: 'null-handling', objective: 'Select id, name, cabin where ticket_code is NULL.' },
  'sql-m2': { title: 'Active Thruster Diagnostics', conceptSlug: 'select-filtering', objective: 'Select bay_code, power_level where status = ONLINE and power_level >= 80.' },
  'sql-m3': { title: 'Fastest Rescue Shuttles', conceptSlug: 'sorting-limits', objective: 'Select top 3 ready shuttles ordered by max_speed DESC.' },
  'sql-m4': { title: 'Supply Depot Totals', conceptSlug: 'aggregations', objective: 'Group supplies by category and sum quantity as total_qty.' },
  'sql-m5': { title: 'Crew & Spacecraft Roster', conceptSlug: 'joins', objective: 'Join crew with spacecraft to return crew_name, ship_name.' },
};

const router = Router();

const gradeQuestionSchema = z.object({
  questionId: z.string().min(1).max(100),
  submittedAnswer: z.string().min(1).max(4000),
  conceptSlug: z.string().max(80).optional(),
  skillSlug: z.string().max(80).optional(),
});

const gradeMissionSchema = z.object({
  missionId: z.string().min(1).max(80),
  code: z.string().min(1).max(10000),
  isWhatIf: z.boolean().default(false),
  whatIfPrediction: z.string().max(500).optional(),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

const mentorSchema = z.object({
  skillSlug: z.string().min(1).max(80),
  conceptSlug: z.string().max(80).optional(),
  missionTitle: z.string().max(160).optional(),
  objective: z.string().max(500).optional(),
  code: z.string().max(6000).optional(),
  errorMessage: z.string().max(600).optional(),
  actualOutput: z.string().max(1000).optional(),
  isCorrect: z.boolean().optional(),
  studentQuestion: z.string().max(600).optional(),
  hintsUsed: z.number().int().min(0).max(10).optional(),
});

function mistakeLangForSkill(skillSlug?: string): MistakeDomainLanguage {
  if (skillSlug === 'quantitative-aptitude') return 'aptitude';
  if (skillSlug === 'communication') return 'communication';
  if (skillSlug === 'logical-reasoning' || skillSlug === 'problem-solving') return 'logic';
  if (skillSlug === 'teamwork') return 'teamwork';
  if (skillSlug === 'leadership') return 'leadership';
  return 'multiple_choice';
}

// Grade a single question in Local Sandbox Mode without ever sending answer keys to the browser bundle
router.post('/assessments/grade', (req, res) => {
  const parsed = gradeQuestionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid sandbox assessment payload.' });
    return;
  }

  const { questionId, submittedAnswer, conceptSlug, skillSlug } = parsed.data;
  const key = QUESTION_ANSWER_KEYS[questionId];
  if (!key) {
    res.status(404).json({ error: 'Question not found.' });
    return;
  }

  const graded = gradeScenarioAnswer(submittedAnswer, key);
  const mistakeAnalysis = analyzeMistake({
    language: mistakeLangForSkill(skillSlug),
    actual: submittedAnswer,
    expected: graded.correctSummary,
    concept: conceptSlug,
    isCorrect: graded.isCorrect,
  });

  res.json({
    isCorrect: graded.isCorrect,
    scorePct: graded.scorePct,
    correctOption: graded.correctSummary,
    explanation: graded.explanation,
    rubricBreakdown: graded.rubricBreakdown,
    uncertaintyNote: graded.uncertaintyNote,
    mistakeAnalysis,
  });
});

// Grade a mission submission on the server in Local Sandbox Mode (never sends hidden tests to the client)
router.post('/missions/grade', async (req, res) => {
  const parsed = gradeMissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid sandbox mission payload.' });
    return;
  }

  const { missionId, code, isWhatIf, whatIfPrediction, hintsUsed } = parsed.data;
  const suite = MISSION_TEST_SUITES[missionId];
  const missionMeta = SANDBOX_MISSION_META[missionId];
  if (!suite || !missionMeta) {
    res.status(404).json({ error: 'Playable mission not found.' });
    return;
  }

  const skillSlug = suite.skillSlug;
  const conceptSlug = missionMeta.conceptSlug;
  const predictionCorrect =
    isWhatIf && whatIfPrediction
      ? whatIfPrediction === suite.whatIfExpectedPrediction
      : undefined;

  let passed = false;
  let outputText = '';
  let errorMessage: string | undefined;
  let errorLine: number | undefined;
  let internalExpected = '';

  if (suite.skillSlug === 'python') {
    const harness = isWhatIf ? suite.whatIfHarness : suite.standardHarness;
    const expected = isWhatIf ? suite.whatIfExpectedOutput : suite.standardExpectedOutput;
    internalExpected = expected.replace('__VERIFY__: ', '');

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
    const schemaSql = isWhatIf ? suite.whatIfSchemaSql : suite.schemaSql;
    const expectedCols = isWhatIf ? suite.whatIfExpectedColumns : suite.standardExpectedColumns;
    const expectedRows = isWhatIf ? suite.whatIfExpectedRows : suite.standardExpectedRows;
    internalExpected = JSON.stringify({ columns: expectedCols, rows: expectedRows });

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
    expected: passed ? internalExpected : undefined,
    actual: outputText,
    errorMessage,
    concept: conceptSlug,
    isCorrect: passed,
    isWhatIf,
  });

  const feedback = await generateMentorFeedbackWithFallback({
    skillSlug,
    conceptSlug,
    missionTitle: missionMeta.title,
    objective: missionMeta.objective,
    code,
    errorMessage,
    actualOutput: outputText,
    isCorrect: passed,
    mistakeCategory: mistakeAnalysis?.category,
    hintsUsed,
  });

  res.json({
    passed,
    output: outputText,
    errorMessage,
    errorLine,
    predictionCorrect,
    mistakeAnalysis,
    feedback,
  });
});

// AI mentor endpoint for Local Sandbox Mode (uses server-side AI provider or labeled fallback)
router.post('/ai/mentor', async (req, res) => {
  const parsed = mentorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid AI mentor request payload.' });
    return;
  }
  const result = await generateMentorFeedbackWithFallback(parsed.data);
  res.json(result);
});

const robotGradeSchema = z.object({
  missionId: z.string().min(1).max(80),
  code: z.string().min(1).max(10000),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

router.post('/robot/grade', async (req, res) => {
  const parsed = robotGradeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid robot mission payload.' });
    return;
  }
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

const bugGradeSchema = z.object({
  bugId: z.string().min(1).max(80),
  code: z.string().min(1).max(10000),
  hintsUsed: z.number().int().min(0).max(3).default(0),
});

router.post('/bugs/grade', async (req, res) => {
  const parsed = bugGradeSchema.safeParse(req.body);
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
    testResults = evalRes.results.map((r) => ({
      id: r.scenarioId,
      label: r.label,
      passed: r.passed,
      summary: r.summary,
      errorLine: r.errorLine,
    }));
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
    testResults = [
      {
        id: suite.bugId,
        label: 'Bug Fix Verification',
        passed,
        summary: passed ? 'Fixed! Function produced the expected output.' : errorMessage || 'Output still differs from expected.',
        errorLine,
      },
    ];
  } else if (suite.mode === 'sql' && suite.sqlSchema && suite.sqlExpectedCols && suite.sqlExpectedRows) {
    const sqlRes = await executeReadOnlySql(suite.sqlSchema, parsed.data.code);
    if (!sqlRes.success) {
      errorMessage = sqlRes.error;
    } else {
      const colsOk =
        sqlRes.columns.length === suite.sqlExpectedCols.length &&
        sqlRes.columns.every((c, i) => c.toLowerCase() === suite.sqlExpectedCols![i].toLowerCase());
      const rowsOk = JSON.stringify(sqlRes.rows) === JSON.stringify(suite.sqlExpectedRows);
      passed = colsOk && rowsOk;
      outputText = JSON.stringify({ columns: sqlRes.columns, rows: sqlRes.rows });
    }
    testResults = [
      {
        id: suite.bugId,
        label: 'SQL Bug Verification',
        passed,
        summary: passed ? 'Query returns the exact missing-ticket rows!' : errorMessage || 'Query rows/columns do not match expected result.',
      },
    ];
  }

  const mistakeAnalysis = analyzeMistake({
    language: suite.mode === 'sql' ? 'sql' : 'python',
    code: parsed.data.code,
    actual: outputText,
    errorMessage,
    concept: suite.conceptSlug,
    isCorrect: passed,
  });

  res.json({
    passed,
    output: outputText,
    errorMessage,
    errorLine,
    testResults,
    mistakeAnalysis,
  });
});

const generateScenarioSchema = z.object({
  skillSlug: z.string().min(1).max(80),
  conceptSlug: z.string().min(1).max(80),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  scenarioType: z
    .enum(['scenario_mcq', 'numerical', 'short_written', 'situational_judgment'])
    .default('scenario_mcq'),
  studentLevel: z.string().max(40).optional(),
});

router.post('/ai/generate-scenario', async (req, res) => {
  const parsed = generateScenarioSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid scenario generation request.' });
    return;
  }
  const generated = await generateValidatedScenario(parsed.data);
  res.json(generated);
});

export default router;
