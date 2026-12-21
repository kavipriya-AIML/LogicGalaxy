import { config } from '../config.js';
import type { RubricCriterion } from '../../../shared/scenarioGrader.js';

export interface GenerateScenarioInput {
  skillSlug: string;
  conceptSlug: string;
  difficulty: 'easy' | 'medium' | 'hard';
  scenarioType: 'scenario_mcq' | 'numerical' | 'short_written' | 'situational_judgment';
  studentLevel?: string;
}

export interface GeneratedScenarioDraft {
  skillSlug: string;
  conceptSlug: string;
  difficulty: 'easy' | 'medium' | 'hard';
  scenarioType: 'scenario_mcq' | 'numerical' | 'short_written' | 'situational_judgment';
  scenario: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  numericVerification?: {
    base: number;
    percent: number;
    fixedDeduction: number;
    expectedRemaining: number;
  };
  rubricCriteria?: RubricCriterion[];
  uncertaintyNote?: string;
  explanation: string;
  conceptTags: string[];
  hints: [string, string, string];
  source: 'ollama' | 'configured-llm' | 'reviewed-template-fallback';
  validationPassed: boolean;
  validationIssues: string[];
}

export function validateGeneratedScenario(draft: Omit<GeneratedScenarioDraft, 'validationPassed' | 'validationIssues'>): {
  passed: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  if (!draft.scenario || draft.scenario.trim().length < 15) {
    issues.push('Scenario description must be at least 15 characters.');
  }
  if (!draft.prompt || draft.prompt.trim().length < 10) {
    issues.push('Question prompt must be at least 10 characters.');
  }
  if (!draft.explanation || draft.explanation.trim().length < 10) {
    issues.push('Explanation must be included for student learning.');
  }
  if (!Array.isArray(draft.hints) || draft.hints.length !== 3) {
    issues.push('Exactly three progressive hint levels are required.');
  }

  if (draft.scenarioType === 'numerical') {
    const parsedAnswer = Number(String(draft.correctAnswer).replace(/,/g, '').trim());
    if (!Number.isFinite(parsedAnswer)) {
      issues.push('Numerical correctAnswer must be a valid finite number.');
    }
    if (!draft.numericVerification) {
      issues.push('Numerical scenarios require a deterministic numericVerification block.');
    } else {
      const { base, percent, fixedDeduction, expectedRemaining } = draft.numericVerification;
      const computed = Math.round((base - base * (percent / 100) - fixedDeduction) * 100) / 100;
      if (Math.abs(computed - expectedRemaining) > 0.01 || Math.abs(computed - parsedAnswer) > 0.01) {
        issues.push(
          `Deterministic math mismatch: formula yields ${computed}, but draft claims ${parsedAnswer}.`
        );
      }
    }
  }

  if (draft.scenarioType === 'scenario_mcq' || draft.scenarioType === 'situational_judgment') {
    const opts = draft.options ?? [];
    const distinct = new Set(opts.map((o) => o.trim().toLowerCase()).filter(Boolean));
    if (distinct.size < 3) {
      issues.push('Multiple-choice scenarios require at least 3 distinct options.');
    }
    if (!opts.some((o) => o.trim().toLowerCase() === draft.correctAnswer.trim().toLowerCase())) {
      issues.push('correctAnswer must match one of the provided options exactly.');
    }
  }

  if (draft.scenarioType === 'short_written') {
    if (!Array.isArray(draft.rubricCriteria) || draft.rubricCriteria.length === 0) {
      issues.push('Written scenarios require explicit rubricCriteria.');
    }
    if (!draft.uncertaintyNote || draft.uncertaintyNote.trim().length < 10) {
      issues.push('Written scenarios require an explicit uncertaintyNote explaining automated rubric limits.');
    }
  }

  return { passed: issues.length === 0, issues };
}

