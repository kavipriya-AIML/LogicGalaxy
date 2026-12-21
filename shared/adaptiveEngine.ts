export type Difficulty = 'easy' | 'medium' | 'hard';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'More Evidence Needed';
export type ConceptStatus = 'Demonstrated' | 'Needs Practice' | 'More Evidence Needed';

export interface AdaptiveQuestionRef {
  id: string;
  conceptSlug: string;
  difficulty: Difficulty;
  isInitial?: boolean;
  initialOrder?: number;
}

export interface AnsweredRecord {
  questionId: string;
  conceptSlug: string;
  difficulty: Difficulty;
  isCorrect: boolean;
  hintsUsed: number;
  confidenceRating?: number;
}

export interface ConceptEvidenceSummary {
  conceptSlug: string;
  correct: number;
  total: number;
  status: ConceptStatus;
}

export interface SkillEstimateResult {
  level: SkillLevel;
  score: number; // 0-100
  isPreliminary: boolean;
  explanation: string;
  conceptBreakdown: Record<string, ConceptEvidenceSummary>;
}

const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  easy: 1.0,
  medium: 1.5,
  hard: 2.0,
};

const NEXT_HARDER: Record<Difficulty, Difficulty> = {
  easy: 'medium',
  medium: 'hard',
  hard: 'hard',
};

const NEXT_EASIER: Record<Difficulty, Difficulty> = {
  easy: 'easy',
  medium: 'easy',
  hard: 'medium',
};

/**
 * Transparent adaptive question selection using:
 * - correctness of the most recent answer
 * - hints used (heavy hint usage prevents escalation)
 * - concepts with prior failed attempts or no evidence yet
 * - total evidence available
 */
export function selectNextQuestion<T extends AdaptiveQuestionRef>(params: {
  pool: T[];
  answered: AnsweredRecord[];
  preferredConcept?: string;
  targetDifficulty?: Difficulty;
}): { question: T | null; reason: string; chosenDifficulty: Difficulty } {
  const { pool, answered, preferredConcept, targetDifficulty } = params;
  const answeredIds = new Set(answered.map((a) => a.questionId));
  const remaining = pool.filter((q) => !answeredIds.has(q.id));

  if (remaining.length === 0) {
    return { question: null, reason: 'All available questions in this skill pool have been answered.', chosenDifficulty: 'medium' };
  }

  // First 5 questions: initial diagnostic sequence covering distinct concepts
  if (answered.length < 5) {
    const initialRemaining = remaining
      .filter((q) => q.isInitial)
      .sort((a, b) => (a.initialOrder ?? 99) - (b.initialOrder ?? 99));
    if (initialRemaining.length > 0) {
      const next = initialRemaining[0];
      return {
        question: next,
        reason: `Initial assessment (${answered.length + 1}/5) covering concept "${next.conceptSlug}".`,
        chosenDifficulty: next.difficulty,
      };
    }
  }

  // Determine target difficulty transparently
  let chosenDifficulty: Difficulty = targetDifficulty ?? 'medium';
  let reason = 'Balanced medium check for broader concept evidence.';

  if (!targetDifficulty && answered.length > 0) {
    const last = answered[answered.length - 1];
    const conf = last.confidenceRating ?? 3;
    if (last.isCorrect && last.hintsUsed === 0) {
      if (conf <= 2) {
        chosenDifficulty = last.difficulty;
        reason = `Previous ${last.difficulty} answer was correct with low self-reported confidence (${conf}/5) -> reinforcing at ${chosenDifficulty} to confirm mastery.`;
      } else {
        chosenDifficulty = NEXT_HARDER[last.difficulty];
        reason = `Previous ${last.difficulty} question answered correctly without hints (confidence ${conf}/5) -> stepping up to ${chosenDifficulty}.`;
      }
    } else if (last.isCorrect && last.hintsUsed > 0) {
      chosenDifficulty = last.difficulty;
      reason = `Previous answer was correct using ${last.hintsUsed} hint(s) -> reinforcing at ${chosenDifficulty} difficulty.`;
    } else {
      chosenDifficulty = NEXT_EASIER[last.difficulty];
      if (conf >= 4) {
        reason = `Previous answer on "${last.conceptSlug}" was incorrect despite high confidence (${conf}/5) -> targeting ${chosenDifficulty} concept review.`;
      } else {
        reason = `Previous answer on "${last.conceptSlug}" was incorrect -> targeting ${chosenDifficulty} follow-up practice.`;
      }
    }
  }

  // Prioritize preferred concept if valid, or concepts with failures/missing evidence
  const conceptStats = new Map<string, { attempts: number; fails: number }>();
  for (const a of answered) {
    const s = conceptStats.get(a.conceptSlug) ?? { attempts: 0, fails: 0 };
    s.attempts++;
    if (!a.isCorrect) s.fails++;
    conceptStats.set(a.conceptSlug, s);
  }

  const lastFailedConcept =
    answered.length > 0 && !answered[answered.length - 1].isCorrect
      ? answered[answered.length - 1].conceptSlug
      : undefined;

  const scoreCandidate = (q: T): number => {
    let score = 0;
    if (q.difficulty === chosenDifficulty) score += 40;
    else if (q.difficulty === 'medium') score += 15;

    if (preferredConcept && q.conceptSlug === preferredConcept) score += 30;
    if (lastFailedConcept && q.conceptSlug === lastFailedConcept) score += 25;

    const stats = conceptStats.get(q.conceptSlug);
    if (!stats) score += 20; // unseen concept -> gather evidence
    else if (stats.fails > 0) score += 15;
    return score;
  };

  const sorted = [...remaining].sort((a, b) => scoreCandidate(b) - scoreCandidate(a));
  return {
    question: sorted[0],
    reason,
    chosenDifficulty: sorted[0].difficulty,
  };
}

