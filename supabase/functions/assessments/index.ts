import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function extractSessionId(token: string): string | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const norm = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { session_id?: string };
    return typeof payload.session_id === 'string' ? payload.session_id : null;
  } catch {
    return null;
  }
}

type Difficulty = 'easy' | 'medium' | 'hard';
type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'More Evidence Needed';
type AssessmentMode = 'initial' | 'adaptive' | 'practice' | 'mistakes';

interface PoolQuestion {
  id: string;
  skillSlug: string;
  conceptSlug: string;
  difficulty: Difficulty;
  scenario?: string;
  scenarioTitle?: string;
  prompt: string;
  codeSnippet?: string;
  questionType: string;
  options?: string[];
  orderingItems?: string[];
  numericUnit?: string;
  rubricCriteria?: string[];
  dataTable?: { headers: string[]; rows: Array<Array<string | number>> };
  stageLabel?: string;
  visualizationType?: string;
  visualizationData?: Record<string, unknown>;
  accessibleDescription?: string;
  reviewStatus?: string;
  hints: [string, string, string];
  isInitial: boolean;
  initialOrder?: number;
}

interface AnsweredRecord {
  questionId: string;
  conceptSlug: string;
  difficulty: Difficulty;
  isCorrect: boolean;
  hintsUsed: number;
  confidenceRating?: number;
}

const SUPPORTED_SLUGS = new Set([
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
]);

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

const WEIGHT: Record<Difficulty, number> = { easy: 1.0, medium: 1.5, hard: 2.0 };

function mapQuestionRow(q: Record<string, unknown>): PoolQuestion {
  const hintsRaw = Array.isArray(q.hints) ? q.hints : ['', '', ''];
  return {
    id: String(q.id),
    skillSlug: String(q.skill_slug),
    conceptSlug: String(q.concept_slug),
    difficulty: (q.difficulty as Difficulty) ?? 'easy',
    scenario: typeof q.scenario === 'string' ? q.scenario : undefined,
    scenarioTitle: typeof q.scenario_title === 'string' ? q.scenario_title : undefined,
    prompt: String(q.prompt),
    codeSnippet: typeof q.code_snippet === 'string' ? q.code_snippet : undefined,
    questionType: String(q.question_type),
    options: Array.isArray(q.options) ? (q.options as string[]) : undefined,
    orderingItems: Array.isArray(q.ordering_items) ? (q.ordering_items as string[]) : undefined,
    numericUnit: typeof q.numeric_unit === 'string' ? q.numeric_unit : undefined,
    rubricCriteria: Array.isArray(q.rubric_criteria) ? (q.rubric_criteria as string[]) : undefined,
    dataTable:
      q.data_table && typeof q.data_table === 'object'
        ? (q.data_table as { headers: string[]; rows: Array<Array<string | number>> })
        : undefined,
    stageLabel: typeof q.stage_label === 'string' ? q.stage_label : undefined,
    visualizationType: typeof q.visualization_type === 'string' ? q.visualization_type : undefined,
    visualizationData:
      q.visualization_data && typeof q.visualization_data === 'object'
        ? (q.visualization_data as Record<string, unknown>)
        : undefined,
    accessibleDescription:
      typeof q.accessible_description === 'string' ? q.accessible_description : undefined,
    reviewStatus: typeof q.review_status === 'string' ? q.review_status : 'reviewed',
    hints: [String(hintsRaw[0] ?? ''), String(hintsRaw[1] ?? ''), String(hintsRaw[2] ?? '')],
    isInitial: Boolean(q.is_initial),
    initialOrder: typeof q.initial_order === 'number' ? q.initial_order : undefined,
  };
}

function levelToRecommendedDifficulty(level: string | null | undefined): Difficulty {
  if (level === 'Advanced') return 'hard';
  if (level === 'Intermediate') return 'medium';
  return 'easy';
}

function selectAdaptiveQuestion(
  pool: PoolQuestion[],
  usedIds: Set<string>,
  answeredHistory: AnsweredRecord[],
  mode: AssessmentMode,
  startingDiff: Difficulty
): { question: PoolQuestion | null; reason: string; chosenDifficulty: Difficulty } {
  const remaining = pool.filter((q) => !usedIds.has(q.id));
  if (remaining.length === 0) {
    return {
      question: null,
      reason: 'All available questions in this mode have been answered.',
      chosenDifficulty: startingDiff,
    };
  }

  if (mode === 'initial') {
    const ordered = [...remaining].sort((a, b) => (a.initialOrder ?? 99) - (b.initialOrder ?? 99));
    const q = ordered[0];
    const stage = q.stageLabel ?? `Diagnostic ${usedIds.size + 1} of 5`;
    return {
      question: q,
      reason: `${stage}: ${q.conceptSlug.replace(/-/g, ' ')} (${q.difficulty === 'easy' ? 'Beginner' : q.difficulty === 'medium' ? 'Intermediate' : 'Advanced'})`,
      chosenDifficulty: q.difficulty,
    };
  }

  const last = answeredHistory[answeredHistory.length - 1];
  let targetDiff: Difficulty = startingDiff;
  let reason = `Starting practice at ${startingDiff === 'easy' ? 'Beginner' : startingDiff === 'medium' ? 'Intermediate' : 'Advanced'} difficulty based on your current estimate.`;

  if (last) {
    if (last.isCorrect && last.hintsUsed === 0) {
      targetDiff = last.difficulty === 'easy' ? 'medium' : 'hard';
      reason = `Previous answer was correct without hints — stepping up to ${targetDiff === 'easy' ? 'Beginner' : targetDiff === 'medium' ? 'Intermediate' : 'Advanced'} difficulty.`;
    } else if (last.isCorrect && last.hintsUsed > 0) {
      targetDiff = last.difficulty;
      reason = `Solved with ${last.hintsUsed} hint(s) — reinforcing at ${targetDiff === 'easy' ? 'Beginner' : targetDiff === 'medium' ? 'Intermediate' : 'Advanced'} difficulty.`;
    } else {
      targetDiff = last.difficulty === 'hard' ? 'medium' : 'easy';
      reason = `Let's strengthen "${last.conceptSlug.replace(/-/g, ' ')}" with a targeted ${targetDiff === 'easy' ? 'Beginner' : 'Intermediate'} follow-up scenario.`;
    }
  }

  const conceptCounts = new Map<string, number>();
  for (const a of answeredHistory) conceptCounts.set(a.conceptSlug, (conceptCounts.get(a.conceptSlug) ?? 0) + 1);

  const ranked = [...remaining].sort((a, b) => {
    const dA = a.difficulty === targetDiff ? 0 : 1;
    const dB = b.difficulty === targetDiff ? 0 : 1;
    if (dA !== dB) return dA - dB;
    return (conceptCounts.get(a.conceptSlug) ?? 0) - (conceptCounts.get(b.conceptSlug) ?? 0);
  });

  const picked = ranked[0];
  return { question: picked, reason, chosenDifficulty: picked.difficulty };
}

function estimateSkillLevel(answered: AnsweredRecord[]) {
  const byConcept: Record<string, { conceptSlug: string; correct: number; total: number; status: string }> = {};
  let earned = 0;
  let possible = 0;

  for (const a of answered) {
    const w = WEIGHT[a.difficulty] ?? 1;
    possible += w;
    if (a.isCorrect) earned += w * Math.max(0.55, 1 - a.hintsUsed * 0.15);
    if (!byConcept[a.conceptSlug]) {
      byConcept[a.conceptSlug] = { conceptSlug: a.conceptSlug, correct: 0, total: 0, status: 'Needs practice' };
    }
    byConcept[a.conceptSlug].total += 1;
    if (a.isCorrect) byConcept[a.conceptSlug].correct += 1;
  }

  for (const c of Object.values(byConcept)) {
    const ratio = c.total > 0 ? c.correct / c.total : 0;
    c.status = c.total === 0 ? 'More evidence needed' : ratio >= 0.7 ? 'Demonstrated' : 'Needs practice';
  }

  const score = possible > 0 ? Math.round((earned / possible) * 100) : 0;
  let level: SkillLevel = 'More Evidence Needed';
  if (answered.length >= 3) {
    if (score >= 80 && answered.some((a) => a.difficulty !== 'easy' && a.isCorrect)) {
      level = 'Advanced';
    } else if (score >= 52) {
      level = 'Intermediate';
    } else {
      level = 'Beginner';
    }
  }

  const correctCount = answered.filter((a) => a.isCorrect).length;
  const explanation =
    answered.length < 3
      ? `Only ${answered.length} response(s) recorded so far. Complete at least 5 scenarios for a preliminary estimate.`
      : `Based on ${correctCount}/${answered.length} strong responses (weighted score ${score}% factoring in difficulty and hints used), your preliminary estimate is ${level}. Five questions provide a preliminary estimate only — continue practice to build stronger evidence.`;

  return { level, score, explanation, conceptBreakdown: byConcept };
}

function parseNumeric(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/,/g, '')
    .replace(/[₹$€£%]/g, '')
    .replace(/\s*(units?|hrs?|hours?|days?|mins?|minutes?|points?|items?|percent|pct|pulses|kits|tasks|km|m|kg|g|l|ml|s|sec|seconds?)\s*$/i, '')
    .trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function parseList(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      // fall through
    }
  }
  return trimmed.split('||').map((s) => s.trim()).filter(Boolean);
}

