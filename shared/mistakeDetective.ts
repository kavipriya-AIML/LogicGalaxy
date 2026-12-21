export type MistakeCategory =
  | 'Syntax error'
  | 'Concept misunderstanding'
  | 'Incorrect logic'
  | 'Missing edge case'
  | 'Misread requirement'
  | 'Calculation mistake'
  | 'Incorrect formula'
  | 'Incorrect units'
  | 'Tone mismatch'
  | 'Unclear wording'
  | 'Missing information'
  | 'Weak organization'
  | 'Invalid assumption'
  | 'Contradiction'
  | 'Missing constraint'
  | 'Overgeneralization / converse fallacy'
  | 'Missed valid deduction'
  | 'Flipped conditional'
  | 'Reversed order'
  | 'Swapped adjacent items'
  | 'Incomplete selection'
  | 'Over-inclusive selection'
  | 'Inverted selection criteria'
  | 'Sign inversion'
  | 'Solved for complement'
  | 'Off-by-one boundary error'
  | 'Rounding or step slip'
  | 'Type coercion or division slip'
  | 'Scope or state-tracking slip'
  | 'Join or clause mismatch'
  | 'Partial trade-off'
  | 'Avoidant or unilateral choice'
  | 'Urgency bias';

export interface MistakeAnalysis {
  category: MistakeCategory;
  confidence: 'low' | 'medium';
  explanation: string;
  evidence: string;
  followUpQuestion?: string;
}

export type MistakeDomainLanguage =
  | 'python'
  | 'sql'
  | 'javascript'
  | 'java'
  | 'multiple_choice'
  | 'aptitude'
  | 'communication'
  | 'logic'
  | 'teamwork'
  | 'leadership';

export interface MistakeAnalyzeParams {
  language: MistakeDomainLanguage;
  skillSlug?: string;
  questionType?: string;
  prompt?: string;
  scenario?: string;
  code?: string;
  options?: string[];
  expected?: string;
  actual?: string;
  correctOrder?: string[];
  correctOptions?: string[];
  partialOptions?: string[];
  numericAnswer?: number;
  rubricBreakdown?: Array<{ label: string; matched: boolean }>;
  reasoningSteps?: string[];
  visualizationData?: Record<string, unknown>;
  errorMessage?: string;
  concept?: string;
  hintsUsed?: number;
  confidenceRating?: number;
  isCorrect: boolean;
  isWhatIf?: boolean;
}

function splitList(raw: string): string[] {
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

function truncate(text: string, max = 110): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned;
}

function parseCleanNumber(raw: string): number {
  return Number(raw.replace(/,/g, '').replace(/[₹$€£%]/g, '').trim());
}

function formatConcept(concept?: string): string {
  return (concept ?? 'this concept').replace(/-/g, ' ');
}

function withCalibration(
  analysis: MistakeAnalysis,
  confidenceRating?: number,
  hintsUsed?: number
): MistakeAnalysis {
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
  return {
    ...analysis,
    evidence: `${analysis.evidence} ${notes.join(' ')}`,
  };
}

function extractScenarioNumbers(text: string): number[] {
  const matches = text.match(/-?\d[\d,]*(?:\.\d+)?/g) ?? [];
  const nums: number[] = [];
  for (const m of matches) {
    const n = Number(m.replace(/,/g, ''));
    if (Number.isFinite(n) && n !== 0) nums.push(n);
  }
  return nums;
}

function firstReasoningStep(steps?: string[]): string | null {
  if (!Array.isArray(steps) || steps.length === 0) return null;
  const s = String(steps[0] ?? '').trim();
  return s.length > 0 ? s : null;
}

function hasStrongQuantifier(text: string): boolean {
  return /\b(all|every|always|must|definitely|guaranteed|certainly|never|none|no\s+\w+\s+(is|are|can)|impossible|only\s+if)\b/i.test(
    text
  );
}

function hasCautiousQuantifier(text: string): boolean {
  return /\b(some|may|might|could|possibly|possible|at least|not necessarily|cannot|can't|insufficient|neither|uncertain|does not guarantee|doesn't guarantee|may not)\b/i.test(
    text
  );
}

function isUndeterminedOption(text: string): boolean {
  return /\b(cannot be determined|cannot determine|can't be determined|insufficient|not enough information|none of the above|neither|uncertain|indeterminate|impossible to tell|no valid conclusion)\b/i.test(
    text
  );
}

function hasConditionalLanguage(text: string): boolean {
  return /\b(if|only if|unless|implies|therefore|then)\b/i.test(text);
}

function isAvoidantOrUnilateral(text: string): boolean {
  return /\b(ignore|repeat the exact same|blame|wait until|avoid|do it yourself|do everything yourself|take over|all caps|change the topic|skip it|say nothing|keep quiet|tell them to figure it out|punish|refuse|escalate immediately without)\b/i.test(
    text
  );
}

function isLowPriorityTask(text: string): boolean {
  return /\b(organize old|color-code|clean up inbox|reorganize folders|minor typo|social media|decorat|archive old|low-impact|polish slides for next)\b/i.test(
    text
  );
}