function buildReviewedTemplate(input: GenerateScenarioInput): Omit<GeneratedScenarioDraft, 'validationPassed' | 'validationIssues'> {
  if (input.scenarioType === 'numerical') {
    const base = input.difficulty === 'easy' ? 10000 : input.difficulty === 'medium' ? 12000 : 18000;
    const percent = input.difficulty === 'easy' ? 20 : input.difficulty === 'medium' ? 35 : 25;
    const fixedDeduction = input.difficulty === 'easy' ? 3000 : input.difficulty === 'medium' ? 4200 : 5100;
    const expectedRemaining = Math.round((base - base * (percent / 100) - fixedDeduction) * 100) / 100;

    return {
      skillSlug: input.skillSlug,
      conceptSlug: input.conceptSlug,
      difficulty: input.difficulty,
      scenarioType: 'numerical',
      scenario: `A student team manages a ${base.toLocaleString()}-unit budget. Travel takes ${percent}% of the total budget, and fixed supplies cost ${fixedDeduction.toLocaleString()} units.`,
      prompt: 'How many units remain after travel and fixed supplies?',
      correctAnswer: String(expectedRemaining),
      numericVerification: { base, percent, fixedDeduction, expectedRemaining },
      explanation: `${percent}% of ${base.toLocaleString()} is ${(base * percent / 100).toLocaleString()}. Adding ${fixedDeduction.toLocaleString()} gives ${((base * percent / 100) + fixedDeduction).toLocaleString()}, leaving ${expectedRemaining.toLocaleString()} units.`,
      conceptTags: [input.conceptSlug, 'deterministic-verified'],
      hints: [
        `Calculate ${percent}% of ${base.toLocaleString()} first.`,
        'Add the fixed supply cost to the travel amount.',
        'Subtract total spending from the starting budget.',
      ],
      source: 'reviewed-template-fallback',
    };
  }

  if (input.scenarioType === 'short_written') {
    return {
      skillSlug: input.skillSlug,
      conceptSlug: input.conceptSlug,
      difficulty: input.difficulty,
      scenarioType: 'short_written',
      scenario: `During a team checkpoint for "${input.skillSlug}", a non-technical stakeholder asks for a quick explanation of progress and next risks.`,
      prompt: 'Write a 2–3 sentence update that shares current progress, one risk or question, and the next concrete action.',
      correctAnswer: 'Structured update naming progress, risk/blocker, and concrete next step.',
      rubricCriteria: [
        { label: 'Mentions current progress', keywords: ['done', 'complete', 'progress', 'status', 'ready', 'finished'], weight: 35 },
        { label: 'States a risk, question, or blocker', keywords: ['risk', 'block', 'delay', 'need', 'question', 'missing', 'issue'], weight: 35 },
        { label: 'Includes a clear next step or timing', keywords: ['next', 'will', 'today', 'tomorrow', 'friday', 'plan', 'follow'], weight: 30 },
      ],
      uncertaintyNote:
        'Automated rubric feedback checks clarity/structure signals only. Written responses can have multiple valid phrasings.',
      explanation: 'Clear updates surface status, risks, and next actions quickly so stakeholders can respond without back-and-forth.',
      conceptTags: [input.conceptSlug, 'rubric-guided'],
      hints: [
        'Lead with what is already completed.',
        'Flag one clear question, risk, or blocker.',
        'Close with who does what next and by when.',
      ],
      source: 'reviewed-template-fallback',
    };
  }

  return {
    skillSlug: input.skillSlug,
    conceptSlug: input.conceptSlug,
    difficulty: input.difficulty,
    scenarioType: input.scenarioType,
    scenario: `You are working on a realistic "${input.skillSlug}" task involving ${input.conceptSlug.replace(/-/g, ' ')} with a tight student deadline.`,
    prompt: 'Which next step best balances clarity, evidence, and collaboration?',
    options: [
      'Clarify the goal, check the key evidence or constraint first, and share a concrete next action',
      'Skip checking facts and rush straight to the first guess',
      'Ignore stakeholder or teammate questions until the deadline passes',
      'Make a major change without recording why',
    ],
    correctAnswer:
      'Clarify the goal, check the key evidence or constraint first, and share a concrete next action',
    explanation: 'Verifying facts and aligning on a concrete next step avoids wasted rework and strengthens trust.',
    conceptTags: [input.conceptSlug, 'reviewed-template'],
    hints: [
      'Start by checking which option relies on evidence instead of assumptions.',
      'Look for the answer that keeps others aligned.',
      'Avoid options that hide information or skip checks.',
    ],
    source: 'reviewed-template-fallback',
  };
}

export async function generateValidatedScenario(
  input: GenerateScenarioInput
): Promise<GeneratedScenarioDraft> {
  // Use configured LLM when available, otherwise fallback cleanly to reviewed deterministic template
  if (config.aiProvider === 'openai-compatible' && config.aiApiBaseUrl && config.aiApiKey && config.aiModel) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const resp = await fetch(`${config.aiApiBaseUrl.replace(/\/+$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.aiApiKey}`,
        },
        body: JSON.stringify({
          model: config.aiModel,
          temperature: 0.4,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'Return ONLY valid JSON with keys: scenario, prompt, options (array for mcq), correctAnswer, explanation, hints (3 strings), rubricCriteria (for short_written), uncertaintyNote (for short_written), numericVerification ({base, percent, fixedDeduction, expectedRemaining} for numerical).',
            },
            {
              role: 'user',
              content: `Create a ${input.difficulty} ${input.scenarioType} scenario question for skill "${input.skillSlug}" and concept "${input.conceptSlug}". Student level: ${input.studentLevel ?? 'preliminary'}.`,
            },
          ],
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (resp.ok) {
        const json = (await resp.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const raw = json.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<GeneratedScenarioDraft>;
          const candidate: Omit<GeneratedScenarioDraft, 'validationPassed' | 'validationIssues'> = {
            skillSlug: input.skillSlug,
            conceptSlug: input.conceptSlug,
            difficulty: input.difficulty,
            scenarioType: input.scenarioType,
            scenario: parsed.scenario ?? '',
            prompt: parsed.prompt ?? '',
            options: parsed.options,
            correctAnswer: String(parsed.correctAnswer ?? ''),
            numericVerification: parsed.numericVerification,
            rubricCriteria: parsed.rubricCriteria,
            uncertaintyNote: parsed.uncertaintyNote,
            explanation: parsed.explanation ?? '',
            conceptTags: [input.conceptSlug],
            hints: (parsed.hints?.length === 3 ? parsed.hints : ['Read carefully', 'Check constraints', 'Review steps']) as [string, string, string],
            source: 'configured-llm',
          };
          const check = validateGeneratedScenario(candidate);
          if (check.passed) {
            return { ...candidate, validationPassed: true, validationIssues: [] };
          }
          // If LLM output fails deterministic validation, fall back safely and report issues
          const fallback = buildReviewedTemplate(input);
          const fbCheck = validateGeneratedScenario(fallback);
          return {
            ...fallback,
            validationPassed: fbCheck.passed,
            validationIssues: [`LLM draft rejected: ${check.issues.join(' ')}`],
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  const template = buildReviewedTemplate(input);
  const check = validateGeneratedScenario(template);
  return {
    ...template,
    validationPassed: check.passed,
    validationIssues: check.issues,
  };
}
