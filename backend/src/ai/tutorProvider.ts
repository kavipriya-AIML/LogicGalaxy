import {
  buildBilingualGuidedTutorResponse,
  resolveTutorLanguage,
  type BilingualTutorInput,
  type BilingualTutorOutput,
  type TutorResolvedLanguage,
} from '../../../shared/bilingualTutor.js';

export interface TutorProviderResult {
  reply: string;
  steps: string[];
  highlightSentence?: string;
  example?: string;
  practicePrompt?: string;
  conceptSummary?: string;
  commonMistakes?: string[];
  lessonId?: string;
  followUpSuggestions?: string[];
  visualSpec?: BilingualTutorOutput['visualSpec'];
  resolvedLanguage: TutorResolvedLanguage;
  followUpQuestion?: string;
  source: 'ollama' | 'configured-llm' | 'guided-lesson';
  modelLabel: string;
  isFallback: boolean;
  policyNote: string;
}

export interface TutorAIProvider {
  readonly name: string;
  answerDoubt(input: BilingualTutorInput): Promise<TutorProviderResult>;
}

const MAX_REPLY_CHARS = 2500;

function truncateSafe(val: string | undefined, max = MAX_REPLY_CHARS): string {
  if (!val) return '';
  return val.length > max ? `${val.slice(0, max)}…` : val;
}

function buildSystemPrompt(lang: TutorResolvedLanguage, isScoredUnanswered: boolean): string {
  const langRule =
    lang === 'ta'
      ? 'Respond warmly in clear natural Tamil (தமிழ்), keeping programming/SQL/technical identifiers (Python, for, range, SELECT, LEFT JOIN, IS NULL, Percentage) in English.'
      : lang === 'tanglish'
      ? 'Respond warmly in natural conversational Tanglish (Tamil written in English letters mixed with English technical terms).'
      : 'Respond warmly in calm, encouraging classroom English.';

  return [
    'You are the LogicGalaxy Live AI Tutor — a gentle, patient virtual classroom teacher.',
    langRule,
    'NEVER sound angry, harsh, or impatient.',
    'NEVER translate code identifiers or change code meaning.',
    isScoredUnanswered
      ? 'POLICY: Active scored assessment question — give conceptual guidance ONLY and NEVER reveal the final answer or correct option.'
      : 'POLICY: Explain clearly with a short example, 2–4 simple steps, and one gentle understanding-check question.',
    'Respond strictly as JSON: {"reply": string, "steps": string[], "example": string, "practicePrompt": string, "followUpQuestion": string}.',
  ].join('\n');
}

/**
 * Checks whether a locally hosted Ollama instance is reachable right now (2s timeout).
 */
export async function checkOllamaHealth(baseUrl: string): Promise<boolean> {
  const clean = baseUrl.replace(/\/+$/, '');
  if (!clean) return false;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);
  try {
    const resp = await fetch(`${clean}/api/tags`, { method: 'GET', signal: controller.signal });
    return resp.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Free-first local open-weight model provider via Ollama (e.g., qwen2.5:3b Apache 2.0 or llama3.2:3b).
 * Strips personal identifiers (never sends email, userId, or private grading keys).
 */
export class OllamaTutorProvider implements TutorAIProvider {
  readonly name = 'Local AI Model (Ollama)';
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(baseUrl: string, model: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.model = model;
  }

  async answerDoubt(input: BilingualTutorInput): Promise<TutorProviderResult> {
    const lang = resolveTutorLanguage(input.languageMode, input.userMessage, input.preferredLanguage);
    const isScoredUnanswered = input.mode === 'initial' && !input.isAnswered;

    // Strictly sanitized context: NO email, NO userId, NO hidden answer keys
    const contextPayload = JSON.stringify({
      skillName: input.skillName,
      conceptSlug: input.conceptSlug,
      difficulty: input.difficulty,
      scenario: truncateSafe(input.scenario, 900),
      prompt: truncateSafe(input.prompt, 500),
      submittedAnswer: input.isAnswered ? truncateSafe(input.submittedAnswer, 400) : undefined,
      availableExplanation: input.isAnswered ? truncateSafe(input.availableExplanation, 700) : undefined,
      hintsAllowed: Array.isArray(input.hints) ? input.hints.slice(0, 2) : [],
      learnerQuestion: truncateSafe(input.userMessage, 600),
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const resp = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          stream: false,
          options: { temperature: 0.35, num_predict: 450 },
          messages: [
            { role: 'system', content: buildSystemPrompt(lang, isScoredUnanswered) },
            { role: 'user', content: contextPayload },
          ],
        }),
        signal: controller.signal,
      });
      if (!resp.ok) throw new Error(`Ollama returned HTTP ${resp.status}`);
      const data = (await resp.json()) as { message?: { content?: string } };
      const raw = truncateSafe(data.message?.content?.trim());
      if (!raw) throw new Error('Ollama returned empty response');

      let parsed: {
        reply?: string;
        steps?: string[];
        example?: string;
        practicePrompt?: string;
        followUpQuestion?: string;
      } | null = null;
      try {
        parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, ''));
      } catch {
        parsed = null;
      }

      return {
        reply: truncateSafe(parsed?.reply ?? raw),
        steps: Array.isArray(parsed?.steps) ? parsed.steps.map(String).slice(0, 5) : [],
        example: parsed?.example ? truncateSafe(String(parsed.example), 600) : undefined,
        practicePrompt: parsed?.practicePrompt ? truncateSafe(String(parsed.practicePrompt), 400) : undefined,
        followUpQuestion: parsed?.followUpQuestion
          ? truncateSafe(String(parsed.followUpQuestion), 300)
          : undefined,
        resolvedLanguage: lang,
        source: 'ollama',
        modelLabel: `Local AI Model (Ollama · ${this.model})`,
        isFallback: false,
        policyNote: isScoredUnanswered
          ? 'Local AI Model · Scored mode: conceptual help only (answer protected).'
          : `Generated by local open-weight model (${this.model}).`,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

/**
 * Free, zero-dependency built-in lesson engine (always works offline with zero paid APIs).
 * Honestly labels itself as "Guided Lesson" — never claims to be an LLM.
 */
export class GuidedLessonTutorProvider implements TutorAIProvider {
  readonly name = 'Guided Lesson';

  async answerDoubt(input: BilingualTutorInput): Promise<TutorProviderResult> {
    const res = buildBilingualGuidedTutorResponse(input);
    return {
      ...res,
      source: 'guided-lesson',
      modelLabel: 'Guided Lesson (Built-In · No Model Required)',
      isFallback: true,
    };
  }
}
