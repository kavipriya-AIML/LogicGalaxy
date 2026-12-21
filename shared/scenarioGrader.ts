export type ScenarioQuestionType =
  | 'multiple_choice'
  | 'scenario_mcq'
  | 'multi_select'
  | 'situational_judgment'
  | 'numerical'
  | 'short_written'
  | 'ordering'
  | 'code_output'
  | 'debugging';

export interface RubricCriterion {
  label: string;
  keywords: string[];
  weight: number;
}

export interface QuestionAnswerKey {
  questionType?: ScenarioQuestionType;
  correctOption: string;
  explanation: string;
  correctOptions?: string[];
  numericAnswer?: number;
  numericTolerance?: number;
  numericUnit?: string;
  correctOrder?: string[];
  rubricCriteria?: RubricCriterion[];
  minWords?: number;
  partialOptions?: Record<string, string>;
  uncertaintyNote?: string;
  reasoningSteps?: string[];
}

export interface RubricCriterionResult {
  label: string;
  matched: boolean;
  weight: number;
  matchedKeywords: string[];
}

export interface ScenarioGradeResult {
  isCorrect: boolean;
  scorePct: number;
  correctSummary: string;
  explanation: string;
  rubricBreakdown?: RubricCriterionResult[];
  uncertaintyNote?: string;
  partialFeedback?: string;
}

export function parseNumericSubmission(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/,/g, '')
    .replace(/[₹$€£%]/g, '')
    .replace(/\s*(units?|hrs?|hours?|days?|mins?|minutes?|points?|items?|percent|pct)\s*$/i, '')
    .trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function parseListSubmission(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((x) => String(x).trim()).filter(Boolean);
      }
    } catch {
      // fall through to delimiter split
    }
  }
  return trimmed
    .split('||')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function gradeScenarioAnswer(
  submittedAnswer: string,
  key: QuestionAnswerKey
): ScenarioGradeResult {
  const qType = key.questionType ?? 'multiple_choice';

  if (qType === 'numerical' && typeof key.numericAnswer === 'number') {
    const parsed = parseNumericSubmission(submittedAnswer);
    const tol = key.numericTolerance ?? 0.01;
    const unitSuffix = key.numericUnit ? ` ${key.numericUnit}` : '';
    if (parsed === null) {
      return {
        isCorrect: false,
        scorePct: 0,
        correctSummary: `${key.numericAnswer}${unitSuffix}`,
        explanation: `Could not parse a valid number from "${submittedAnswer}". ${key.explanation}`,
      };
    }
    const diff = Math.abs(parsed - key.numericAnswer);
    const isCorrect = diff <= tol;
    return {
      isCorrect,
      scorePct: isCorrect ? 100 : 0,
      correctSummary: `${key.numericAnswer}${unitSuffix}`,
      explanation: key.explanation,
    };
  }

  if (qType === 'multi_select' && Array.isArray(key.correctOptions)) {
    const expectedSet = new Set(key.correctOptions.map((o) => o.trim().toLowerCase()));
    const submittedItems = parseListSubmission(submittedAnswer);
    const submittedSet = new Set(submittedItems.map((o) => o.toLowerCase()));

    let hits = 0;
    let wrong = 0;
    for (const s of submittedSet) {
      if (expectedSet.has(s)) hits++;
      else wrong++;
    }
    const isCorrect = hits === expectedSet.size && wrong === 0;
    const rawPct = expectedSet.size > 0 ? Math.max(0, Math.round(((hits - wrong * 0.5) / expectedSet.size) * 100)) : 0;

    return {
      isCorrect,
      scorePct: isCorrect ? 100 : Math.min(90, rawPct),
      correctSummary: key.correctOptions.join(', '),
      explanation: key.explanation,
    };
  }

  if (qType === 'ordering' && Array.isArray(key.correctOrder)) {
    const submittedOrder = parseListSubmission(submittedAnswer);
    const expected = key.correctOrder.map((s) => s.trim());
    const exactMatch =
      submittedOrder.length === expected.length &&
      submittedOrder.every((item, idx) => item.toLowerCase() === expected[idx].toLowerCase());
    let positionalMatches = 0;
    for (let i = 0; i < Math.min(submittedOrder.length, expected.length); i++) {
      if (submittedOrder[i].toLowerCase() === expected[i].toLowerCase()) positionalMatches++;
    }
    const scorePct = expected.length > 0 ? Math.round((positionalMatches / expected.length) * 100) : 0;

    return {
      isCorrect: exactMatch,
      scorePct: exactMatch ? 100 : scorePct,
      correctSummary: expected.join(' → '),
      explanation: key.explanation,
    };
  }

  if (qType === 'short_written' && Array.isArray(key.rubricCriteria)) {
    const text = submittedAnswer.trim();
    const lower = text.toLowerCase();
    const words = text ? text.split(/\s+/).filter(Boolean) : [];
    const minWords = key.minWords ?? 8;

    let totalWeight = 0;
    let earnedWeight = 0;
    const breakdown: RubricCriterionResult[] = key.rubricCriteria.map((criterion) => {
      totalWeight += criterion.weight;
      const matchedKeywords = criterion.keywords.filter((kw) =>
        lower.includes(kw.toLowerCase())
      );
      const matched = matchedKeywords.length > 0;
      if (matched) earnedWeight += criterion.weight;
      return {
        label: criterion.label,
        matched,
        weight: criterion.weight,
        matchedKeywords,
      };
    });

    const meetsLength = words.length >= minWords;
    const rubricPct = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
    const scorePct = meetsLength ? rubricPct : Math.min(rubricPct, 40);
    const isCorrect = meetsLength && scorePct >= 65;

    return {
      isCorrect,
      scorePct,
      correctSummary: key.correctOption,
      explanation: key.explanation,
      rubricBreakdown: breakdown,
      uncertaintyNote:
        key.uncertaintyNote ??
        'Automated rubric feedback checks key clarity and structure signals. Written responses can have multiple valid phrasings, so treat this as developmental guidance rather than an exact score.',
    };
  }

  // Standard MCQ / Scenario MCQ / Situational Judgment / Code Output / Debugging
  const isCorrect =
    submittedAnswer.trim().toLowerCase() === key.correctOption.trim().toLowerCase();
  const partialFeedback =
    !isCorrect && key.partialOptions ? key.partialOptions[submittedAnswer] : undefined;

  return {
    isCorrect,
    scorePct: isCorrect ? 100 : partialFeedback ? 50 : 0,
    correctSummary: key.correctOption,
    explanation: key.explanation,
    partialFeedback,
  };
}