function gradeAnswer(submitted: string, qType: string, keyRow: Record<string, unknown>) {
  const correctOption = String(keyRow.correct_option ?? '');
  const explanation = String(keyRow.explanation ?? 'Answer evaluated.');
  const uncertaintyNote = typeof keyRow.uncertainty_note === 'string' ? keyRow.uncertainty_note : undefined;

  if (qType === 'numerical' && typeof keyRow.numeric_answer === 'number') {
    const num = parseNumeric(submitted);
    const tol = typeof keyRow.numeric_tolerance === 'number' ? keyRow.numeric_tolerance : 0.01;
    if (num === null) {
      return {
        isCorrect: false,
        scorePct: 0,
        correctSummary: correctOption,
        explanation: `Could not parse a number from "${submitted}". ${explanation}`,
      };
    }
    const ok = Math.abs(num - keyRow.numeric_answer) <= tol;
    return { isCorrect: ok, scorePct: ok ? 100 : 0, correctSummary: correctOption, explanation };
  }

  if (qType === 'multi_select' && Array.isArray(keyRow.correct_options)) {
    const expected = new Set((keyRow.correct_options as string[]).map((s) => s.trim().toLowerCase()));
    const chosen = new Set(parseList(submitted).map((s) => s.toLowerCase()));
    let hits = 0;
    let wrong = 0;
    for (const c of chosen) {
      if (expected.has(c)) hits++;
      else wrong++;
    }
    const ok = hits === expected.size && wrong === 0;
    const pct = expected.size > 0 ? Math.max(0, Math.round(((hits - wrong * 0.5) / expected.size) * 100)) : 0;
    return { isCorrect: ok, scorePct: ok ? 100 : pct, correctSummary: correctOption, explanation };
  }

  if (qType === 'ordering' && Array.isArray(keyRow.correct_order)) {
    const expected = (keyRow.correct_order as string[]).map((s) => s.trim().toLowerCase());
    const chosen = parseList(submitted).map((s) => s.toLowerCase());
    let matches = 0;
    for (let i = 0; i < expected.length; i++) {
      if (chosen[i] === expected[i]) matches++;
    }
    const ok = chosen.length === expected.length && matches === expected.length;
    const pct = expected.length > 0 ? Math.round((matches / expected.length) * 100) : 0;
    return { isCorrect: ok, scorePct: ok ? 100 : pct, correctSummary: correctOption, explanation };
  }

  if (qType === 'short_written' && Array.isArray(keyRow.rubric_json)) {
    const lower = submitted.toLowerCase();
    const criteria = keyRow.rubric_json as Array<{ label: string; keywords: string[]; weight: number }>;
    const breakdown = criteria.map((c) => {
      const matchedKeywords = (c.keywords ?? []).filter((kw) => lower.includes(kw.toLowerCase()));
      return {
        label: c.label,
        weight: c.weight,
        matched: matchedKeywords.length > 0,
        matchedKeywords,
      };
    });
    const totalWeight = criteria.reduce((s, c) => s + (c.weight ?? 1), 0);
    const earned = breakdown.reduce((s, b) => s + (b.matched ? b.weight : 0), 0);
    const pct = totalWeight > 0 ? Math.round((earned / totalWeight) * 100) : 0;
    const ok = pct >= 65;
    return {
      isCorrect: ok,
      scorePct: pct,
      correctSummary: correctOption,
      explanation,
      rubricBreakdown: breakdown,
      uncertaintyNote:
        uncertaintyNote ??
        'Written responses are evaluated with keyword rubric signals; nuanced phrasing may warrant mentor review.',
    };
  }

  const ok = submitted.trim().toLowerCase() === correctOption.trim().toLowerCase();
  return { isCorrect: ok, scorePct: ok ? 100 : 0, correctSummary: correctOption, explanation, uncertaintyNote };
}

function mdSplitList(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      // fall through
    }
  }
  return trimmed.split('||').map((s) => s.trim()).filter(Boolean);
}

function mdTruncate(text: string, max = 110): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned;
}

function mdCleanNum(raw: string): number {
  return Number(raw.replace(/,/g, '').replace(/[₹$€£%]/g, '').trim());
}

function mdCalibration(
  analysis: {
    category: string;
    confidence: 'low' | 'medium';
    explanation: string;
    evidence: string;
    followUpQuestion?: string;
  },
  confidenceRating?: number,
  hintsUsed?: number
) {
  const notes: string[] = [];
  if (typeof confidenceRating === 'number' && confidenceRating >= 4) {
    notes.push(
      `High-confidence miss (${confidenceRating}/5) — an intuitive distractor likely felt right at first glance.`
    );
  }
  if (typeof hintsUsed === 'number' && hintsUsed > 0) {
    notes.push(`Hint(s) viewed before submitting: ${hintsUsed}.`);
  }
  if (notes.length === 0) return analysis;
  return { ...analysis, evidence: `${analysis.evidence} ${notes.join(' ')}` };
}

function mdScenarioNumbers(text: string): number[] {
  const matches = text.match(/-?\d[\d,]*(?:\.\d+)?/g) ?? [];
  const nums: number[] = [];
  for (const m of matches) {
    const n = Number(m.replace(/,/g, ''));
    if (Number.isFinite(n) && n !== 0) nums.push(n);
  }
  return nums;
}

function mdOppositeDirection(actual: string, expected: string): string | null {
  const pairs: Array<[RegExp, RegExp, string, string]> = [
    [/\bnorth\b/i, /\bsouth\b/i, 'North', 'South'],
    [/\bsouth\b/i, /\bnorth\b/i, 'South', 'North'],
    [/\beast\b/i, /\bwest\b/i, 'East', 'West'],
    [/\bwest\b/i, /\beast\b/i, 'West', 'East'],
    [/\bclockwise\b/i, /\bcounter-?clockwise|anti-?clockwise\b/i, 'clockwise', 'counter-clockwise'],
    [/\bleft\b/i, /\bright\b/i, 'left', 'right'],
    [/\bright\b/i, /\bleft\b/i, 'right', 'left'],
  ];
  for (const [rA, rE, labelA, labelE] of pairs) {
    if (rA.test(actual) && rE.test(expected)) {
      return `Your choice points "${labelA}" while the target points "${labelE}" — a sign, left/right turn, or compass axis likely flipped mid-trace.`;
    }
  }
  return null;
}