/**
 * Transparent skill level estimator.
 * Scoring rule:
 * - Weighted points per question: easy=1.0, medium=1.5, hard=2.0
 * - Correct answer earns weight minus min(0.45, 0.15 * hintsUsed) * weight
 * - Score = round((earned / maxPossible) * 100)
 * - Fewer than 3 answers => "More Evidence Needed"
 * - <50 => "Beginner", 50..79 => "Intermediate", >=80 with >=1 medium/hard correct => "Advanced" (else "Intermediate")
 */
export function estimateSkillLevel(answers: AnsweredRecord[]): SkillEstimateResult {
  const conceptBreakdown: Record<string, ConceptEvidenceSummary> = {};

  for (const a of answers) {
    const entry = conceptBreakdown[a.conceptSlug] ?? {
      conceptSlug: a.conceptSlug,
      correct: 0,
      total: 0,
      status: 'More Evidence Needed' as ConceptStatus,
    };
    entry.total += 1;
    if (a.isCorrect) entry.correct += 1;
    if (entry.correct >= 1 && entry.correct / entry.total >= 0.6) {
      entry.status = 'Demonstrated';
    } else if (entry.total >= 1 && entry.correct === 0) {
      entry.status = 'Needs Practice';
    } else {
      entry.status = 'Needs Practice';
    }
    conceptBreakdown[a.conceptSlug] = entry;
  }

  if (answers.length === 0) {
    return {
      level: 'More Evidence Needed',
      score: 0,
      isPreliminary: true,
      explanation: 'No assessment answers recorded yet. Complete the 5-question initial check to generate a preliminary estimate.',
      conceptBreakdown,
    };
  }

  let maxWeight = 0;
  let earnedWeight = 0;
  let correctCount = 0;
  let hasMediumOrHardCorrect = false;
  let totalHints = 0;

  for (const a of answers) {
    const w = DIFFICULTY_WEIGHT[a.difficulty];
    maxWeight += w;
    totalHints += a.hintsUsed;
    if (a.isCorrect) {
      correctCount++;
      if (a.difficulty === 'medium' || a.difficulty === 'hard') {
        hasMediumOrHardCorrect = true;
      }
      const hintPenalty = Math.min(0.45, a.hintsUsed * 0.15);
      earnedWeight += w * (1 - hintPenalty);
    }
  }

  const score = maxWeight > 0 ? Math.round((earnedWeight / maxWeight) * 100) : 0;
  const isPreliminary = answers.length <= 5;

  if (answers.length < 3) {
    return {
      level: 'More Evidence Needed',
      score,
      isPreliminary: true,
      explanation: `Only ${answers.length} question(s) answered so far (${correctCount} correct). At least 3 answers are needed for an initial estimate.`,
      conceptBreakdown,
    };
  }

  let level: SkillLevel;
  if (score < 50) {
    level = 'Beginner';
  } else if (score >= 80 && hasMediumOrHardCorrect) {
    level = 'Advanced';
  } else {
    level = 'Intermediate';
  }

  const demonstrated = Object.values(conceptBreakdown)
    .filter((c) => c.status === 'Demonstrated')
    .map((c) => c.conceptSlug);
  const needsPractice = Object.values(conceptBreakdown)
    .filter((c) => c.status === 'Needs Practice')
    .map((c) => c.conceptSlug);

  const prelimNote = isPreliminary
    ? 'Preliminary estimate based on 5 or fewer questions — complete practice labs and What If Lab challenges for stronger evidence.'
    : `Based on ${answers.length} recorded assessment answers.`;

  const parts = [
    `${correctCount}/${answers.length} correct (weighted score ${score}%${totalHints > 0 ? `, ${totalHints} hint(s) used` : ''}).`,
    demonstrated.length > 0 ? `Demonstrated: ${demonstrated.join(', ')}.` : '',
    needsPractice.length > 0 ? `Needs practice: ${needsPractice.join(', ')}.` : '',
    prelimNote,
  ].filter(Boolean);

  return {
    level,
    score,
    isPreliminary,
    explanation: parts.join(' '),
    conceptBreakdown,
  };
}

/**
 * Validates an AI-suggested follow-up question target against supported concepts and difficulty.
 */
export function validateAISuggestedFollowUp(
  suggestion: { conceptSlug?: string; difficulty?: string },
  validConcepts: string[]
): { valid: boolean; conceptSlug?: string; difficulty?: Difficulty } {
  const validDiffs: Difficulty[] = ['easy', 'medium', 'hard'];
  const conceptOk = !!suggestion.conceptSlug && validConcepts.includes(suggestion.conceptSlug);
  const diffOk = !!suggestion.difficulty && validDiffs.includes(suggestion.difficulty as Difficulty);
  if (!conceptOk || !diffOk) {
    return { valid: false };
  }
  return {
    valid: true,
    conceptSlug: suggestion.conceptSlug,
    difficulty: suggestion.difficulty as Difficulty,
  };
}
