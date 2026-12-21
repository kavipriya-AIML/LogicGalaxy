import { getMentorPersona, type AIMentorRequest, type AIMentorResult, type AIProvider } from './provider.js';
import { analyzeMistake, type MistakeDomainLanguage } from '../../../shared/mistakeDetective.js';

const CONCEPT_EXPLANATIONS: Record<string, { tip: string; next: string }> = {
  variables: {
    tip: 'Variables store named values in memory. Read assignment right-to-left: evaluate the right side first, then store it in the variable name on the left.',
    next: 'conditionals',
  },
  conditionals: {
    tip: 'In if / elif / else chains, Python checks conditions from top to bottom and runs only the first branch that evaluates to True.',
    next: 'loops',
  },
  loops: {
    tip: 'A `for` loop steps through each item one at a time. Initialize counters (like `working = 0`) before the loop starts, not inside it.',
    next: 'lists',
  },
  lists: {
    tip: 'Lists keep items in order starting at index 0. Always check `if len(items) == 0:` before indexing or dividing by list length.',
    next: 'functions',
  },
  functions: {
    tip: 'Functions receive inputs via parameters and send results back with `return`. Remember `print()` shows text, while `return` hands back a value.',
    next: 'error-handling',
  },
  'error-handling': {
    tip: 'Check edge cases early (empty lists, `None`, or `<= 0` divisors) before performing division or comparisons.',
    next: 'loops',
  },
  'select-filtering': {
    tip: 'SQL `WHERE` filters individual rows before sorting. Use parentheses when mixing `AND` and `OR` conditions.',
    next: 'null-handling',
  },
  'null-handling': {
    tip: 'In SQL, `NULL` represents an unknown value, so `= NULL` never matches. Always use `IS NULL` or `IS NOT NULL`.',
    next: 'sorting-limits',
  },
  'sorting-limits': {
    tip: '`ORDER BY column DESC` sorts largest-to-smallest, and `LIMIT N` runs after sorting to pick the top N rows.',
    next: 'aggregations',
  },
  aggregations: {
    tip: 'With `GROUP BY`, every non-aggregated `SELECT` column must appear in `GROUP BY`, and group totals are filtered with `HAVING`, not `WHERE`.',
    next: 'joins',
  },
  joins: {
    tip: '`INNER JOIN` keeps only matching rows in both tables, while `LEFT JOIN` keeps every row from the left table (filling unmatched columns with `NULL`).',
    next: 'aggregations',
  },
  clarity: {
    tip: 'When a listener looks confused, ask which part felt unclear and re-explain with one concrete everyday example instead of repeating identical wording.',
    next: 'tone',
  },
  tone: {
    tip: 'Match tone and vocabulary to your audience — frame ideas around outcomes and avoid defensive or demanding phrasing.',
    next: 'active-listening',
  },
  'active-listening': {
    tip: 'Paraphrase what the other person said and confirm accuracy before jumping straight to solutions.',
    next: 'presentation',
  },
  presentation: {
    tip: 'Open with the real-world problem and listener benefit before diving into technical details.',
    next: 'written-updates',
  },
  percentages: {
    tip: 'Always confirm which base value a percentage applies to (original total vs remaining balance) before subtracting fixed costs.',
    next: 'ratios',
  },
  ratios: {
    tip: 'Find the value of 1 ratio part first, then scale every other part by the same multiplier.',
    next: 'data-interpretation',
  },
  ordering: {
    tip: 'Lock fixed constraints first, place adjacent pairs next, then eliminate forbidden slots.',
    next: 'deduction',
  },
  collaboration: {
    tip: 'Early private check-ins surface blockers before deadlines slip and protect team trust.',
    next: 'accountability',
  },
  allocation: {
    tip: 'Prioritize blockers and core deliverables ahead of cosmetic polish while protecting sustainable coaching capacity.',
    next: 'alignment',
  },
};

function mistakeLang(skillSlug: string): MistakeDomainLanguage {
  if (skillSlug === 'quantitative-aptitude') return 'aptitude';
  if (skillSlug === 'communication') return 'communication';
  if (skillSlug === 'logical-reasoning' || skillSlug === 'problem-solving') return 'logic';
  if (skillSlug === 'teamwork') return 'teamwork';
  if (skillSlug === 'leadership') return 'leadership';
  if (skillSlug === 'python' || skillSlug === 'sql' || skillSlug === 'javascript' || skillSlug === 'java') {
    return skillSlug;
  }
  return 'multiple_choice';
}

export class RuleBasedFallbackProvider implements AIProvider {
  readonly name = 'Rule-Based Mentor (Fallback)';

  async generateMentorFeedback(req: AIMentorRequest): Promise<AIMentorResult> {
    const persona = getMentorPersona(req.skillSlug);
    const concept = req.conceptSlug ?? (req.skillSlug === 'python' ? 'loops' : 'clarity');
    const conceptInfo = CONCEPT_EXPLANATIONS[concept] ?? {
      tip: 'Break the scenario into clear facts, check constraints carefully, and explain your reasoning step by step.',
      next: concept,
    };

    if (req.studentQuestion) {
      const qLower = req.studentQuestion.toLowerCase();
      let specific = conceptInfo.tip;
      if (qLower.includes('null')) specific = CONCEPT_EXPLANATIONS['null-handling'].tip;
      else if (qLower.includes('loop') || qLower.includes('for')) specific = CONCEPT_EXPLANATIONS['loops'].tip;
      else if (qLower.includes('percent') || qLower.includes('budget')) specific = CONCEPT_EXPLANATIONS['percentages'].tip;
      else if (qLower.includes('tone') || qLower.includes('audience')) specific = CONCEPT_EXPLANATIONS['tone'].tip;
      else if (qLower.includes('order') || qLower.includes('constraint')) specific = CONCEPT_EXPLANATIONS['ordering'].tip;

      return {
        message: `[${persona} · Rule-based fallback] ${specific}`,
        followUpQuestion: 'Which clue or constraint in the current scenario feels least clear right now?',
        suggestedNextConcept: conceptInfo.next,
        source: 'rule-based-fallback',
        modelLabel: `${persona} · Rule-Based Fallback (No LLM Connected)`,
        isFallback: true,
      };
    }

    if (req.isCorrect) {
      const hintNote =
        req.hintsUsed && req.hintsUsed > 0
          ? ` You solved it using ${req.hintsUsed} hint(s) — try a similar variation without hints next.`
          : ' Great independent reasoning without hints!';
      return {
        message: `Nice job${req.missionTitle ? ` on "${req.missionTitle}"` : ''}!${hintNote} ${conceptInfo.tip}`,
        followUpQuestion: 'Ready to try a changed condition in the What If Lab or advance to the next challenge?',
        suggestedNextConcept: conceptInfo.next,
        source: 'rule-based-fallback',
        modelLabel: `${persona} · Rule-Based Fallback (No LLM Connected)`,
        isFallback: true,
      };
    }

    const analysis = analyzeMistake({
      language: mistakeLang(req.skillSlug),
      code: req.code,
      actual: req.actualOutput,
      errorMessage: req.errorMessage,
      concept,
      isCorrect: false,
    });

    return {
      message: `${analysis?.explanation ?? 'Your response did not satisfy all criteria yet.'} Concept reminder: ${conceptInfo.tip}`,
      followUpQuestion: analysis?.followUpQuestion ?? 'Which part of the scenario would you test or rethink first?',
      suggestedNextConcept: concept,
      source: 'rule-based-fallback',
      modelLabel: `${persona} · Rule-Based Fallback (No LLM Connected)`,
      isFallback: true,
    };
  }
}