function classifyMistake(params: {
  skillSlug: string;
  conceptSlug: string;
  questionType: string;
  scenario?: string;
  prompt?: string;
  codeSnippet?: string;
  actual: string;
  expected: string;
  isCorrect: boolean;
  correctOrder?: string[];
  correctOptions?: string[];
  partialOptions?: string[];
  numericAnswer?: number;
  rubricBreakdown?: Array<{ label: string; matched: boolean }>;
  reasoningSteps?: string[];
  hintsUsed?: number;
  confidenceRating?: number;
}) {
  if (params.isCorrect) return null;

  const actual = params.actual.trim();
  const expected = params.expected.trim();
  const concept = params.conceptSlug.replace(/-/g, ' ');
  const qType = params.questionType;
  const skill = params.skillSlug;
  const code = params.codeSnippet ?? '';
  const stepHint =
    Array.isArray(params.reasoningSteps) && params.reasoningSteps[0]
      ? String(params.reasoningSteps[0]).trim()
      : null;
  const cal = (a: {
    category: string;
    confidence: 'low' | 'medium';
    explanation: string;
    evidence: string;
    followUpQuestion?: string;
  }) => mdCalibration(a, params.confidenceRating, params.hintsUsed);

  // 1. Ordering analysis
  if (
    qType === 'ordering' ||
    (actual.includes('||') && (expected.includes('||') || (params.correctOrder?.length ?? 0) > 1))
  ) {
    const chosen = mdSplitList(actual);
    const expList =
      Array.isArray(params.correctOrder) && params.correctOrder.length > 0
        ? params.correctOrder.map((x) => String(x).trim())
        : mdSplitList(expected);
    if (chosen.length >= 2 && expList.length >= 2) {
      const cLow = chosen.map((s) => s.toLowerCase());
      const eLow = expList.map((s) => s.toLowerCase());
      const isReverse =
        cLow.length === eLow.length && cLow.every((item, i) => item === eLow[eLow.length - 1 - i]);
      if (isReverse) {
        return cal({
          category: 'Reversed order',
          confidence: 'medium',
          explanation:
            'You likely read the constraints or sequence direction in reverse — your entire arrangement is the exact mirror image of the required order.',
          evidence: `Your order "${chosen.join(' → ')}" is the exact reverse of "${expList.join(' → ')}".`,
          followUpQuestion: 'Which item must come FIRST according to the starting rule?',
        });
      }
      let matches = 0;
      for (let i = 0; i < Math.min(cLow.length, eLow.length); i++) {
        if (cLow[i] === eLow[i]) matches++;
      }
      const posMap = new Map<string, number>();
      eLow.forEach((it, idx) => posMap.set(it, idx));
      let brokenEarly = '';
      let brokenLate = '';
      for (let i = 0; i < chosen.length && !brokenEarly; i++) {
        const pi = posMap.get(cLow[i]);
        if (pi === undefined) continue;
        for (let j = i + 1; j < chosen.length; j++) {
          const pj = posMap.get(cLow[j]);
          if (pj !== undefined && pi > pj) {
            brokenEarly = chosen[i];
            brokenLate = chosen[j];
            break;
          }
        }
      }
      if (cLow.length === eLow.length && matches === eLow.length - 2) {
        for (let i = 0; i < cLow.length - 1; i++) {
          if (cLow[i] === eLow[i + 1] && cLow[i + 1] === eLow[i]) {
            return cal({
              category: 'Missing constraint',
              confidence: 'medium',
              explanation: `Almost right — ${matches}/${expList.length} positions matched, and only "${chosen[i]}" and "${chosen[i + 1]}" were swapped. You likely overlooked the single rule tying those two adjacent items together.`,
              evidence: `You placed "${chosen[i]}" before "${chosen[i + 1]}", whereas the constraints require "${chosen[i + 1]}" before "${chosen[i]}".`,
              followUpQuestion: `Which condition in the scenario directly orders "${chosen[i + 1]}" and "${chosen[i]}"?`,
            });
          }
        }
      }
      if (brokenEarly && brokenLate) {
        return cal({
          category: 'Missing constraint',
          confidence: 'medium',
          explanation: `You likely applied most clues correctly (${matches}/${expList.length} slots matched) but missed the constraint linking "${brokenLate}" and "${brokenEarly}". Placing "${brokenEarly}" before "${brokenLate}" breaks the sequence.`,
          evidence: `In your order "${chosen.join(' → ')}", "${brokenEarly}" appears before "${brokenLate}", violating "${brokenLate}" → "${brokenEarly}".`,
          followUpQuestion: `Where must "${brokenLate}" sit so it still satisfies the rule with "${brokenEarly}"?`,
        });
      }
      return cal({
        category: 'Missing constraint',
        confidence: 'medium',
        explanation: `Only ${matches}/${expList.length} slots matched the required order, suggesting one anchor constraint shifted the rest of the arrangement.`,
        evidence: `Submitted order: "${chosen.join(' → ')}". Expected: "${expList.join(' → ')}".`,
        followUpQuestion: 'Try locking the most restricted item first, then place the remaining items around it.',
      });
    }
  }

  // 2. Multi-select analysis
  if (qType === 'multi_select' && Array.isArray(params.correctOptions) && params.correctOptions.length > 0) {
    const chosenRaw = mdSplitList(actual);
    const expRaw = params.correctOptions.map((s) => String(s));
    const expSet = new Set(expRaw.map((s) => s.trim().toLowerCase()));
    const chosenSet = new Set(chosenRaw.map((s) => s.trim().toLowerCase()));
    const missed = expRaw.filter((s) => !chosenSet.has(s.trim().toLowerCase()));
    const extras = chosenRaw.filter((s) => !expSet.has(s.trim().toLowerCase()));
    const hits = chosenRaw.filter((s) => expSet.has(s.trim().toLowerCase()));

    if (hits.length === 0 && extras.length > 0) {
      return cal({
        category: 'Inverted selection criteria',
        confidence: 'medium',
        explanation:
          'None of your selected options matched the required set — you may have selected items to avoid (or misread a "NOT / EXCEPT" condition) instead of the valid criteria.',
        evidence: `Selected "${mdTruncate(extras[0], 70)}"${extras.length > 1 ? ` (+${extras.length - 1} more)` : ''}, while all ${expRaw.length} target options were missed.`,
        followUpQuestion: 'Re-read the prompt: is it asking for actions to INCLUDE or actions to AVOID?',
      });
    }
    if (extras.length === 0 && missed.length > 0) {
      return cal({
        category: 'Incomplete selection',
        confidence: 'medium',
        explanation: `Good eye — everything you picked (${hits.length}/${expRaw.length}) is valid! You likely stopped early or treated "${mdTruncate(missed[0], 70)}" as optional when the scenario requires it too.`,
        evidence: `Correctly selected ${hits.length}/${expRaw.length}. Missed: "${mdTruncate(missed[0], 80)}"${missed.length > 1 ? ` (+${missed.length - 1} more)` : ''}.`,
        followUpQuestion: `Why would leaving out "${mdTruncate(missed[0], 60)}" create a gap in this scenario?`,
      });
    }
    if (missed.length === 0 && extras.length > 0) {
      return cal({
        category: 'Over-inclusive selection',
        confidence: 'medium',
        explanation: `You caught all ${expRaw.length} correct options, but also included "${mdTruncate(extras[0], 75)}" — which likely sounded plausible at a glance even though it violates a constraint.`,
        evidence: `Included extra distractor: "${mdTruncate(extras[0], 80)}"${extras.length > 1 ? ` (+${extras.length - 1} more)` : ''}.`,
        followUpQuestion: `What flaw or hidden risk makes "${mdTruncate(extras[0], 60)}" unsuitable here?`,
      });
    }
    return cal({
      category: 'Partial trade-off',
      confidence: 'medium',
      explanation: `You spotted ${hits.length}/${expRaw.length} valid options, but swapped in "${mdTruncate(extras[0] ?? 'an extra option', 65)}" instead of "${mdTruncate(missed[0] ?? 'a required option', 65)}".`,
      evidence: `Extra pick: "${mdTruncate(extras[0] ?? '', 65)}". Missed required pick: "${mdTruncate(missed[0] ?? '', 65)}".`,
      followUpQuestion: `Compare "${mdTruncate(extras[0] ?? '', 50)}" against "${mdTruncate(missed[0] ?? '', 50)}" — which directly solves the scenario's core goal?`,
    });
  }

  // 3. Numerical analysis
  if (qType === 'numerical') {
    const aNum = mdCleanNum(actual);
    const eNum =
      typeof params.numericAnswer === 'number' && Number.isFinite(params.numericAnswer)
        ? params.numericAnswer
        : mdCleanNum(expected);
    if (!Number.isFinite(aNum) && actual) {
      return cal({
        category: 'Incorrect units',
        confidence: 'medium',
        explanation:
          'Your response could not be read as a plain numeric value — extra text, words, or unit symbols may have obscured the result.',
        evidence: `Submitted value: "${mdTruncate(actual, 80)}".`,
        followUpQuestion: 'What exact number remains when you keep all quantities in the same unit?',
      });
    }
    if (Number.isFinite(aNum) && Number.isFinite(eNum)) {
      if (eNum !== 0 && Math.abs(aNum + eNum) <= Math.max(0.01, Math.abs(eNum) * 0.001)) {
        return cal({
          category: 'Sign inversion',
          confidence: 'medium',
          explanation:
            'Your magnitude is exact — only the positive/negative sign is flipped! You likely subtracted in reverse order or dropped a minus sign.',
          evidence: `Submitted ${aNum} vs expected ${eNum} (exact opposite sign).`,
          followUpQuestion: 'Should the final quantity represent a gain/remaining positive amount or a decrease/deficit?',
        });
      }
      if (eNum !== 0) {
        const ratio = aNum / eNum;
        if (
          Math.abs(ratio - 10) < 0.05 ||
          Math.abs(ratio - 0.1) < 0.01 ||
          Math.abs(ratio - 100) < 0.5 ||
          Math.abs(ratio - 0.01) < 0.002
        ) {
          return cal({
            category: 'Incorrect units',
            confidence: 'medium',
            explanation:
              'Your value differs from the target by a factor of 10 or 100 — this strongly suggests a decimal-place shift or forgetting to convert a percentage (e.g., 35% = 0.35).',
            evidence: `Submitted ${aNum} vs target ${eNum} (ratio ≈ ${Number(ratio.toFixed(3))}×).`,
            followUpQuestion: 'Did you convert percentages to decimals or match units before multiplying?',
          });
        }
      }
      const scenText = `${params.scenario ?? ''} ${params.prompt ?? ''}`;
      const candidates = mdScenarioNumbers(scenText);
      if (/%|percent/i.test(scenText)) candidates.push(100);
      const matchedTotal = candidates.find(
        (tot) => tot > Math.max(Math.abs(aNum), Math.abs(eNum)) && Math.abs(aNum + eNum - tot) <= 0.15
      );
      if (matchedTotal !== undefined) {
        return cal({
          category: 'Solved for complement',
          confidence: 'medium',
          explanation: `Likely cause: you calculated the intermediate/opposite part (${aNum}) and stopped one step early instead of finding the remaining value out of ${matchedTotal}. Notice ${aNum} + ${eNum} = ${matchedTotal}!`,
          evidence: `Submitted ${aNum} + expected ${eNum} = ${matchedTotal} (a key total in the scenario).`,
          followUpQuestion: 'Re-read the final question sentence: does it ask for the used/excluded portion or what REMAINS?',
        });
      }
      const diff = aNum - eNum;
      if (Math.abs(diff) === 1) {
        return cal({
          category: 'Off-by-one boundary error',
          confidence: 'medium',
          explanation: `So close — you are off by just 1 (${aNum} vs ${eNum}). This commonly happens when counting endpoints inclusively vs exclusively.`,
          evidence: `Submitted ${aNum} (${diff > 0 ? '+1' : '-1'} from expected ${eNum}).`,
          followUpQuestion: 'Should the starting or ending item be included in the count?',
        });
      }
      if (eNum !== 0 && Math.abs(diff) / Math.abs(eNum) <= 0.1) {
        return cal({
          category: 'Rounding or step slip',
          confidence: 'medium',
          explanation: `Your answer is within 10% of the target (${aNum} vs ${eNum}) — your overall approach likely worked, with a small rounding-early or arithmetic slip along the way.`,
          evidence: `Difference: ${diff > 0 ? '+' : ''}${Number(diff.toFixed(3))} (${aNum} vs ${eNum}).`,
          followUpQuestion: 'Try keeping full decimal precision until the very last step — does it land on the exact value?',
        });
      }
      const direction = diff > 0 ? 'higher' : 'lower';
      return cal({
        category: 'Calculation mistake',
        confidence: 'medium',
        explanation: `Your result (${aNum}) is ${Math.abs(Number(diff.toFixed(2)))} ${direction} than expected (${eNum}). This often happens from applying a percentage to the wrong base, dropping one deduction, or reversing a ratio.`,
        evidence: `Submitted: ${aNum}. Expected target: ${eNum} (${direction} by ${Math.abs(Number(diff.toFixed(2)))}).`,
        followUpQuestion: 'Check whether each percentage or rate applies to the original total or the updated subtotal.',
      });
    }
  }

  // 4. Short written rubric analysis
  if (qType === 'short_written') {
    const words = actual.split(/\s+/).filter(Boolean);
    if (words.length < 8) {
      return cal({
        category: 'Missing information',
        confidence: 'medium',
        explanation:
          'Your written response appears brief, so important context or action steps for the listener may be missing.',
        evidence: `Response length: ${words.length} word(s).`,
        followUpQuestion: 'Who is your audience, and what one clear takeaway or next step should they leave with?',
      });
    }
    if (/always|never|obviously|wrong|you didn't|you failed|ignore|stupid|blame/i.test(actual)) {
      return cal({
        category: 'Tone mismatch',
        confidence: 'low',
        explanation:
          'A few phrases may sound defensive or overly blunt depending on the audience. Framing the same message around clarity and shared goals is usually received better.',
        evidence: 'Detected absolute or confrontational phrasing in your draft.',
        followUpQuestion: 'How could you rephrase that sentence to invite understanding rather than blame?',
      });
    }
    if (Array.isArray(params.rubricBreakdown) && params.rubricBreakdown.length > 0) {
      const matched = params.rubricBreakdown.filter((b) => b.matched).map((b) => b.label);
      const missing = params.rubricBreakdown.filter((b) => !b.matched).map((b) => b.label);
      if (matched.length === 0 && missing.length > 0) {
        return cal({
          category: 'Misread requirement',
          confidence: 'medium',
          explanation: `Your draft didn't trigger the rubric signals for this scenario (${missing.join(', ')}). You may have answered a slightly different question or skipped the concrete action requested.`,
          evidence: `Matched 0/${params.rubricBreakdown.length} rubric signals. Missing: ${missing.join('; ')}.`,
          followUpQuestion: `How would you add "${missing[0]}" directly into your opening or closing line?`,
        });
      }
      if (missing.length > 0) {
        return cal({
          category: 'Missing information',
          confidence: 'medium',
          explanation: `You covered ${matched.length}/${params.rubricBreakdown.length} expected elements (${matched.join(', ')}). To strengthen it, address what was missing: ${missing.join(', ')}.`,
          evidence: `Detected: ${matched.join('; ')}. Missing: ${missing.join('; ')}.`,
          followUpQuestion: `What single sentence could you add to cover "${missing[0]}" clearly?`,
        });
      }
    }
  }

  // 5. Logical Reasoning / Problem Solving (incl. Syllogisms)
  if (skill === 'logical-reasoning' || skill === 'problem-solving') {
    const isUndetA = /\b(cannot be determined|cannot determine|can't be determined|insufficient|not enough information|none of the above|neither|uncertain|indeterminate|impossible to tell|no valid conclusion)\b/i.test(actual);
    const isUndetE = /\b(cannot be determined|cannot determine|can't be determined|insufficient|not enough information|none of the above|neither|uncertain|indeterminate|impossible to tell|no valid conclusion)\b/i.test(expected);
    if (isUndetA && !isUndetE) {
      return cal({
        category: 'Missed valid deduction',
        confidence: 'medium',
        explanation: `You picked "${mdTruncate(actual, 80)}", likely assuming the clues didn't connect strongly enough — yet chaining the premises actually forces a definite conclusion here.${stepHint ? ` Start from: ${stepHint}` : ''}`,
        evidence: `Your choice claimed the result could not be concluded, whereas "${mdTruncate(expected, 80)}" follows directly from the stated rules.`,
        followUpQuestion: 'Which shared term or bridge link connects the first clue directly to the second clue?',
      });
    }
    const strongA = /\b(all|every|always|must|definitely|guaranteed|certainly|never|none|no\s+\w+\s+(is|are|can)|impossible|only\s+if)\b/i.test(actual);
    const strongE = /\b(all|every|always|must|definitely|guaranteed|certainly|never|none|no\s+\w+\s+(is|are|can)|impossible|only\s+if)\b/i.test(expected);
    const cautiousE = /\b(some|may|might|could|possibly|possible|at least|not necessarily|cannot|can't|insufficient|neither|uncertain|does not guarantee|doesn't guarantee|may not)\b/i.test(expected);
    if (strongA && (cautiousE || !strongE)) {
      const isSyll = /syllogism|quantifier|deduction|inference|assumption|argument/i.test(concept) || /\b(all|every|some|no|none)\b/i.test(actual);
      return cal({
        category: 'Overgeneralization / converse fallacy',
        confidence: 'medium',
        explanation: isSyll
          ? `You picked an absolute claim ("${mdTruncate(actual, 80)}"). In ${concept}, it's a classic trap to reverse a rule ("All A are B" ≠ "All B are A") or stretch a partial statement ("some") into a guarantee ("all/must").`
          : `Your choice ("${mdTruncate(actual, 80)}") uses stronger/absolute wording than the clues actually prove. The evidence only supports a narrower or conditional conclusion.`,
        evidence: `Absolute cue detected in your choice "${mdTruncate(actual, 80)}" vs more cautious target "${mdTruncate(expected, 80)}".`,
        followUpQuestion: 'Can you imagine ONE valid counterexample where the premises stay true, yet your chosen option fails?',
      });
    }
    if (
      /conditional|contrapositive|if.?then|deduction|logic/i.test(concept) &&
      /\b(if|only if|unless|implies|therefore|then)\b/i.test(actual) &&
      /\b(if|only if|unless|implies|therefore|then)\b/i.test(expected)
    ) {
      return cal({
        category: 'Flipped conditional',
        confidence: 'medium',
        explanation: `You chose "${mdTruncate(actual, 80)}", which often feels equivalent to the original rule — this suggests reversing the "if → then" arrow (converse) or negating both sides directly (inverse) instead of using the valid contrapositive (not B → not A).`,
        evidence: `Conditional phrasing compared: "${mdTruncate(actual, 70)}" vs "${mdTruncate(expected, 70)}".`,
        followUpQuestion: 'Remember: "If A then B" guarantees "If NOT B then NOT A" — does your option keep that arrow direction?',
      });
    }
    const opp = mdOppositeDirection(actual, expected);
    if (opp) {
      return cal({
        category: 'Incorrect logic',
        confidence: 'medium',
        explanation: opp,
        evidence: `Your choice: "${mdTruncate(actual, 75)}". Expected: "${mdTruncate(expected, 75)}".`,
        followUpQuestion: 'Re-trace every turn or sign change step by step on paper — where did the direction diverge?',
      });
    }
    const aNum = mdCleanNum(actual);
    const eNum = mdCleanNum(expected);
    if (Number.isFinite(aNum) && Number.isFinite(eNum) && actual !== '' && expected !== '') {
      const diff = Math.abs(aNum - eNum);
      return cal({
        category: diff === 1 ? 'Off-by-one boundary error' : 'Calculation mistake',
        confidence: 'medium',
        explanation:
          diff === 1
            ? `You picked ${aNum}, just 1 away from ${eNum} — likely an off-by-one step count or missing the last increment in the ${concept} pattern.`
            : `You picked ${aNum} instead of ${eNum} (gap of ${Number(diff.toFixed(2))}). This suggests applying a slightly different rule/step increment when continuing the ${concept} pattern.${stepHint ? ` First check: ${stepHint}` : ''}`,
        evidence: `Selected numeric value ${aNum} vs expected ${eNum}.`,
        followUpQuestion: 'Verify the exact gap or ratio between TWO consecutive pairs before projecting the next value.',
      });
    }
    return cal({
      category: 'Invalid assumption',
      confidence: 'low',
      explanation: `Selecting "${mdTruncate(actual, 85)}" assumes a link or rule that the ${concept} scenario doesn't guarantee.${stepHint ? ` Key clue to anchor on: ${stepHint}` : ''}`,
      evidence: `Your choice "${mdTruncate(actual, 75)}" differed from the valid deduction "${mdTruncate(expected, 75)}".`,
      followUpQuestion: 'Test your chosen option against EVERY stated premise — which single premise contradicts or fails to support it?',
    });
  }

  // 6. Coding skills (Python / SQL / JavaScript / Java)
  if (
    skill === 'python' ||
    skill === 'sql' ||
    skill === 'javascript' ||
    skill === 'java' ||
    qType === 'code_output' ||
    qType === 'debugging'
  ) {
    if (skill === 'sql') {
      const upper = `${code}\n${actual}`.toUpperCase();
      if (upper.includes('= NULL') || upper.includes('!= NULL') || upper.includes('<> NULL')) {
        return cal({
          category: 'Concept misunderstanding',
          confidence: 'medium',
          explanation:
            'The evidence suggests comparing NULL with "=" or "!=". In SQL, NULL represents an unknown value, so comparisons with "=" evaluate to unknown rather than true.',
          evidence: 'Query/choice contains "= NULL" or "!= NULL" instead of "IS NULL" / "IS NOT NULL".',
          followUpQuestion: 'In SQL, which operator checks whether a column has a missing (NULL) value?',
        });
      }
      if (
        /WHERE[^;]*(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(`${code} ${actual}`) ||
        (/\bWHERE\b/i.test(actual) && /\bHAVING\b/i.test(expected))
      ) {
        return cal({
          category: 'Join or clause mismatch',
          confidence: 'medium',
          explanation:
            'The evidence suggests filtering an aggregate condition inside WHERE instead of HAVING. WHERE filters rows BEFORE grouping, while HAVING filters groups AFTER aggregation.',
          evidence: `Your choice/query ("${mdTruncate(actual, 75)}") used WHERE where HAVING was needed.`,
          followUpQuestion: 'Does the filter apply to each raw row before GROUP BY, or to the grouped summary?',
        });
      }
      if (/\bINNER JOIN\b/i.test(actual) && /\bLEFT( OUTER)? JOIN\b/i.test(expected)) {
        return cal({
          category: 'Join or clause mismatch',
          confidence: 'medium',
          explanation:
            'Picking INNER JOIN drops unmatched rows! When you need to keep rows from the primary table even if no matching record exists on the right, a LEFT JOIN is required.',
          evidence: 'Selected INNER JOIN vs expected LEFT JOIN.',
          followUpQuestion: 'What happens to rows that have zero matches in the joined table under an INNER JOIN?',
        });
      }
    }
    const normA = actual.replace(/\s+/g, '');
    const normE = expected.replace(/\s+/g, '');
    if (normA === '1,2,3' && normE === '0,1,2') {
      return cal({
        category: 'Off-by-one boundary error',
        confidence: 'medium',
        explanation:
          'Classic zero-indexing slip! You predicted 1-based counting (`1, 2, 3`), whereas `range(n)` starts at `0` and stops before `n` (`0, 1, 2`).',
        evidence: `Predicted "${actual}" vs actual output "${expected}".`,
        followUpQuestion: 'Where does Python’s `range(3)` start by default when only one argument is given?',
      });
    }
    const aNum = mdCleanNum(actual);
    const eNum = mdCleanNum(expected);
    if (Number.isFinite(aNum) && Number.isFinite(eNum) && actual !== '' && expected !== '') {
      if (normA === '105' && normE === '15') {
        return cal({
          category: 'Type coercion or division slip',
          confidence: 'medium',
          explanation:
            'You predicted string concatenation (`"10" + "5" → "105"`) instead of integer addition (`10 + 5 = 15`). Check whether the operands are numeric or strings.',
          evidence: `Predicted "${actual}" vs actual output "${expected}".`,
          followUpQuestion: 'Do the variables in the snippet hold numbers or quoted strings?',
        });
      }
      if (Math.abs(aNum - eNum) === 1) {
        return cal({
          category: 'Off-by-one boundary error',
          confidence: 'medium',
          explanation: `Off by 1! You predicted ${aNum} while the code produces ${eNum} — likely an inclusive vs exclusive loop/index boundary.`,
          evidence: `Observed "${actual}" vs expected "${expected}".`,
          followUpQuestion: 'Trace the VERY FIRST and VERY LAST iteration — is the stopping boundary included or excluded?',
        });
      }
      if (actual.includes('.') !== expected.includes('.') && Math.abs(Math.floor(aNum) - Math.floor(eNum)) === 0) {
        return cal({
          category: 'Type coercion or division slip',
          confidence: 'medium',
          explanation:
            'Your whole-number value matches, strongly suggesting an integer vs floating-point division or decimal-widening slip.',
          evidence: `Predicted "${actual}" vs expected "${expected}".`,
          followUpQuestion: 'What are the exact data types of BOTH operands before the `/` operator executes?',
        });
      }
    }
    if (/error|exception|undefined|nan|null/i.test(actual) !== /error|exception|undefined|nan|null/i.test(expected)) {
      const predictedErr = /error|exception|undefined|nan|null/i.test(actual);
      return cal({
        category: predictedErr ? 'Missing edge case' : 'Incorrect logic',
        confidence: 'medium',
        explanation: predictedErr
          ? `You predicted a runtime error/empty value ("${mdTruncate(actual, 60)}"), likely expecting an edge case to crash — yet this code produces "${mdTruncate(expected, 60)}".`
          : `You predicted a normal value ("${mdTruncate(actual, 60)}"), likely overlooking the edge case that triggers "${mdTruncate(expected, 60)}".`,
        evidence: `Predicted "${mdTruncate(actual, 65)}" vs actual result "${mdTruncate(expected, 65)}".`,
        followUpQuestion: 'Trace the exact line where a type, null check, or boundary condition runs.',
      });
    }
    if (code && actual.length >= 1 && actual.length <= 24 && code.includes(actual)) {
      return cal({
        category: 'Scope or state-tracking slip',
        confidence: 'medium',
        explanation: `Your choice "${actual}" appears inside the snippet itself — you likely grabbed an earlier initial value, an inner shadowed variable, or a skipped branch instead of tracking the final state.`,
        evidence: `Value "${actual}" exists in the code snippet, while final result is "${mdTruncate(expected, 65)}".`,
        followUpQuestion: 'Trace variable scope and every reassignment line-by-line until the final print/log statement.',
      });
    }
    return cal({
      category: 'Incorrect logic',
      confidence: 'low',
      explanation: `Your answer ("${mdTruncate(actual, 80)}") diverges from how ${concept} executes here.${stepHint ? ` Start tracing from: ${stepHint}` : ' Trace each line or branch one step at a time to spot where state changes.'}`,
      evidence: `Observed "${mdTruncate(actual, 70)}" while expected "${mdTruncate(expected, 70)}".`,
      followUpQuestion: 'Step through a small input by hand — at which line does the value diverge from what you expected?',
    });
  }

  // 7. Communication / Active Listening / Interview Walkthroughs / Teamwork / Leadership / Strategic Prioritization / Time Management
  if (
    skill === 'communication' ||
    skill === 'active-listening' ||
    skill === 'interview-problem-walkthroughs' ||
    skill === 'teamwork' ||
    skill === 'leadership' ||
    skill === 'strategic-prioritization' ||
    skill === 'time-management'
  ) {
    const isPartial =
      Array.isArray(params.partialOptions) &&
      params.partialOptions.some((p) => p.trim().toLowerCase() === actual.toLowerCase());
    if (isPartial) {
      return cal({
        category: 'Partial trade-off',
        confidence: 'medium',
        explanation: `Understandable pick — "${mdTruncate(actual, 80)}" addresses part of the problem, which makes it tempting! However, it leaves a secondary stakeholder need or risk unresolved.`,
        evidence: `Your choice is a partial-credit option for "${concept}".`,
        followUpQuestion: 'Which stakeholder need or long-term risk is still unaddressed by your chosen option?',
      });
    }
    if (
      (skill === 'time-management' || skill === 'strategic-prioritization') &&
      /\b(organize old|color-code|clean up inbox|reorganize folders|minor typo|social media|decorat|archive old|low-impact)\b/i.test(actual)
    ) {
      return cal({
        category: 'Urgency bias',
        confidence: 'medium',
        explanation: `You picked a quick or tidy task ("${mdTruncate(actual, 75)}"). It's easy to grab low-friction tasks for a fast win, but high-impact deadlines or blockers should come first.`,
        evidence: 'Chosen task appears lower-impact relative to the critical path.',
        followUpQuestion: 'Which task causes the biggest consequence or blocks someone else if it slips today?',
      });
    }
    if (
      /\b(ignore|repeat the exact same|blame|wait until|avoid|do it yourself|do everything yourself|take over|all caps|change the topic|skip it|say nothing|keep quiet|tell them to figure it out|punish|refuse)\b/i.test(actual)
    ) {
      return cal({
        category: 'Avoidant or unilateral choice',
        confidence: 'medium',
        explanation: `Selecting "${mdTruncate(actual, 80)}" tends to sidestep the conversation, blame others, or act alone instead of aligning with the listener/team.`,
        evidence: `Detected avoidant, blaming, or unilateral action wording in "${mdTruncate(actual, 75)}".`,
        followUpQuestion: 'How might the listener or teammate react if this action happened to them?',
      });
    }
    return cal({
      category:
        skill === 'communication' || skill === 'active-listening'
          ? 'Unclear wording'
          : skill === 'interview-problem-walkthroughs'
          ? 'Missing constraint'
          : 'Partial trade-off',
      confidence: 'low',
      explanation: `Your choice ("${mdTruncate(actual, 80)}") addresses the situation differently than the target approach for "${concept}".${stepHint ? ` Key principle: ${stepHint}` : ''}`,
      evidence: `Selected "${mdTruncate(actual, 70)}" vs recommended "${mdTruncate(expected, 70)}".`,
      followUpQuestion: 'How does your choice affect both the immediate outcome and trust with the people involved?',
    });
  }

  // 8. Quantitative Aptitude / Data Science MCQ fallback
  if (skill === 'quantitative-aptitude' || skill === 'data-science') {
    const aNum = mdCleanNum(actual);
    const eNum = mdCleanNum(expected);
    if (Number.isFinite(aNum) && Number.isFinite(eNum) && actual !== '' && expected !== '') {
      const diff = aNum - eNum;
      return cal({
        category: Math.abs(diff) === 1 ? 'Off-by-one boundary error' : 'Calculation mistake',
        confidence: 'medium',
        explanation: `Your pick (${aNum}) is ${Math.abs(Number(diff.toFixed(2)))} ${diff > 0 ? 'higher' : 'lower'} than expected (${eNum}) — check the base value, denominator, or order of steps.${stepHint ? ` Start from: ${stepHint}` : ''}`,
        evidence: `Selected ${aNum} vs expected ${eNum}.`,
        followUpQuestion: 'Which step in the calculation should you compute first?',
      });
    }
    return cal({
      category: 'Incorrect formula',
      confidence: 'low',
      explanation: `Choosing "${mdTruncate(actual, 80)}" suggests a different formula, denominator, or baseline interpretation for ${concept}.${stepHint ? ` Start from: ${stepHint}` : ''}`,
      evidence: `Selected "${mdTruncate(actual, 70)}" vs expected "${mdTruncate(expected, 70)}".`,
      followUpQuestion: 'Double-check which number in the chart or table belongs in the denominator.',
    });
  }

  // 9. Tailored general fallback (never generic "concept-gap")
  return cal({
    category: 'Concept misunderstanding',
    confidence: 'low',
    explanation: `Your pick ("${mdTruncate(actual, 80)}") did not match the expected outcome for "${concept}".${stepHint ? ` Key clue: ${stepHint}` : ''}`,
    evidence: `Recorded choice: "${mdTruncate(actual, 70)}". Expected: "${mdTruncate(expected, 70)}".`,
    followUpQuestion: 'Walk through the scenario clues step by step — which detail rules out your chosen option?',
  });
}

function buildLearningTip(
  conceptSlug: string,
  mistakeAnalysis: { followUpQuestion?: string } | null,
  hints?: string[]
): string {
  if (mistakeAnalysis?.followUpQuestion) return mistakeAnalysis.followUpQuestion;
  const concept = conceptSlug.replace(/-/g, ' ');
  if (Array.isArray(hints) && hints[0] && String(hints[0]).trim()) {
    return String(hints[0]).trim();
  }
  return `Before choosing an answer on ${concept}, verify each stated constraint individually.`;
}

function buildSessionSummary(
  sessionRecords: AnsweredRecord[],
  estimate: { level: SkillLevel; conceptBreakdown: Record<string, { conceptSlug: string; status: string }> }
) {
  const correctCount = sessionRecords.filter((r) => r.isCorrect).length;
  const incorrectCount = sessionRecords.length - correctCount;
  const accuracyPct =
    sessionRecords.length > 0 ? Math.round((correctCount / sessionRecords.length) * 100) : 0;
  return {
    totalCompleted: sessionRecords.length,
    correctCount,
    incorrectCount,
    accuracyPct,
    estimatedLevel: estimate.level,
    demonstratedConcepts: Object.values(estimate.conceptBreakdown)
      .filter((c) => c.status === 'Demonstrated')
      .map((c) => c.conceptSlug),
    weakConcepts: Object.values(estimate.conceptBreakdown)
      .filter((c) => c.status !== 'Demonstrated')
      .map((c) => c.conceptSlug),
  };
}

function buildReviewItemFromRow(params: {
  ansRow: Record<string, unknown>;
  fallbackPos: number;
  question: PoolQuestion;
  keyRow?: Record<string, unknown> | null;
  skillSlug: string;
}) {
  const { ansRow, fallbackPos, question, keyRow, skillSlug } = params;
  const stored =
    ansRow.feedback_json && typeof ansRow.feedback_json === 'object'
      ? (ansRow.feedback_json as Record<string, unknown>)
      : null;

  const submittedAnswer = String(ansRow.submitted_answer ?? '');
  const isCorrect = Boolean(ansRow.is_correct);
  const hintsUsed = Number(ansRow.hints_used ?? 0);
  const confidenceRating = ansRow.confidence_rating ? Number(ansRow.confidence_rating) : undefined;
  const position =
    typeof ansRow.question_position === 'number' && ansRow.question_position > 0
      ? ansRow.question_position
      : fallbackPos;

  // Prefer stored immutable feedback snapshot; fall back to authoritative key replay for older legacy rows
  if (stored && typeof stored.correctOption === 'string' && typeof stored.explanation === 'string') {
    return {
      position,
      questionId: question.id,
      question,
      submittedAnswer,
      isCorrect,
      scorePct: typeof ansRow.score_pct === 'number' ? ansRow.score_pct : isCorrect ? 100 : 0,
      correctOption: stored.correctOption,
      explanation: stored.explanation,
      reasoningSteps: Array.isArray(stored.reasoningSteps) ? (stored.reasoningSteps as string[]) : undefined,
      rubricBreakdown: Array.isArray(stored.rubricBreakdown) ? stored.rubricBreakdown : undefined,
      uncertaintyNote: typeof stored.uncertaintyNote === 'string' ? stored.uncertaintyNote : undefined,
      mistakeAnalysis: (stored.mistakeAnalysis ?? null) as Record<string, unknown> | null,
      learningTip:
        typeof stored.learningTip === 'string'
          ? stored.learningTip
          : buildLearningTip(question.conceptSlug, null, question.hints),
      hintsUsed,
      confidenceRating,
      submittedAt: String(ansRow.created_at ?? new Date().toISOString()),
    };
  }

  const graded = keyRow
    ? gradeAnswer(submittedAnswer, question.questionType, keyRow)
    : {
        isCorrect,
        scorePct: isCorrect ? 100 : 0,
        correctSummary: '',
        explanation: 'Answer recorded.',
        rubricBreakdown: undefined,
        uncertaintyNote: undefined,
      };
  const mistakeAnalysis = keyRow
    ? classifyMistake({
        skillSlug,
        conceptSlug: question.conceptSlug,
        questionType: question.questionType,
        scenario: question.scenario,
        prompt: question.prompt,
        codeSnippet: question.codeSnippet,
        actual: submittedAnswer,
        expected: graded.correctSummary,
        isCorrect,
        correctOrder: Array.isArray(keyRow.correct_order) ? (keyRow.correct_order as string[]) : undefined,
        correctOptions: Array.isArray(keyRow.correct_options) ? (keyRow.correct_options as string[]) : undefined,
        partialOptions: Array.isArray(keyRow.partial_options) ? (keyRow.partial_options as string[]) : undefined,
        numericAnswer: typeof keyRow.numeric_answer === 'number' ? keyRow.numeric_answer : undefined,
        rubricBreakdown: Array.isArray(graded.rubricBreakdown)
          ? graded.rubricBreakdown.map((r) => ({ label: r.label, matched: r.matched }))
          : undefined,
        reasoningSteps: Array.isArray(keyRow.reasoning_steps) ? (keyRow.reasoning_steps as string[]) : undefined,
        hintsUsed,
        confidenceRating,
      })
    : null;
  const learningTip = buildLearningTip(question.conceptSlug, mistakeAnalysis, question.hints);

  return {
    position,
    questionId: question.id,
    question,
    submittedAnswer,
    isCorrect,
    scorePct: typeof ansRow.score_pct === 'number' ? ansRow.score_pct : graded.scorePct,
    correctOption: graded.correctSummary,
    explanation: graded.explanation,
    reasoningSteps: keyRow && Array.isArray(keyRow.reasoning_steps) ? (keyRow.reasoning_steps as string[]) : undefined,
    rubricBreakdown: graded.rubricBreakdown,
    uncertaintyNote: graded.uncertaintyNote,
    mistakeAnalysis,
    learningTip,
    hintsUsed,
    confidenceRating,
    submittedAt: String(ansRow.created_at ?? new Date().toISOString()),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const url = new URL(req.url);
  const subPath = url.pathname.split('/assessments')[1] || '/';

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!supabaseUrl || !serviceKey) {
    return json({ error: 'Supabase credentials are not configured on the Edge Function.' }, 503);
  }

  const authHeader = req.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return json({ error: 'Missing Authorization Bearer token.' }, 401);

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: userRes, error: userErr } = await db.auth.getUser(token);
  if (userErr || !userRes.user) {
    return json({ error: 'Invalid or expired session token.' }, 401);
  }

  const userId = userRes.user.id;
  const sessionIdFromJwt = extractSessionId(token);
  if (sessionIdFromJwt) {
    const { data: verifiedRow } = await db
      .from('verified_login_sessions')
      .select('expires_at, revoked_at')
      .eq('user_id', userId)
      .eq('supabase_session_id', sessionIdFromJwt)
      .maybeSingle();

    const active = Boolean(
      verifiedRow &&
        !verifiedRow.revoked_at &&
        new Date(verifiedRow.expires_at).getTime() > Date.now()
    );
    if (!active) {
      return json(
        {
          code: 'EMAIL_VERIFICATION_REQUIRED',
          error: 'Complete email verification for this login session before accessing assessments.',
        },
        403
      );
    }
  }

  if (req.method === 'POST' && subPath === '/start') {
    const body = (await req.json().catch(() => ({}))) as {
      skillSlug?: string;
      mode?: AssessmentMode;
      forceNew?: boolean;
      focusMode?: 'standard' | 'fullscreen' | 'fullscreen_camera';
    };
    const skillSlug = String(body.skillSlug ?? '').trim().toLowerCase();
    const mode: AssessmentMode =
      body.mode === 'practice' || body.mode === 'adaptive' || body.mode === 'mistakes'
        ? body.mode
        : 'initial';
    const forceNew = Boolean(body.forceNew);
    const focusMode =
      body.focusMode === 'fullscreen' || body.focusMode === 'fullscreen_camera'
        ? body.focusMode
        : 'standard';

    if (!SUPPORTED_SLUGS.has(skillSlug)) {
      return json({ code: 'NO_REVIEWED_QUESTIONS', error: `No reviewed assessment questions available yet for ${skillSlug}.` }, 404);
    }

    const { data: allRows, error: poolErr } = await db
      .from('questions')
      .select('*')
      .eq('skill_slug', skillSlug)
      .eq('review_status', 'reviewed');

    if (poolErr || !allRows || allRows.length === 0) {
      return json({ code: 'NO_REVIEWED_QUESTIONS', error: `No reviewed assessment questions available yet for ${skillSlug}.` }, 404);
    }

    const allPool = allRows.map((r) => mapQuestionRow(r as Record<string, unknown>));
    const diagnosticPool = allPool.filter((q) => q.isInitial);
    const practicePool = allPool.filter((q) => !q.isInitial);
    const practiceBankTotal = practicePool.length;

    // Load user's saved skill estimate + past answers for this skill
    const [{ data: userSkillRow }, { data: allUserAnswers }] = await Promise.all([
      db.from('user_skills').select('estimated_level').eq('user_id', userId).eq('skill_slug', skillSlug).maybeSingle(),
      db.from('assessment_answers').select('*').eq('user_id', userId).eq('skill_slug', skillSlug).order('created_at', { ascending: true }),
    ]);

    const recommendedDifficulty = levelToRecommendedDifficulty(userSkillRow?.estimated_level);
    const historyRecords: AnsweredRecord[] = (allUserAnswers ?? []).map((a) => ({
      questionId: String(a.question_id),
      conceptSlug: String(a.concept_slug),
      difficulty: a.difficulty as Difficulty,
      isCorrect: Boolean(a.is_correct),
      hintsUsed: Number(a.hints_used ?? 0),
      confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
    }));

    const practiceIds = new Set(practicePool.map((q) => q.id));
    const answeredPracticeIds = new Set(
      historyRecords.filter((h) => practiceIds.has(h.questionId)).map((h) => h.questionId)
    );

    const latestByQ = new Map<string, boolean>();
    for (const h of historyRecords) latestByQ.set(h.questionId, h.isCorrect);
    const mistakeIds = Array.from(latestByQ.entries())
      .filter(([, ok]) => !ok)
      .map(([qid]) => qid);

    // Choose pool & usedIds strictly by mode
    let activePool: PoolQuestion[];
    let usedIds = new Set<string>();
    if (mode === 'initial') {
      activePool = diagnosticPool;
    } else if (mode === 'mistakes') {
      const mSet = new Set(mistakeIds);
      activePool = allPool.filter((q) => mSet.has(q.id));
    } else {
      activePool = practicePool;
      if (!forceNew) {
        usedIds = new Set(answeredPracticeIds);
      }
    }

    if (mode === 'mistakes' && activePool.length === 0) {
      return json({
        session: {
          id: crypto.randomUUID(),
          skill_slug: skillSlug,
          mode,
          status: 'completed',
        },
        nextQuestion: null,
        selectionReason: 'No mistakes waiting for review.',
        answeredCount: 0,
        practiceAnsweredCount: answeredPracticeIds.size,
        practiceBankTotal,
        mistakeCount: 0,
        recommendedDifficulty,
        resumed: false,
      });
    }

    // Resume existing in_progress session if not forceNew
    if (!forceNew && mode !== 'mistakes') {
      const { data: existingSession } = await db
        .from('assessment_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('skill_slug', skillSlug)
        .eq('mode', mode)
        .in('status', ['in_progress', 'interrupted'])
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingSession) {
        const sessionAnswers = (allUserAnswers ?? [])
          .filter((a) => a.session_id === existingSession.id)
          .sort((a, b) => {
            const pa = typeof a.question_position === 'number' ? a.question_position : 999999;
            const pb = typeof b.question_position === 'number' ? b.question_position : 999999;
            if (pa !== pb) return pa - pb;
            return new Date(String(a.created_at)).getTime() - new Date(String(b.created_at)).getTime();
          });

        const sessionAnsweredIds = new Set(sessionAnswers.map((a) => String(a.question_id)));
        if (mode === 'initial') {
          usedIds = sessionAnsweredIds;
        }

        // Load keys ONLY for questions the student ALREADY answered in this session (never unanswered!)
        const keyMap = new Map<string, Record<string, unknown>>();
        if (sessionAnswers.length > 0) {
          const answeredIdsArr = sessionAnswers.map((a) => String(a.question_id));
          const { data: keyRows } = await db
            .from('question_answer_keys')
            .select('*')
            .in('question_id', answeredIdsArr);
          for (const kr of keyRows ?? []) {
            keyMap.set(String(kr.question_id), kr as Record<string, unknown>);
          }
        }

        const qById = new Map(allPool.map((q) => [q.id, q]));
        const reviewItems = sessionAnswers
          .map((a, idx) => {
            const qObj = qById.get(String(a.question_id));
            if (!qObj) return null;
            return buildReviewItemFromRow({
              ansRow: a as Record<string, unknown>,
              fallbackPos: idx + 1,
              question: qObj,
              keyRow: keyMap.get(String(a.question_id)) ?? null,
              skillSlug,
            });
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        // Preserve exact saved unanswered question if it belongs to this session and wasn't answered yet
        const savedCurrentId =
          typeof existingSession.current_question_id === 'string'
            ? existingSession.current_question_id
            : null;
        const savedCurrentQ =
          savedCurrentId && !sessionAnsweredIds.has(savedCurrentId)
            ? activePool.find((q) => q.id === savedCurrentId) ?? null
            : null;

        const next = savedCurrentQ
          ? {
              question: savedCurrentQ,
              reason: `Resumed saved progress at Question ${reviewItems.length + 1}.`,
              chosenDifficulty: savedCurrentQ.difficulty,
            }
          : selectAdaptiveQuestion(activePool, usedIds, historyRecords, mode, recommendedDifficulty);

        const sessionRecords: AnsweredRecord[] = sessionAnswers.map((a) => ({
          questionId: String(a.question_id),
          conceptSlug: String(a.concept_slug),
          difficulty: a.difficulty as Difficulty,
          isCorrect: Boolean(a.is_correct),
          hintsUsed: Number(a.hints_used ?? 0),
          confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
        }));
        const sessionEstimate = estimateSkillLevel(mode === 'initial' ? sessionRecords : historyRecords);
        const sessionSummary = buildSessionSummary(sessionRecords, sessionEstimate);

        if (next.question) {
          const wasInterrupted = existingSession.status === 'interrupted';
          const existingOrder = Array.isArray(existingSession.question_order)
            ? (existingSession.question_order as string[])
            : [];
          const nextOrder = existingOrder.includes(next.question.id)
            ? existingOrder
            : [...existingOrder, next.question.id];
          const patch: Record<string, unknown> = { focus_mode: focusMode };
          if (!savedCurrentQ) {
            patch.current_question_id = next.question.id;
            patch.question_order = nextOrder;
          }
          if (wasInterrupted) {
            patch.status = 'in_progress';
            patch.resumed_at = new Date().toISOString();
          }
          await db.from('assessment_sessions').update(patch).eq('id', existingSession.id);
          if (wasInterrupted) {
            await db.from('assessment_focus_events').insert({
              session_id: existingSession.id,
              user_id: userId,
              skill_slug: skillSlug,
              event_type: 'session_resumed',
              reason_label: 'Learner signed back in and resumed assessment.',
              completed_questions: reviewItems.length,
            });
          }

          return json({
            session: {
              ...existingSession,
              status: 'in_progress',
              focus_mode: focusMode,
              current_question_id: next.question.id,
            },
            nextQuestion: next.question,
            selectionReason:
              reviewItems.length > 0
                ? `Resumed saved progress (${reviewItems.length} answered in this session). ${next.reason}`
                : next.reason,
            answeredCount: mode === 'initial' ? sessionAnswers.length : answeredPracticeIds.size,
            practiceAnsweredCount: answeredPracticeIds.size,
            practiceBankTotal,
            mistakeCount: mistakeIds.length,
            recommendedDifficulty,
            resumed: reviewItems.length > 0,
            reviewItems,
            currentPosition: reviewItems.length + 1,
            estimate: sessionEstimate,
            sessionSummary,
          });
        }

        // All questions already answered — return completion + full review access
        if (reviewItems.length > 0) {
          await db
            .from('assessment_sessions')
            .update({ status: 'completed', current_question_id: null, completed_at: new Date().toISOString() })
            .eq('id', existingSession.id);
          return json({
            session: { ...existingSession, status: 'completed', current_question_id: null },
            nextQuestion: null,
            selectionReason: 'All questions in this practice bank are completed. Review your answers anytime!',
            answeredCount: mode === 'initial' ? sessionAnswers.length : answeredPracticeIds.size,
            practiceAnsweredCount: answeredPracticeIds.size,
            practiceBankTotal,
            mistakeCount: mistakeIds.length,
            recommendedDifficulty,
            resumed: true,
            reviewItems,
            currentPosition: reviewItems.length,
            estimate: sessionEstimate,
            sessionSummary,
          });
        }
      }
    } else if (forceNew) {
      // Only mark previous in_progress sessions abandoned when starting a fresh diagnostic or mistake drill.
      // For practice mode, keep earlier completed/in_progress history intact as separate sessions!
      if (mode !== 'practice') {
        await db
          .from('assessment_sessions')
          .update({ status: 'abandoned' })
          .eq('user_id', userId)
          .eq('skill_slug', skillSlug)
          .eq('mode', mode)
          .eq('status', 'in_progress');
      } else {
        await db
          .from('assessment_sessions')
          .update({ status: 'abandoned' })
          .eq('user_id', userId)
          .eq('skill_slug', skillSlug)
          .eq('mode', 'practice')
          .eq('status', 'in_progress');
      }
    }

    const next = selectAdaptiveQuestion(activePool, usedIds, historyRecords, mode, recommendedDifficulty);

    const { data: newSession, error: insErr } = await db
      .from('assessment_sessions')
      .insert({
        user_id: userId,
        skill_slug: skillSlug,
        mode,
        status: 'in_progress',
        focus_mode: focusMode,
        estimated_level: userSkillRow?.estimated_level ?? 'More Evidence Needed',
        question_order: next.question ? [next.question.id] : [],
        current_question_id: next.question?.id ?? null,
      })
      .select()
      .single();

    if (insErr || !newSession) {
      return json({ error: 'Failed to create assessment session.' }, 500);
    }

    return json({
      session: newSession,
      nextQuestion: next.question,
      selectionReason: next.reason,
      answeredCount: mode === 'initial' ? 0 : answeredPracticeIds.size,
      practiceAnsweredCount: answeredPracticeIds.size,
      practiceBankTotal,
      mistakeCount: mistakeIds.length,
      recommendedDifficulty,
      resumed: false,
      reviewItems: [],
      currentPosition: 1,
    });
  }

  if (req.method === 'POST' && subPath === '/interrupt') {
    const body = (await req.json().catch(() => ({}))) as {
      sessionId?: string;
      eventType?: string;
      reasonLabel?: string;
      completedQuestions?: number;
      action?: 'pause' | 'end';
    };
    const sessionId = String(body.sessionId ?? '').trim();
    const action = body.action === 'end' ? 'end' : 'pause';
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
    const eventType = allowedEvents.has(String(body.eventType))
      ? String(body.eventType)
      : action === 'end'
      ? 'assessment_ended'
      : 'fullscreen_exited';
    const reasonLabel = String(
      body.reasonLabel ??
        (action === 'end'
          ? 'Assessment ended by learner. All submitted answers were saved.'
          : 'Assessment session was paused.')
    ).slice(0, 240);
    const completedQuestions = Math.max(0, Number(body.completedQuestions ?? 0) || 0);

    if (!sessionId) return json({ error: 'Missing sessionId.' }, 400);

    const { data: sessionRow } = await db
      .from('assessment_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle();
    if (!sessionRow) return json({ error: 'Assessment session not found.' }, 404);

    const nowIso = new Date().toISOString();
    const nextStatus = action === 'end' ? 'ended' : 'interrupted';

    if (sessionRow.status !== 'completed' && sessionRow.status !== 'ended') {
      await db
        .from('assessment_sessions')
        .update({
          status: nextStatus,
          interruption_count: Number(sessionRow.interruption_count ?? 0) + 1,
          last_interruption_reason: reasonLabel,
          interrupted_at: nowIso,
          ...(action === 'end' ? { completed_at: nowIso } : {}),
        })
        .eq('id', sessionId)
        .eq('user_id', userId);
    }

    await db.from('assessment_focus_events').insert({
      session_id: sessionId,
      user_id: userId,
      skill_slug: String(sessionRow.skill_slug),
      event_type: eventType,
      reason_label: reasonLabel,
      completed_questions: completedQuestions,
    });

    return json({ ok: true, status: nextStatus });
  }

  if (req.method === 'POST' && subPath === '/observation') {
    const body = (await req.json().catch(() => ({}))) as {
      sessionId?: string;
      eventType?: string;
      reasonLabel?: string;
      completedQuestions?: number;
    };
    const sessionId = String(body.sessionId ?? '').trim();
    const allowedObs = new Set(['possible_phone_visible', 'multiple_people_visible']);
    const eventType = String(body.eventType ?? '');
    if (!sessionId || !allowedObs.has(eventType)) {
      return json({ error: 'Invalid observation metadata request.' }, 400);
    }
    const reasonLabel = String(
      body.reasonLabel ?? 'Uncertain local camera observation recorded.'
    ).slice(0, 240);
    const completedQuestions = Math.max(0, Number(body.completedQuestions ?? 0) || 0);

    const { data: sessionRow } = await db
      .from('assessment_sessions')
      .select('id, skill_slug')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle();
    if (!sessionRow) return json({ error: 'Assessment session not found.' }, 404);

    // Metadata-only neutral observation: never pauses or interrupts the assessment session.
    await db.from('assessment_focus_events').insert({
      session_id: sessionId,
      user_id: userId,
      skill_slug: String(sessionRow.skill_slug),
      event_type: eventType,
      reason_label: reasonLabel,
      completed_questions: completedQuestions,
    });

    return json({ ok: true });
  }

  if (req.method === 'POST' && subPath === '/review') {
    const body = (await req.json().catch(() => ({}))) as { sessionId?: string };
    const sessionId = String(body.sessionId ?? '').trim();
    if (!sessionId) return json({ error: 'Missing sessionId.' }, 400);

    const { data: sessionRow } = await db
      .from('assessment_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!sessionRow) return json({ error: 'Assessment session not found.' }, 404);

    const skillSlug = String(sessionRow.skill_slug);
    const [{ data: sessionAnswers }, { data: allRows }] = await Promise.all([
      db
        .from('assessment_answers')
        .select('*')
        .eq('session_id', sessionId)
        .eq('user_id', userId)
        .order('question_position', { ascending: true })
        .order('created_at', { ascending: true }),
      db
        .from('questions')
        .select('*')
        .eq('skill_slug', skillSlug)
        .eq('review_status', 'reviewed'),
    ]);

    const allPool = (allRows ?? []).map((r) => mapQuestionRow(r as Record<string, unknown>));
    const qById = new Map(allPool.map((q) => [q.id, q]));
    const practiceBankTotal = allPool.filter((q) => !q.isInitial).length;

    const answeredList = sessionAnswers ?? [];
    const keyMap = new Map<string, Record<string, unknown>>();
    if (answeredList.length > 0) {
      const { data: keyRows } = await db
        .from('question_answer_keys')
        .select('*')
        .in(
          'question_id',
          answeredList.map((a) => String(a.question_id))
        );
      for (const kr of keyRows ?? []) {
        keyMap.set(String(kr.question_id), kr as Record<string, unknown>);
      }
    }

    const reviewItems = answeredList
      .map((a, idx) => {
        const qObj = qById.get(String(a.question_id));
        if (!qObj) return null;
        return buildReviewItemFromRow({
          ansRow: a as Record<string, unknown>,
          fallbackPos: idx + 1,
          question: qObj,
          keyRow: keyMap.get(String(a.question_id)) ?? null,
          skillSlug,
        });
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const answeredIdSet = new Set(answeredList.map((a) => String(a.question_id)));
    const curId =
      typeof sessionRow.current_question_id === 'string' ? sessionRow.current_question_id : null;
    const currentQuestion = curId && !answeredIdSet.has(curId) ? qById.get(curId) ?? null : null;

    const sessionRecords: AnsweredRecord[] = answeredList.map((a) => ({
      questionId: String(a.question_id),
      conceptSlug: String(a.concept_slug),
      difficulty: a.difficulty as Difficulty,
      isCorrect: Boolean(a.is_correct),
      hintsUsed: Number(a.hints_used ?? 0),
      confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
    }));
    const estimate = estimateSkillLevel(sessionRecords);
    const sessionSummary = buildSessionSummary(sessionRecords, estimate);

    return json({
      session: sessionRow,
      reviewItems,
      currentQuestion,
      estimate,
      sessionSummary,
      practiceBankTotal,
    });
  }

  if (req.method === 'POST' && subPath === '/answer') {
    const body = (await req.json().catch(() => ({}))) as {
      sessionId?: string;
      questionId?: string;
      submittedAnswer?: string;
      hintsUsed?: number;
      confidenceRating?: number;
      assistedByTutor?: boolean;
    };
    const assistedByTutor = Boolean(body.assistedByTutor);
    const sessionId = String(body.sessionId ?? '').trim();
    const questionId = String(body.questionId ?? '').trim();
    const submittedAnswer = String(body.submittedAnswer ?? '').trim();
    const hintsUsed = Math.max(0, Math.min(3, Number(body.hintsUsed ?? 0) || 0));
    const confidenceRating =
      typeof body.confidenceRating === 'number'
        ? Math.max(1, Math.min(5, Math.round(body.confidenceRating)))
        : undefined;

    if (!sessionId || !questionId || !submittedAnswer) {
      return json({ error: 'Missing required answer fields.' }, 400);
    }

    const { data: sessionRow } = await db
      .from('assessment_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!sessionRow) return json({ error: 'Assessment session not found.' }, 404);

    const { data: qRow } = await db.from('questions').select('*').eq('id', questionId).maybeSingle();
    if (!qRow) return json({ error: 'Question not found.' }, 404);

    const { data: keyRow } = await db
      .from('question_answer_keys')
      .select('*')
      .eq('question_id', questionId)
      .maybeSingle();
    if (!keyRow) return json({ error: 'Answer key missing for question.' }, 500);

    const mappedQuestion = mapQuestionRow(qRow as Record<string, unknown>);

    // IMMUTABILITY CHECK: prevent resubmission / duplicate scoring for (session_id, question_id)
    const { data: existingAnswer } = await db
      .from('assessment_answers')
      .select('*')
      .eq('session_id', sessionId)
      .eq('question_id', questionId)
      .eq('user_id', userId)
      .maybeSingle();

    const buildDuplicateResponse = async (savedAns: Record<string, unknown>) => {
      const [{ data: sessAnswers }, { data: allRows }] = await Promise.all([
        db
          .from('assessment_answers')
          .select('*')
          .eq('session_id', sessionId)
          .eq('user_id', userId)
          .order('question_position', { ascending: true }),
        db
          .from('questions')
          .select('*')
          .eq('skill_slug', sessionRow.skill_slug)
          .eq('review_status', 'reviewed'),
      ]);
      const allPool = (allRows ?? []).map((r) => mapQuestionRow(r as Record<string, unknown>));
      const practicePool = allPool.filter((q) => !q.isInitial);
      const qRecords: AnsweredRecord[] = (sessAnswers ?? []).map((a) => ({
        questionId: String(a.question_id),
        conceptSlug: String(a.concept_slug),
        difficulty: a.difficulty as Difficulty,
        isCorrect: Boolean(a.is_correct),
        hintsUsed: Number(a.hints_used ?? 0),
        confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
      }));
      const curEstimate = estimateSkillLevel(qRecords);
      const reviewItem = buildReviewItemFromRow({
        ansRow: savedAns,
        fallbackPos: qRecords.length,
        question: mappedQuestion,
        keyRow: keyRow as Record<string, unknown>,
        skillSlug: String(sessionRow.skill_slug),
      });
      const curId =
        typeof sessionRow.current_question_id === 'string' ? sessionRow.current_question_id : null;
      const curQ =
        curId && curId !== questionId ? allPool.find((q) => q.id === curId) ?? null : null;

      return json({
        alreadySubmitted: true,
        isCorrect: reviewItem.isCorrect,
        scorePct: reviewItem.scorePct,
        correctOption: reviewItem.correctOption,
        explanation: reviewItem.explanation,
        reasoningSteps: reviewItem.reasoningSteps,
        rubricBreakdown: reviewItem.rubricBreakdown,
        uncertaintyNote: reviewItem.uncertaintyNote,
        mistakeAnalysis: reviewItem.mistakeAnalysis,
        learningTip: reviewItem.learningTip,
        questionPosition: reviewItem.position,
        submittedAt: reviewItem.submittedAt,
        reviewItem,
        estimate: curEstimate,
        sessionSummary: buildSessionSummary(qRecords, curEstimate),
        answeredCount: qRecords.length,
        practiceAnsweredCount: qRecords.filter((r) => practicePool.some((p) => p.id === r.questionId)).length,
        practiceBankTotal: practicePool.length,
        isCompleted: sessionRow.status === 'completed',
        nextQuestion: curQ,
        selectionReason: 'Answer already submitted for this question. Showing your saved result.',
      });
    };

    if (existingAnswer) {
      return await buildDuplicateResponse(existingAnswer as Record<string, unknown>);
    }

    const graded = gradeAnswer(submittedAnswer, String(qRow.question_type), keyRow as Record<string, unknown>);
    const mistakeAnalysis = classifyMistake({
      skillSlug: String(sessionRow.skill_slug),
      conceptSlug: String(qRow.concept_slug),
      questionType: String(qRow.question_type),
      scenario: typeof qRow.scenario === 'string' ? qRow.scenario : undefined,
      prompt: typeof qRow.prompt === 'string' ? qRow.prompt : undefined,
      codeSnippet: typeof qRow.code_snippet === 'string' ? qRow.code_snippet : undefined,
      actual: submittedAnswer,
      expected: graded.correctSummary,
      isCorrect: graded.isCorrect,
      correctOrder: Array.isArray(keyRow.correct_order) ? (keyRow.correct_order as string[]) : undefined,
      correctOptions: Array.isArray(keyRow.correct_options) ? (keyRow.correct_options as string[]) : undefined,
      partialOptions: Array.isArray(keyRow.partial_options) ? (keyRow.partial_options as string[]) : undefined,
      numericAnswer: typeof keyRow.numeric_answer === 'number' ? keyRow.numeric_answer : undefined,
      rubricBreakdown: Array.isArray(graded.rubricBreakdown)
        ? graded.rubricBreakdown.map((r) => ({ label: r.label, matched: r.matched }))
        : undefined,
      reasoningSteps: Array.isArray(keyRow.reasoning_steps) ? (keyRow.reasoning_steps as string[]) : undefined,
      hintsUsed,
      confidenceRating,
    });
    const learningTip = buildLearningTip(
      String(qRow.concept_slug),
      mistakeAnalysis,
      mappedQuestion.hints
    );

    const { count: priorCount } = await db
      .from('assessment_answers')
      .select('id', { count: 'exact', head: true })
      .eq('session_id', sessionId)
      .eq('user_id', userId);
    const questionPosition = (priorCount ?? 0) + 1;

    const feedbackSnapshot = {
      correctOption: graded.correctSummary,
      explanation: graded.explanation,
      reasoningSteps: Array.isArray(keyRow.reasoning_steps) ? keyRow.reasoning_steps : undefined,
      rubricBreakdown: graded.rubricBreakdown,
      uncertaintyNote: graded.uncertaintyNote,
      mistakeAnalysis,
      learningTip,
    };

    const { data: insertedAns, error: ansErr } = await db
      .from('assessment_answers')
      .insert({
        session_id: sessionId,
        user_id: userId,
        question_id: questionId,
        question_position: questionPosition,
        skill_slug: sessionRow.skill_slug,
        concept_slug: qRow.concept_slug,
        difficulty: qRow.difficulty,
        submitted_answer: submittedAnswer,
        is_correct: graded.isCorrect,
        score_pct: graded.scorePct,
        hints_used: hintsUsed,
        confidence_rating: confidenceRating ?? null,
        mistake_category: mistakeAnalysis?.category ?? null,
        feedback_json: feedbackSnapshot,
      })
      .select()
      .single();

    if (ansErr) {
      // Handle concurrent duplicate submit race cleanly (unique violation 23505)
      if ((ansErr as { code?: string }).code === '23505') {
        const { data: raced } = await db
          .from('assessment_answers')
          .select('*')
          .eq('session_id', sessionId)
          .eq('question_id', questionId)
          .eq('user_id', userId)
          .maybeSingle();
        if (raced) return await buildDuplicateResponse(raced as Record<string, unknown>);
      }
      return json({ error: 'Failed to save assessment answer.' }, 500);
    }

    const [{ data: allUserAnswers }, { data: allRows }] = await Promise.all([
      db.from('assessment_answers').select('*').eq('user_id', userId).eq('skill_slug', sessionRow.skill_slug).order('created_at', { ascending: true }),
      db.from('questions').select('*').eq('skill_slug', sessionRow.skill_slug).eq('review_status', 'reviewed'),
    ]);

    const allPool = (allRows ?? []).map((r) => mapQuestionRow(r as Record<string, unknown>));
    const diagnosticPool = allPool.filter((q) => q.isInitial);
    const practicePool = allPool.filter((q) => !q.isInitial);
    const practiceIds = new Set(practicePool.map((q) => q.id));

    const historyRecords: AnsweredRecord[] = (allUserAnswers ?? []).map((a) => ({
      questionId: String(a.question_id),
      conceptSlug: String(a.concept_slug),
      difficulty: a.difficulty as Difficulty,
      isCorrect: Boolean(a.is_correct),
      hintsUsed: Number(a.hints_used ?? 0),
      confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
    }));

    const sessionRecords: AnsweredRecord[] = (allUserAnswers ?? [])
      .filter((a) => a.session_id === sessionId)
      .map((a) => ({
        questionId: String(a.question_id),
        conceptSlug: String(a.concept_slug),
        difficulty: a.difficulty as Difficulty,
        isCorrect: Boolean(a.is_correct),
        hintsUsed: Number(a.hints_used ?? 0),
        confidenceRating: a.confidence_rating ? Number(a.confidence_rating) : undefined,
      }));

    const answeredPracticeIds = new Set(
      historyRecords.filter((h) => practiceIds.has(h.questionId)).map((h) => h.questionId)
    );

    const mode = sessionRow.mode as AssessmentMode;
    const estimate = estimateSkillLevel(mode === 'initial' ? sessionRecords : historyRecords);
    const recDiff = levelToRecommendedDifficulty(estimate.level);

    let activePool = practicePool;
    let usedIds = new Set<string>(answeredPracticeIds);
    if (mode === 'initial') {
      activePool = diagnosticPool;
      usedIds = new Set(sessionRecords.map((a) => a.questionId));
    } else if (mode === 'mistakes') {
      const latestByQ = new Map<string, boolean>();
      for (const h of historyRecords) latestByQ.set(h.questionId, h.isCorrect);
      const sessionDone = new Set(sessionRecords.map((s) => s.questionId));
      activePool = allPool.filter((q) => latestByQ.get(q.id) === false && !sessionDone.has(q.id));
      usedIds = new Set();
    } else if (mode === 'practice') {
      // Track answered items in this session without repeating already mastered ones from earlier sessions when resuming
      usedIds = new Set(answeredPracticeIds);
    }

    const reachedTarget =
      mode === 'initial'
        ? sessionRecords.length >= 5
        : mode === 'mistakes'
        ? activePool.length === 0
        : sessionRecords.length >= practicePool.length;
    const nextSel = reachedTarget
      ? { question: null, reason: 'Session completed.', chosenDifficulty: recDiff }
      : selectAdaptiveQuestion(activePool, usedIds, historyRecords, mode, recDiff);

    const isCompleted = reachedTarget || nextSel.question === null;

    const existingOrder = Array.isArray(sessionRow.question_order)
      ? (sessionRow.question_order as string[])
      : [];
    const updatedOrder = [...existingOrder];
    if (!updatedOrder.includes(questionId)) updatedOrder.push(questionId);
    if (nextSel.question && !updatedOrder.includes(nextSel.question.id)) {
      updatedOrder.push(nextSel.question.id);
    }

    await db
      .from('assessment_sessions')
      .update({
        status: isCompleted ? 'completed' : 'in_progress',
        score: estimate.score,
        estimated_level: estimate.level,
        explanation: estimate.explanation,
        question_order: updatedOrder,
        current_question_id: nextSel.question?.id ?? null,
        assisted_by_tutor: Boolean(sessionRow.assisted_by_tutor || assistedByTutor),
        completed_at: isCompleted ? new Date().toISOString() : null,
      })
      .eq('id', sessionId);

    // Always keep user_skills updated as evidence arrives
    await db.from('user_skills').upsert(
      {
        user_id: userId,
        skill_slug: sessionRow.skill_slug,
        skill_name: SKILL_NAMES[String(sessionRow.skill_slug)] ?? String(sessionRow.skill_slug),
        is_custom: false,
        estimated_level: estimate.level,
        confidence_rating: confidenceRating ?? null,
        last_assessed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,skill_slug' }
    );

    if (mode === 'initial' && sessionRecords.length >= 5) {
      await db.from('user_achievements').upsert(
        { user_id: userId, achievement_slug: 'initial-explorer' },
        { onConflict: 'user_id,achievement_slug' }
      );
    }

    const sessionSummary = buildSessionSummary(sessionRecords, estimate);
    const diagnosticSummary =
      mode === 'initial' && isCompleted
        ? {
            correct: sessionSummary.correctCount,
            incorrect: sessionSummary.incorrectCount,
            accuracyPct: sessionSummary.accuracyPct,
            demonstratedConcepts: sessionSummary.demonstratedConcepts,
            weakConcepts: sessionSummary.weakConcepts,
            preliminaryLevel: estimate.level,
            recommendedPracticeDifficulty: recDiff,
          }
        : undefined;

    const submittedAt = String(insertedAns?.created_at ?? new Date().toISOString());
    const reviewItem = {
      position: questionPosition,
      questionId,
      question: mappedQuestion,
      submittedAnswer,
      isCorrect: graded.isCorrect,
      scorePct: graded.scorePct,
      correctOption: graded.correctSummary,
      explanation: graded.explanation,
      reasoningSteps: Array.isArray(keyRow.reasoning_steps) ? keyRow.reasoning_steps : undefined,
      rubricBreakdown: graded.rubricBreakdown,
      uncertaintyNote: graded.uncertaintyNote,
      mistakeAnalysis,
      learningTip,
      hintsUsed,
      confidenceRating,
      submittedAt,
    };

    return json({
      alreadySubmitted: false,
      isCorrect: graded.isCorrect,
      scorePct: graded.scorePct,
      correctOption: graded.correctSummary,
      explanation: graded.explanation,
      reasoningSteps: Array.isArray(keyRow.reasoning_steps) ? keyRow.reasoning_steps : undefined,
      rubricBreakdown: graded.rubricBreakdown,
      uncertaintyNote: graded.uncertaintyNote,
      mistakeAnalysis,
      learningTip,
      questionPosition,
      submittedAt,
      reviewItem,
      estimate,
      diagnosticSummary,
      sessionSummary,
      answeredCount: mode === 'initial' ? sessionRecords.length : answeredPracticeIds.size,
      practiceAnsweredCount: answeredPracticeIds.size,
      practiceBankTotal: practicePool.length,
      isCompleted,
      nextQuestion: nextSel.question,
      selectionReason: nextSel.reason,
    });
  }

  return json({ error: 'Not found.' }, 404);
});