function detectOppositeDirection(actual: string, expected: string): string | null {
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

function analyzeOrdering(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  const chosen = splitList(params.actual ?? '');
  const expected =
    Array.isArray(params.correctOrder) && params.correctOrder.length > 0
      ? params.correctOrder.map((x) => x.trim())
      : splitList(params.expected ?? '');

  if (chosen.length < 2 || expected.length < 2) return null;

  const cLow = chosen.map((s) => s.toLowerCase());
  const eLow = expected.map((s) => s.toLowerCase());

  // Exact reverse
  const isReverse =
    cLow.length === eLow.length &&
    cLow.every((item, i) => item === eLow[eLow.length - 1 - i]);
  if (isReverse) {
    return withCalibration(
      {
        category: 'Reversed order',
        confidence: 'medium',
        explanation:
          'You likely read the constraints or sequence direction in reverse — your entire arrangement is the exact mirror image of the required order.',
        evidence: `Your order "${chosen.join(' → ')}" is the exact reverse of "${expected.join(' → ')}".`,
        followUpQuestion: 'Which item must come FIRST according to the starting rule?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // Count slot matches and locate first broken pair
  let matches = 0;
  for (let i = 0; i < Math.min(cLow.length, eLow.length); i++) {
    if (cLow[i] === eLow[i]) matches++;
  }

  const expectedPos = new Map<string, number>();
  eLow.forEach((item, idx) => expectedPos.set(item, idx));

  let brokenEarly = '';
  let brokenLate = '';
  for (let i = 0; i < chosen.length && !brokenEarly; i++) {
    const posI = expectedPos.get(cLow[i]);
    if (posI === undefined) continue;
    for (let j = i + 1; j < chosen.length; j++) {
      const posJ = expectedPos.get(cLow[j]);
      if (posJ === undefined) continue;
      if (posI > posJ) {
        brokenEarly = chosen[i];
        brokenLate = chosen[j];
        break;
      }
    }
  }

  // Exactly 1 adjacent swap
  let adjacentSwap: [string, string] | null = null;
  if (cLow.length === eLow.length && matches === eLow.length - 2) {
    for (let i = 0; i < cLow.length - 1; i++) {
      if (cLow[i] === eLow[i + 1] && cLow[i + 1] === eLow[i]) {
        adjacentSwap = [chosen[i], chosen[i + 1]];
        break;
      }
    }
  }

  if (adjacentSwap) {
    return withCalibration(
      {
        category: 'Missing constraint',
        confidence: 'medium',
        explanation: `Almost right — ${matches}/${expected.length} positions matched, and only "${adjacentSwap[0]}" and "${adjacentSwap[1]}" were swapped. You likely overlooked the single rule tying those two adjacent items together.`,
        evidence: `You placed "${adjacentSwap[0]}" before "${adjacentSwap[1]}", whereas the constraints require "${adjacentSwap[1]}" before "${adjacentSwap[0]}".`,
        followUpQuestion: `Which condition in the scenario directly orders "${adjacentSwap[1]}" and "${adjacentSwap[0]}"?`,
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (brokenEarly && brokenLate) {
    return withCalibration(
      {
        category: 'Missing constraint',
        confidence: 'medium',
        explanation: `You likely applied most clues correctly (${matches}/${expected.length} slots matched) but missed the constraint linking "${brokenLate}" and "${brokenEarly}". Placing "${brokenEarly}" before "${brokenLate}" breaks the sequence.`,
        evidence: `In your order "${chosen.join(' → ')}", "${brokenEarly}" appears before "${brokenLate}", violating "${brokenLate}" → "${brokenEarly}".`,
        followUpQuestion: `Where must "${brokenLate}" sit so it still satisfies the rule with "${brokenEarly}"?`,
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  return withCalibration(
    {
      category: 'Missing constraint',
      confidence: 'medium',
      explanation: `Only ${matches}/${expected.length} slots matched the required order, which suggests one anchor constraint shifted the rest of the arrangement.`,
      evidence: `Submitted order: "${chosen.join(' → ')}". Expected: "${expected.join(' → ')}".`,
      followUpQuestion: 'Try locking the most restricted item first, then place the remaining items around it.',
    },
    params.confidenceRating,
    params.hintsUsed
  );
}

function analyzeMultiSelect(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  const chosenRaw = splitList(params.actual ?? '');
  const expectedRaw = Array.isArray(params.correctOptions) ? params.correctOptions : [];
  if (expectedRaw.length === 0) return null;

  const expectedLow = new Set(expectedRaw.map((s) => s.trim().toLowerCase()));
  const chosenLow = new Set(chosenRaw.map((s) => s.trim().toLowerCase()));

  const missed = expectedRaw.filter((s) => !chosenLow.has(s.trim().toLowerCase()));
  const extras = chosenRaw.filter((s) => !expectedLow.has(s.trim().toLowerCase()));
  const hits = chosenRaw.filter((s) => expectedLow.has(s.trim().toLowerCase()));

  if (hits.length === 0 && extras.length > 0) {
    return withCalibration(
      {
        category: 'Inverted selection criteria',
        confidence: 'medium',
        explanation:
          'None of your selected options matched the required set — you may have selected items to avoid (or misread a "NOT / EXCEPT" condition) instead of the valid criteria.',
        evidence: `Selected "${truncate(extras[0], 70)}"${extras.length > 1 ? ` (+${extras.length - 1} more)` : ''}, while all ${expectedRaw.length} target options were missed.`,
        followUpQuestion: 'Re-read the prompt: is it asking for actions to INCLUDE or actions to AVOID?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (extras.length === 0 && missed.length > 0) {
    return withCalibration(
      {
        category: 'Incomplete selection',
        confidence: 'medium',
        explanation: `Good eye — everything you picked (${hits.length}/${expectedRaw.length}) is valid! You likely stopped early or treated "${truncate(missed[0], 70)}" as optional when the scenario requires it too.`,
        evidence: `Correctly selected ${hits.length}/${expectedRaw.length}. Missed: "${truncate(missed[0], 80)}"${missed.length > 1 ? ` (+${missed.length - 1} more)` : ''}.`,
        followUpQuestion: `Why would leaving out "${truncate(missed[0], 60)}" create a gap in this scenario?`,
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (missed.length === 0 && extras.length > 0) {
    return withCalibration(
      {
        category: 'Over-inclusive selection',
        confidence: 'medium',
        explanation: `You caught all ${expectedRaw.length} correct options, but also included "${truncate(extras[0], 75)}" — which likely sounded plausible at a glance even though it violates a constraint.`,
        evidence: `Included extra distractor: "${truncate(extras[0], 80)}"${extras.length > 1 ? ` (+${extras.length - 1} more)` : ''}.`,
        followUpQuestion: `What flaw or hidden risk makes "${truncate(extras[0], 60)}" unsuitable here?`,
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  return withCalibration(
    {
      category: 'Partial trade-off',
      confidence: 'medium',
      explanation: `You spotted ${hits.length}/${expectedRaw.length} valid options, but swapped in "${truncate(extras[0] ?? 'an extra option', 65)}" instead of "${truncate(missed[0] ?? 'a required option', 65)}".`,
      evidence: `Extra pick: "${truncate(extras[0] ?? '', 65)}". Missed required pick: "${truncate(missed[0] ?? '', 65)}".`,
      followUpQuestion: `Compare "${truncate(extras[0] ?? '', 50)}" against "${truncate(missed[0] ?? '', 50)}" — which directly solves the scenario's core goal?`,
    },
    params.confidenceRating,
    params.hintsUsed
  );
}

function analyzeNumerical(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  const actual = (params.actual ?? '').trim();
  const actualNum = parseCleanNumber(actual);
  const expectedNum =
    typeof params.numericAnswer === 'number' && Number.isFinite(params.numericAnswer)
      ? params.numericAnswer
      : parseCleanNumber(params.expected ?? '');

  if (!Number.isFinite(actualNum) && actual) {
    return withCalibration(
      {
        category: 'Incorrect units',
        confidence: 'medium',
        explanation:
          'Your response could not be read as a plain numeric value — extra text, words, or unit symbols may have obscured the result.',
        evidence: `Submitted value: "${truncate(actual, 80)}".`,
        followUpQuestion: 'What exact number remains when you keep all quantities in the same unit?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (!Number.isFinite(actualNum) || !Number.isFinite(expectedNum)) {
    return withCalibration(
      {
        category: 'Incorrect formula',
        confidence: 'low',
        explanation:
          'Your answer did not match the target calculation for this scenario. Re-check the formula setup and order of operations before computing.',
        evidence: `Concept: "${formatConcept(params.concept)}". Submitted: "${truncate(actual, 60)}".`,
        followUpQuestion: 'Can you write out the base amount and each step before plugging in numbers?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // Sign inversion
  if (expectedNum !== 0 && Math.abs(actualNum + expectedNum) <= Math.max(0.01, Math.abs(expectedNum) * 0.001)) {
    return withCalibration(
      {
        category: 'Sign inversion',
        confidence: 'medium',
        explanation:
          'Your magnitude is exact — only the positive/negative sign is flipped! You likely subtracted in reverse order (e.g., old − new instead of new − old) or dropped a minus sign.',
        evidence: `Submitted ${actualNum} vs expected ${expectedNum} (exact opposite sign).`,
        followUpQuestion: 'Should the final quantity represent a gain/remaining positive amount or a decrease/deficit?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // Factor of 10 or 100 shift (decimal/percentage conversion slip)
  if (expectedNum !== 0) {
    const ratio = actualNum / expectedNum;
    if (
      Math.abs(ratio - 10) < 0.05 ||
      Math.abs(ratio - 0.1) < 0.01 ||
      Math.abs(ratio - 100) < 0.5 ||
      Math.abs(ratio - 0.01) < 0.002
    ) {
      return withCalibration(
        {
          category: 'Incorrect units',
          confidence: 'medium',
          explanation:
            'Your value differs from the target by a factor of 10 or 100 — this strongly suggests a decimal-place shift or forgetting to convert a percentage (e.g., 35% = 0.35).',
          evidence: `Submitted ${actualNum} vs target ${expectedNum} (ratio ≈ ${Number(ratio.toFixed(3))}×).`,
          followUpQuestion: 'Did you convert percentages to decimals or match units (e.g., minutes vs hours) before multiplying?',
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
  }

  // Complement check (e.g. answered spent portion instead of remaining portion)
  const scenarioNums = extractScenarioNumbers(`${params.scenario ?? ''} ${params.prompt ?? ''}`);
  const candidates = [...scenarioNums];
  if (/%|percent/i.test(`${params.scenario ?? ''} ${params.prompt ?? ''}`)) {
    candidates.push(100);
  }
  const sum = actualNum + expectedNum;
  const matchedTotal = candidates.find(
    (tot) => tot > Math.max(Math.abs(actualNum), Math.abs(expectedNum)) && Math.abs(sum - tot) <= 0.15
  );
  if (matchedTotal !== undefined) {
    return withCalibration(
      {
        category: 'Solved for complement',
        confidence: 'medium',
        explanation: `Likely cause: you calculated the intermediate/opposite part (${actualNum}) and stopped one step early instead of finding the remaining value out of ${matchedTotal}. Notice ${actualNum} + ${expectedNum} = ${matchedTotal}!`,
        evidence: `Submitted ${actualNum} + expected ${expectedNum} = ${matchedTotal} (a key total in the scenario).`,
        followUpQuestion: 'Re-read the final question sentence: does it ask for the used/excluded portion or what REMAINS?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  const diff = actualNum - expectedNum;
  if (Math.abs(diff) === 1) {
    return withCalibration(
      {
        category: 'Off-by-one boundary error',
        confidence: 'medium',
        explanation: `So close — you are off by just 1 (${actualNum} vs ${expectedNum}). This commonly happens when counting endpoints inclusively vs exclusively (or taking one step too few/many).`,
        evidence: `Submitted ${actualNum} (${diff > 0 ? '+1' : '-1'} from expected ${expectedNum}).`,
        followUpQuestion: 'Should the starting or ending item be included in the count?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (expectedNum !== 0 && Math.abs(diff) / Math.abs(expectedNum) <= 0.1) {
    return withCalibration(
      {
        category: 'Rounding or step slip',
        confidence: 'medium',
        explanation: `Your answer is within 10% of the target (${actualNum} vs ${expectedNum}) — your overall approach likely worked, with a small rounding-early or arithmetic slip along the way.`,
        evidence: `Difference: ${diff > 0 ? '+' : ''}${Number(diff.toFixed(3))} (${actualNum} vs ${expectedNum}).`,
        followUpQuestion: 'Try keeping full decimal precision until the very last step — does it land on the exact value?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  const direction = diff > 0 ? 'higher' : 'lower';
  return withCalibration(
    {
      category: 'Calculation mistake',
      confidence: 'medium',
      explanation: `Your result (${actualNum}) is ${Math.abs(Number(diff.toFixed(2)))} ${direction} than expected (${expectedNum}). This often happens from applying a percentage to the wrong base, dropping one deduction, or reversing a ratio.`,
      evidence: `Submitted: ${actualNum}. Expected target: ${expectedNum} (${direction} by ${Math.abs(Number(diff.toFixed(2)))}).`,
      followUpQuestion: 'Check whether each percentage or rate applies to the original total or the updated subtotal.',
    },
    params.confidenceRating,
    params.hintsUsed
  );
}

function analyzeShortWritten(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  const actual = (params.actual ?? '').trim();
  const words = actual.split(/\s+/).filter(Boolean);

  if (words.length < 8) {
    return withCalibration(
      {
        category: 'Missing information',
        confidence: 'medium',
        explanation:
          'Your written response appears brief, so important context or action steps for the listener may be missing. Multiple concise styles can still work when they hit the key points.',
        evidence: `Response length: ${words.length} word(s).`,
        followUpQuestion: 'Who is your audience, and what one clear takeaway or next step should they leave with?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (/always|never|obviously|wrong|you didn't|you failed|ignore|stupid|blame/i.test(actual)) {
    return withCalibration(
      {
        category: 'Tone mismatch',
        confidence: 'low',
        explanation:
          'A few phrases may sound defensive or overly blunt depending on the audience. Framing the same message around clarity and shared goals is usually received better.',
        evidence: 'Detected absolute or confrontational phrasing in your draft.',
        followUpQuestion: 'How could you rephrase that sentence to invite understanding rather than blame?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (Array.isArray(params.rubricBreakdown) && params.rubricBreakdown.length > 0) {
    const matched = params.rubricBreakdown.filter((b) => b.matched).map((b) => b.label);
    const missing = params.rubricBreakdown.filter((b) => !b.matched).map((b) => b.label);

    if (matched.length === 0 && missing.length > 0) {
      return withCalibration(
        {
          category: 'Misread requirement',
          confidence: 'medium',
          explanation: `Your draft didn't trigger the rubric signals for this scenario (${missing.join(', ')}). You may have answered a slightly different question or skipped the concrete action requested.`,
          evidence: `Matched 0/${params.rubricBreakdown.length} rubric signals. Missing: ${missing.join('; ')}.`,
          followUpQuestion: `How would you add "${missing[0]}" directly into your opening or closing line?`,
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }

    if (missing.length > 0) {
      return withCalibration(
        {
          category: 'Missing information',
          confidence: 'medium',
          explanation: `You covered ${matched.length}/${params.rubricBreakdown.length} expected elements (${matched.join(', ')}), which shows a solid start! To strengthen it, address what was missing: ${missing.join(', ')}.`,
          evidence: `Detected: ${matched.join('; ')}. Missing: ${missing.join('; ')}.`,
          followUpQuestion: `What single sentence could you add to cover "${missing[0]}" clearly?`,
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
  }

  return null;
}

function analyzeLogicMcq(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  const actual = (params.actual ?? '').trim();
  const expected = (params.expected ?? '').trim();
  const concept = formatConcept(params.concept);
  const stepHint = firstReasoningStep(params.reasoningSteps);

  // 1. Undetermined / "cannot be determined" picked when a valid deduction exists
  if (isUndeterminedOption(actual) && !isUndeterminedOption(expected)) {
    return withCalibration(
      {
        category: 'Missed valid deduction',
        confidence: 'medium',
        explanation: `You picked "${truncate(actual, 80)}", likely assuming the clues didn't connect strongly enough — yet chaining the premises actually forces a definite conclusion here.${stepHint ? ` Start from: ${stepHint}` : ''}`,
        evidence: `Your choice claimed the result could not be concluded, whereas "${truncate(expected, 80)}" follows directly from the stated rules.`,
        followUpQuestion: 'Which shared term or bridge link connects the first clue directly to the second clue?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 2. Overgeneralization / converse fallacy ("All/Always/Must" picked when only "Some/Uncertain" holds)
  if (hasStrongQuantifier(actual) && (hasCautiousQuantifier(expected) || !hasStrongQuantifier(expected))) {
    const isConverse =
      /syllogism|quantifier|deduction|inference|assumption|argument/i.test(concept) ||
      /\b(all|every|some|no|none)\b/i.test(actual);
    return withCalibration(
      {
        category: 'Overgeneralization / converse fallacy',
        confidence: 'medium',
        explanation: isConverse
          ? `You picked an absolute claim ("${truncate(actual, 80)}"). In ${concept}, it's a classic trap to reverse a rule ("All A are B" ≠ "All B are A") or stretch a partial statement ("some") into a guarantee ("all/must").`
          : `Your choice ("${truncate(actual, 80)}") uses stronger/absolute wording than the clues actually prove. The evidence only supports a narrower or conditional conclusion.`,
        evidence: `Absolute cue detected in your choice "${truncate(actual, 80)}" vs more cautious target "${truncate(expected, 80)}".`,
        followUpQuestion: 'Can you imagine ONE valid counterexample where the premises stay true, yet your chosen option fails?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 3. Flipped conditional (converse / inverse trap)
  if (
    /conditional|contrapositive|if.?then|deduction|logic/i.test(concept) &&
    hasConditionalLanguage(actual) &&
    hasConditionalLanguage(expected)
  ) {
    return withCalibration(
      {
        category: 'Flipped conditional',
        confidence: 'medium',
        explanation: `You chose "${truncate(actual, 80)}", which often feels equivalent to the original rule — this suggests reversing the "if → then" arrow (converse) or negating both sides directly (inverse) instead of using the valid contrapositive (not B → not A).`,
        evidence: `Conditional phrasing compared: "${truncate(actual, 70)}" vs "${truncate(expected, 70)}".`,
        followUpQuestion: 'Remember: "If A then B" guarantees "If NOT B then NOT A" — does your option keep that arrow direction?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 4. Opposite direction / axis flip
  const oppDir = detectOppositeDirection(actual, expected);
  if (oppDir) {
    return withCalibration(
      {
        category: 'Incorrect logic',
        confidence: 'medium',
        explanation: oppDir,
        evidence: `Your choice: "${truncate(actual, 75)}". Expected: "${truncate(expected, 75)}".`,
        followUpQuestion: 'Re-trace every turn or sign change step by step on paper — where did the direction diverge?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 5. Numeric MCQ logic/pattern slip (off by step or complement)
  const aNum = parseCleanNumber(actual);
  const eNum = parseCleanNumber(expected);
  if (Number.isFinite(aNum) && Number.isFinite(eNum) && actual !== '' && expected !== '') {
    const diff = Math.abs(aNum - eNum);
    return withCalibration(
      {
        category: diff === 1 ? 'Off-by-one boundary error' : 'Calculation mistake',
        confidence: 'medium',
        explanation:
          diff === 1
            ? `You picked ${aNum}, just 1 away from ${eNum} — likely an off-by-one step count or missing the last increment in the ${concept} pattern.`
            : `You picked ${aNum} instead of ${eNum} (gap of ${Number(diff.toFixed(2))}). This suggests applying a slightly different rule/step increment when continuing the ${concept} pattern.${stepHint ? ` First check: ${stepHint}` : ''}`,
        evidence: `Selected numeric value ${aNum} vs expected ${eNum}.`,
        followUpQuestion: 'Verify the exact gap or ratio between TWO consecutive pairs before projecting the next value.',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 6. Specific non-generic invalid assumption prediction
  return withCalibration(
    {
      category: 'Invalid assumption',
      confidence: 'low',
      explanation: `Selecting "${truncate(actual, 85)}" assumes a link or rule that the ${concept} scenario doesn't guarantee.${stepHint ? ` Key clue to anchor on: ${stepHint}` : ''}`,
      evidence: `Your choice "${truncate(actual, 75)}" differed from the valid deduction "${truncate(expected, 75)}".`,
      followUpQuestion: 'Test your chosen option against EVERY stated premise — which single premise contradicts or fails to support it?',
    },
    params.confidenceRating,
    params.hintsUsed
  );
}

function analyzeCoding(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  const err = (params.errorMessage ?? '').toLowerCase();
  const code = params.code ?? '';
  const actual = (params.actual ?? '').trim();
  const expected = (params.expected ?? '').trim();
  const concept = formatConcept(params.concept);
  const stepHint = firstReasoningStep(params.reasoningSteps);

  // 1. Syntax error
  if (
    err.includes('syntaxerror') ||
    err.includes('indentationerror') ||
    err.includes('syntax error') ||
    err.includes('near "') ||
    err.includes('unterminated')
  ) {
    return withCalibration(
      {
        category: 'Syntax error',
        confidence: 'medium',
        explanation:
          'The evidence suggests a syntax or formatting issue prevented your code from running cleanly before logic could be evaluated.',
        evidence: `Parser/engine reported: "${params.errorMessage}"`,
        followUpQuestion:
          params.language === 'python'
            ? 'Check colons (:), matching quotes, and consistent 4-space indentation — which line triggered the message?'
            : 'Check clause order, matching braces/parentheses, and commas/quotes — did a keyword or quote go missing?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 2. Runtime / missing edge case signals
  if (
    err.includes('zerodivisionerror') ||
    err.includes('indexerror') ||
    err.includes('keyerror') ||
    err.includes('nullpointer') ||
    params.isWhatIf
  ) {
    return withCalibration(
      {
        category: 'Missing edge case',
        confidence: 'medium',
        explanation:
          'The evidence suggests the main case may work, while an edge case (such as empty input, None/NULL, or zero) caused unexpected behavior.',
        evidence: params.errorMessage
          ? `Runtime signal: "${params.errorMessage}"`
          : `Actual output (${actual || 'empty'}) differed from expected (${expected || 'target output'}) under edge-case inputs.`,
        followUpQuestion: 'What happens in your solution if the input list is empty, a value is None/NULL, or a divisor is 0?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 3. SQL-specific checks (both submitted code and MCQ choice)
  if (params.language === 'sql') {
    const combined = `${code}\n${actual}`.toUpperCase();
    if (combined.includes('= NULL') || combined.includes('!= NULL') || combined.includes('<> NULL')) {
      return withCalibration(
        {
          category: 'Concept misunderstanding',
          confidence: 'medium',
          explanation:
            'The evidence suggests comparing NULL with "=" or "!=". In SQL, NULL represents an unknown value, so comparisons with "=" evaluate to unknown rather than true.',
          evidence: 'Query/choice contains "= NULL" or "!= NULL" instead of "IS NULL" / "IS NOT NULL".',
          followUpQuestion: 'In SQL, which operator checks whether a column has a missing (NULL) value?',
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
    if (
      /WHERE[^;]*(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(`${code} ${actual}`) ||
      (/\bWHERE\b/i.test(actual) && /\bHAVING\b/i.test(expected))
    ) {
      return withCalibration(
        {
          category: 'Join or clause mismatch',
          confidence: 'medium',
          explanation:
            'The evidence suggests filtering an aggregate condition inside WHERE instead of HAVING. WHERE filters individual rows BEFORE grouping, while HAVING filters groups AFTER aggregation.',
          evidence: `Your choice/query ("${truncate(actual, 75)}") used WHERE where HAVING was needed.`,
          followUpQuestion: 'Does the filter apply to each raw row before GROUP BY, or to the grouped summary?',
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
    if (/\bINNER JOIN\b/i.test(actual) && /\bLEFT( OUTER)? JOIN\b/i.test(expected)) {
      return withCalibration(
        {
          category: 'Join or clause mismatch',
          confidence: 'medium',
          explanation:
            'Picking INNER JOIN drops unmatched rows! When you need to keep rows from the primary table even if no matching record exists on the right, a LEFT JOIN is required.',
          evidence: `Selected INNER JOIN vs expected LEFT JOIN.`,
          followUpQuestion: 'What happens to rows that have zero matches in the joined table under an INNER JOIN?',
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
  }

  // 4. Python runtime name/type errors
  if (params.language === 'python' && (err.includes('nameerror') || err.includes('typeerror'))) {
    return withCalibration(
      {
        category: 'Concept misunderstanding',
        confidence: 'medium',
        explanation:
          'The evidence suggests a variable name or data type mismatch (for example, adding a string and a number, or referencing an undefined variable).',
        evidence: `Interpreter reported: "${params.errorMessage}"`,
        followUpQuestion: 'Are all variables initialized before use and holding the expected data types?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 5. Empty output
  if (!actual && !err) {
    return withCalibration(
      {
        category: 'Misread requirement',
        confidence: 'low',
        explanation:
          'Your code ran without errors, but produced empty output. It may be missing a return value or print/SELECT statement.',
        evidence: 'Observed empty output with no runtime error.',
        followUpQuestion: 'Does the mission ask you to return a value or select specific column names?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 6. Off-by-one sequence or numeric output (e.g., "1, 2, 3" vs "0, 1, 2")
  const normA = actual.replace(/\s+/g, '');
  const normE = expected.replace(/\s+/g, '');
  if (normA === '1,2,3' && normE === '0,1,2') {
    return withCalibration(
      {
        category: 'Off-by-one boundary error',
        confidence: 'medium',
        explanation:
          'Classic zero-indexing slip! You predicted 1-based counting (`1, 2, 3`), whereas `range(n)` starts at `0` and stops before `n` (`0, 1, 2`).',
        evidence: `Predicted "${actual}" vs actual output "${expected}".`,
        followUpQuestion: 'Where does Python’s `range(3)` start by default when only one argument is given?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }
  const aNum = parseCleanNumber(actual);
  const eNum = parseCleanNumber(expected);
  if (Number.isFinite(aNum) && Number.isFinite(eNum) && actual !== '' && expected !== '') {
    // Type coercion / integer vs float division slip
    if (normA === '105' && normE === '15') {
      return withCalibration(
        {
          category: 'Type coercion or division slip',
          confidence: 'medium',
          explanation:
            'You predicted string concatenation (`"10" + "5" → "105"`) instead of integer addition (`10 + 5 = 15`). Check whether the operands are numeric or strings.',
          evidence: `Predicted "${actual}" vs actual output "${expected}".`,
          followUpQuestion: 'Do the variables in the snippet hold numbers or quoted strings?',
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
    if (Math.abs(aNum - eNum) === 1) {
      return withCalibration(
        {
          category: 'Off-by-one boundary error',
          confidence: 'medium',
          explanation: `Off by 1! You predicted ${aNum} while the code produces ${eNum} — likely an inclusive vs exclusive loop/index boundary (e.g., \`<\` vs \`<=\` or starting from index 1 instead of 0).`,
          evidence: `Observed "${actual}" vs expected "${expected}".`,
          followUpQuestion: 'Trace the VERY FIRST and VERY LAST iteration — is the stopping boundary included or excluded?',
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
    if (actual.includes('.') !== expected.includes('.') && Math.abs(Math.floor(aNum) - Math.floor(eNum)) === 0) {
      return withCalibration(
        {
          category: 'Type coercion or division slip',
          confidence: 'medium',
          explanation:
            'Your whole-number value matches, which strongly suggests an integer vs floating-point division or decimal-widening slip (e.g., `int / int` truncating in Java vs `/` returning float in Python).',
          evidence: `Predicted "${actual}" vs expected "${expected}".`,
          followUpQuestion: 'What are the exact data types of BOTH operands before the `/` operator executes?',
        },
        params.confidenceRating,
        params.hintsUsed
      );
    }
  }

  // 7. String concatenation vs numeric OR decimal-truncation check in JS/Java/Python
  if (
    expected &&
    (actual.replace(/['"`]/g, '') === expected.replace(/['"`]/g, '') ||
      (/nan|undefined|null|error|exception/i.test(actual) !== /nan|undefined|null|error|exception/i.test(expected)))
  ) {
    const predictedErr = /error|exception|undefined|nan|null/i.test(actual);
    return withCalibration(
      {
        category: predictedErr ? 'Missing edge case' : 'Incorrect logic',
        confidence: 'medium',
        explanation: predictedErr
          ? `You predicted a runtime error/empty value ("${truncate(actual, 60)}"), likely expecting an edge case to crash — yet this code actually handles it and produces "${truncate(expected, 60)}".`
          : `You predicted a normal value ("${truncate(actual, 60)}"), likely overlooking the edge case that triggers "${truncate(expected, 60)}".`,
        evidence: `Predicted "${truncate(actual, 65)}" vs actual result "${truncate(expected, 65)}".`,
        followUpQuestion: 'Trace the exact line where a type, null check, or boundary condition runs.',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 8. Scope / state-tracking slip (predicted an initial/inner literal visible in snippet)
  if (code && actual.length >= 1 && actual.length <= 24 && code.includes(actual)) {
    return withCalibration(
      {
        category: 'Scope or state-tracking slip',
        confidence: 'medium',
        explanation: `Your choice "${actual}" appears inside the snippet itself — you likely grabbed an earlier initial value, an inner shadowed variable, or a skipped branch instead of tracking the final outer state.`,
        evidence: `Value "${actual}" exists in the code snippet, while final result is "${truncate(expected, 65)}".`,
        followUpQuestion: 'Trace variable scope and every reassignment line-by-line until the final print/log statement.',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 9. Tailored fallback with actual diff & reasoning step
  return withCalibration(
    {
      category: 'Incorrect logic',
      confidence: 'low',
      explanation: `Your answer ("${truncate(actual, 80)}") diverges from how ${concept} executes here.${stepHint ? ` Start tracing from: ${stepHint}` : ' Trace each line or branch one step at a time to spot where state changes.'}`,
      evidence: expected
        ? `Observed "${truncate(actual, 70)}" while checks expected "${truncate(expected, 70)}".`
        : `Observed "${truncate(actual, 70)}", which did not satisfy the mission checks.`,
      followUpQuestion: 'Step through a small input by hand — at which line does the value diverge from what you expected?',
    },
    params.confidenceRating,
    params.hintsUsed
  );
}

function analyzeSoftSkillMcq(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  const actual = (params.actual ?? '').trim();
  const expected = (params.expected ?? '').trim();
  const concept = formatConcept(params.concept);
  const stepHint = firstReasoningStep(params.reasoningSteps);

  // Check if the chosen option is a recognized partial runner-up
  const isPartial =
    Array.isArray(params.partialOptions) &&
    params.partialOptions.some((p) => p.trim().toLowerCase() === actual.toLowerCase());
  if (isPartial) {
    return withCalibration(
      {
        category: 'Partial trade-off',
        confidence: 'medium',
        explanation: `Understandable pick — "${truncate(actual, 80)}" addresses part of the problem, which makes it tempting! However, it leaves a secondary stakeholder need or risk unresolved compared to the best option.`,
        evidence: `Your choice is a partial-credit option for "${concept}".`,
        followUpQuestion: 'Which stakeholder need or long-term risk is still unaddressed by your chosen option?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (params.skillSlug === 'time-management' && isLowPriorityTask(actual)) {
    return withCalibration(
      {
        category: 'Urgency bias',
        confidence: 'medium',
        explanation: `You picked a quick or tidy task ("${truncate(actual, 75)}"). It's easy to grab low-friction tasks for a fast win, but high-impact deadlines or blockers should come first.`,
        evidence: `Chosen task appears lower-impact relative to the critical path.`,
        followUpQuestion: 'Which task causes the biggest consequence or blocks someone else if it slips today?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  if (isAvoidantOrUnilateral(actual)) {
    return withCalibration(
      {
        category: 'Avoidant or unilateral choice',
        confidence: 'medium',
        explanation: `Selecting "${truncate(actual, 80)}" tends to sidestep the conversation, blame others, or act alone instead of aligning with the listener/team. Strong ${concept} responses check in clearly and invite collaboration.`,
        evidence: `Detected avoidant, blaming, or unilateral action wording in "${truncate(actual, 75)}".`,
        followUpQuestion: 'How might the listener or teammate react if this action happened to them?',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  return withCalibration(
    {
      category: params.language === 'communication' ? 'Unclear wording' : 'Partial trade-off',
      confidence: 'low',
      explanation: `Your choice ("${truncate(actual, 80)}") addresses the situation differently than the target approach for "${concept}".${stepHint ? ` Key principle: ${stepHint}` : ' Multiple options can carry trade-offs — compare how each balances clarity, impact, and trust.'}`,
      evidence: `Selected "${truncate(actual, 70)}" vs recommended "${truncate(expected, 70)}".`,
      followUpQuestion: 'How does your choice affect both the immediate outcome and trust with the people involved?',
    },
    params.confidenceRating,
    params.hintsUsed
  );
}

export function analyzeMistake(params: MistakeAnalyzeParams): MistakeAnalysis | null {
  if (params.isCorrect) return null;

  const qType = params.questionType ?? '';
  const actual = params.actual ?? '';
  const expected = params.expected ?? '';

  // 1. Structural question-type analyzers first (highest signal precision!)
  if (
    qType === 'ordering' ||
    (actual.includes('||') && (expected.includes('||') || (params.correctOrder?.length ?? 0) > 1)) ||
    (params.language === 'logic' && actual.includes('||'))
  ) {
    const res = analyzeOrdering(params);
    if (res) return res;
  }

  if (qType === 'multi_select' && Array.isArray(params.correctOptions) && params.correctOptions.length > 0) {
    const res = analyzeMultiSelect(params);
    if (res) return res;
  }

  if (qType === 'numerical' || (params.language === 'aptitude' && qType !== 'multiple_choice' && qType !== 'scenario_mcq')) {
    const res = analyzeNumerical(params);
    if (res) return res;
  }

  if (qType === 'short_written') {
    const res = analyzeShortWritten(params);
    if (res) return res;
  }

  // 2. Domain-specific analyzers
  if (params.language === 'communication' && qType !== 'multiple_choice' && qType !== 'scenario_mcq' && qType !== 'situational_judgment') {
    const sw = analyzeShortWritten(params);
    if (sw) return sw;
  }

  if (params.language === 'logic' || params.skillSlug === 'logical-reasoning' || params.skillSlug === 'problem-solving') {
    const res = analyzeLogicMcq(params);
    if (res) return res;
  }

  if (
    params.language === 'python' ||
    params.language === 'sql' ||
    params.language === 'javascript' ||
    params.language === 'java' ||
    qType === 'code_output' ||
    qType === 'debugging'
  ) {
    const res = analyzeCoding(params);
    if (res) return res;
  }

  if (
    params.language === 'communication' ||
    params.language === 'teamwork' ||
    params.language === 'leadership' ||
    params.skillSlug === 'time-management'
  ) {
    const res = analyzeSoftSkillMcq(params);
    if (res) return res;
  }

  if (params.language === 'aptitude' || params.skillSlug === 'data-science') {
    const numRes = analyzeNumerical(params);
    if (numRes && numRes.category !== 'Incorrect units') return numRes;
    const stepHint = firstReasoningStep(params.reasoningSteps);
    return withCalibration(
      {
        category: 'Incorrect formula',
        confidence: 'low',
        explanation: `Choosing "${truncate(actual, 80)}" suggests a different formula, denominator, or baseline interpretation for ${formatConcept(params.concept)}.${stepHint ? ` Start from: ${stepHint}` : ''}`,
        evidence: `Selected "${truncate(actual, 70)}" vs expected "${truncate(expected, 70)}".`,
        followUpQuestion: 'Double-check which number in the chart or table belongs in the denominator.',
      },
      params.confidenceRating,
      params.hintsUsed
    );
  }

  // 3. Final non-generic MCQ fallback (quotes actual answer & reasoning step)
  const stepHint = firstReasoningStep(params.reasoningSteps);
  return withCalibration(
    {
      category: 'Concept misunderstanding',
      confidence: 'low',
      explanation: `Your pick ("${truncate(actual, 80)}") did not match the expected outcome for "${formatConcept(params.concept)}".${stepHint ? ` Key clue: ${stepHint}` : ''}`,
      evidence: `Recorded choice: "${truncate(actual, 70)}". Expected: "${truncate(expected, 70)}".`,
      followUpQuestion: 'Walk through the scenario clues step by step — which detail rules out your chosen option?',
    },
    params.confidenceRating,
    params.hintsUsed
  );
}
