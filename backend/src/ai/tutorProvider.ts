import {
  buildBilingualGuidedTutorResponse,
  resolveTutorLanguage,
  type BilingualTutorInput,
  type BilingualTutorOutput,
  type TutorResolvedLanguage,
} from '../../../shared/bilingualTutor.js';
import { QUESTION_ANSWER_KEYS } from '../data/authoritativeContent.js';

export type TutorConnectionState =
  | 'real_ai_connected'
  | 'model_download_required'
  | 'ollama_not_running'
  | 'ai_unavailable'
  | 'guided_lesson_mode';

export interface TutorConnectionStatus {
  state: TutorConnectionState;
  mode: 'local-model' | 'configured-llm' | 'guided-lesson';
  providerLabel: string;
  ollamaConfigured: boolean;
  ollamaReachable: boolean;
  modelInstalled: boolean;
  modelName: string | null;
  paidApiRequired: boolean;
  message: string;
}

export interface TutorHistoryEntry {
  role: 'user' | 'tutor';
  text: string;
}

export interface TutorChatRequestInput extends BilingualTutorInput {
  questionNumber?: number;
  totalQuestions?: number;
  currentLesson?: string;
  history?: TutorHistoryEntry[];
}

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
  answerDoubt(input: TutorChatRequestInput, signal?: AbortSignal): Promise<TutorProviderResult>;
}

const MAX_REPLY_CHARS = 3000;
const MAX_HISTORY_TURNS = 8;
const MAX_HISTORY_TEXT = 500;
const DEFAULT_OLLAMA_TIMEOUT_MS = 90_000;

function sanitizeText(val: string | undefined, max = MAX_REPLY_CHARS): string {
  if (!val) return '';
  const cleaned = val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<\|im_start\|>|<\|im_end\|>|\[INST\]|\[\/INST\]/gi, '')
    .trim();
  return cleaned.length > max ? `${cleaned.slice(0, max)}…` : cleaned;
}

/**
 * Removes any residual Qwen3 `<think>...</think>` reasoning tags safely.
 */
export function stripThinkTags(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<think>[\s\S]*$/gi, '')
    .trim();
}

function modelTagMatches(installedName: string, configuredModel: string): boolean {
  const installed = installedName.trim().toLowerCase();
  const target = configuredModel.trim().toLowerCase();
  if (!installed || !target) return false;
  if (installed === target) return true;
  if (!target.includes(':') && installed === `${target}:latest`) return true;
  if (target.endsWith(':latest') && installed === target.slice(0, -':latest'.length)) return true;
  return false;
}

/**
 * Inspects whether Ollama is reachable AND whether the configured model is downloaded.
 * Never leaks internal URLs or secrets in returned messages.
 */
export async function inspectOllamaStatus(
  baseUrl: string,
  configuredModel: string
): Promise<TutorConnectionStatus> {
  const clean = baseUrl.replace(/\/+$/, '');
  const model = configuredModel.trim() || 'qwen3:4b';
  if (!clean) {
    return {
      state: 'ollama_not_running',
      mode: 'guided-lesson',
      providerLabel: 'Ollama Not Configured',
      ollamaConfigured: false,
      ollamaReachable: false,
      modelInstalled: false,
      modelName: null,
      paidApiRequired: false,
      message: 'Ollama service address is not configured on the backend.',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const resp = await fetch(`${clean}/api/tags`, { method: 'GET', signal: controller.signal });
    if (!resp.ok) {
      return {
        state: 'ai_unavailable',
        mode: 'guided-lesson',
        providerLabel: 'AI Temporarily Unavailable',
        ollamaConfigured: true,
        ollamaReachable: false,
        modelInstalled: false,
        modelName: model,
        paidApiRequired: false,
        message: `Local AI service responded with HTTP ${resp.status}. You can retry or switch to Guided Lesson Mode.`,
      };
    }

    const data = (await resp.json().catch(() => ({}))) as {
      models?: Array<{ name?: string; model?: string }>;
    };
    const installedNames = Array.isArray(data.models)
      ? data.models
          .map((m) => String(m.name ?? m.model ?? '').trim())
          .filter(Boolean)
      : [];
    const found = installedNames.some((n) => modelTagMatches(n, model));

    if (!found) {
      return {
        state: 'model_download_required',
        mode: 'guided-lesson',
        providerLabel: `Model Download Required (${model})`,
        ollamaConfigured: true,
        ollamaReachable: true,
        modelInstalled: false,
        modelName: model,
        paidApiRequired: false,
        message: `Ollama is running, but model "${model}" is not installed yet. Run "ollama pull ${model}" and click Retry.`,
      };
    }

    return {
      state: 'real_ai_connected',
      mode: 'local-model',
      providerLabel: `Real AI Connected (Ollama · ${model})`,
      ollamaConfigured: true,
      ollamaReachable: true,
      modelInstalled: true,
      modelName: model,
      paidApiRequired: false,
      message: `Connected to local model "${model}" via Ollama.`,
    };
  } catch {
    return {
      state: 'ollama_not_running',
      mode: 'guided-lesson',
      providerLabel: 'Ollama Not Running',
      ollamaConfigured: true,
      ollamaReachable: false,
      modelInstalled: false,
      modelName: model,
      paidApiRequired: false,
      message: 'Ollama is not running right now. Start Ollama ("ollama serve") and click Retry Connection, or switch to Guided Lesson Mode.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Boolean helper preserved for backwards compatibility.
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

function resolveAuthoritativeGrounding(input: TutorChatRequestInput, isScoredUnanswered: boolean): {
  correctOption?: string;
  explanation?: string;
} | null {
  if (isScoredUnanswered || !input.isAnswered || !input.questionId) {
    return null;
  }
  const key = QUESTION_ANSWER_KEYS[input.questionId];
  if (!key) {
    return input.availableExplanation
      ? { explanation: sanitizeText(input.availableExplanation, 700) }
      : null;
  }
  return {
    correctOption: sanitizeText(String(key.correctOption ?? ''), 400),
    explanation: sanitizeText(String(key.explanation ?? input.availableExplanation ?? ''), 700),
  };
}

function buildLanguageInstruction(lang: TutorResolvedLanguage): string {
  if (lang === 'ta') {
    return [
      'Respond warmly in clear, simple, natural Tamil (தமிழ்).',
      'Keep programming, SQL, data science, and technical identifiers/keywords (such as Python, for, range, print, JavaScript, Array, Object, SQL, SELECT, LEFT JOIN, IS NULL, GraphQL, Pandas, Percentage) in English so code meaning stays exact.',
    ].join(' ');
  }
  if (lang === 'tanglish') {
    return 'Respond warmly in natural conversational Tanglish (Tamil written in English letters mixed cleanly with English technical terms like loop, variable, Array, Object, SELECT, Percentage).';
  }
  return 'Respond warmly in clear, calm, encouraging classroom English with simple words and short sentences.';
}

function buildSystemPrompt(
  lang: TutorResolvedLanguage,
  isScoredUnanswered: boolean,
  input: TutorChatRequestInput,
  mode: 'json' | 'stream'
): string {
  const skillLabel = sanitizeText(input.skillName || input.skillSlug || 'General Learning', 80);

  if (lang === 'ta') {
    const taPolicy = isScoredUnanswered
      ? 'This is an active scored question: give conceptual hints only and NEVER reveal the final answer.'
      : input.isAnswered
      ? 'The learner already submitted and locked their answer: explain clearly using the verified answer provided and never claim to change saved answers.'
      : 'Give one short example and keep it encouraging.';
    return [
      `You are the friendly LogicGalaxy AI teacher helping with "${skillLabel}".`,
      'Explain simply in 3-5 short sentences of clear natural Tamil (தமிழ்), keeping code/technical terms in English.',
      taPolicy,
    ].join('\n');
  }

  const policyLine = isScoredUnanswered
    ? 'STRICT POLICY: This is an active unanswered scored diagnostic question. Give conceptual help, definitions, and guiding hints ONLY. NEVER reveal, guess, or hint at the exact final answer, correct option letter, or exact numeric answer.'
    : input.isAnswered
    ? 'POLICY: The learner has already submitted and locked their answer. Give a complete, encouraging step-by-step explanation grounded in the verified answer and explanation provided. Never claim you can change, unlock, or resubmit their saved answer or score.'
    : 'POLICY: Explain clearly like a patient classroom teacher with a short concept summary, 2-4 simple steps, one concrete example, and a gentle follow-up practice question.';

  const formatLine =
    mode === 'json'
      ? 'Respond ONLY as valid JSON (no markdown fences, no extra commentary): {"reply": string, "steps": string[], "example": string, "practicePrompt": string, "followUpQuestion": string}.'
      : [
          'Format cleanly for a live classroom teaching board using these exact lightweight section headings (plain text, no markdown bold/stars/hashes):',
          'Explanation: <clear direct explanation in 2-4 sentences>',
          'Steps:',
          '- <step 1>',
          '- <step 2>',
          '- <step 3>',
          'Example: <short concrete example or code snippet>',
          'Try this: <one gentle follow-up question for the learner>',
        ].join('\n');

  return [
    `You are the LogicGalaxy Live AI Tutor — a friendly, patient virtual classroom teacher currently helping with "${skillLabel}".`,
    buildLanguageInstruction(lang),
    'You support ALL skills dynamically (programming, databases, data science, communication, aptitude, logical reasoning, leadership, teamwork, business analytics, time management, and custom skills).',
    'Never sound angry, impatient, or judgmental. Never invent scores, certificates, or claim to alter submitted answers or history.',
    'Keep code identifiers unchanged and never mistranslate syntax.',
    'Keep the response concise and easy for a student to read (roughly 120-260 words).',
    policyLine,
    formatLine,
  ].join('\n');
}

function buildContextSummary(input: TutorChatRequestInput, isScoredUnanswered: boolean): string {
  const lines: string[] = [];
  if (input.skillName || input.skillSlug) {
    lines.push(`Skill: ${sanitizeText(input.skillName || input.skillSlug, 80)}`);
  }
  if (input.currentLesson) {
    lines.push(`Current Lesson: ${sanitizeText(input.currentLesson, 140)}`);
  }
  if (typeof input.questionNumber === 'number' && input.questionNumber > 0) {
    const totalPart =
      typeof input.totalQuestions === 'number' && input.totalQuestions > 0
        ? ` of ${input.totalQuestions}`
        : '';
    lines.push(`Question Number: ${input.questionNumber}${totalPart}`);
  }
  if (input.conceptSlug) {
    lines.push(`Concept: ${sanitizeText(input.conceptSlug, 80)}`);
  }
  if (input.difficulty) {
    lines.push(`Difficulty: ${sanitizeText(input.difficulty, 30)}`);
  }
  if (input.scenario) {
    lines.push(`Scenario: ${sanitizeText(input.scenario, 1000)}`);
  }
  if (input.prompt) {
    lines.push(`Question: ${sanitizeText(input.prompt, 700)}`);
  }
  if (Array.isArray(input.hints) && input.hints.length > 0) {
    lines.push(`Allowed hints: ${input.hints.slice(0, 2).map((h) => sanitizeText(h, 250)).join(' | ')}`);
  }
  if (input.learnerContext?.weakConcepts?.length) {
    lines.push(
      `Learner weak concepts: ${input.learnerContext.weakConcepts
        .slice(0, 5)
        .map((c) => sanitizeText(c, 60))
        .join(', ')}`
    );
  }
  if (input.learnerContext?.lastMistakeSummary && !isScoredUnanswered) {
    lines.push(`Recent mistake note: ${sanitizeText(input.learnerContext.lastMistakeSummary, 300)}`);
  }

  const grounding = resolveAuthoritativeGrounding(input, isScoredUnanswered);
  if (input.isAnswered && !isScoredUnanswered) {
    if (input.submittedAnswer) {
      lines.push(`Learner submitted (locked) answer: ${sanitizeText(input.submittedAnswer, 400)}`);
    }
    if (grounding?.correctOption) {
      lines.push(`Verified authoritative answer (source of truth): ${grounding.correctOption}`);
    }
    if (grounding?.explanation) {
      lines.push(`Verified authoritative explanation (source of truth): ${grounding.explanation}`);
    }
  }

  return lines.length > 0 ? `[Context]\n${lines.join('\n')}\n\n[Student Question]\n` : '';
}

function buildConversationMessages(
  input: TutorChatRequestInput,
  lang: TutorResolvedLanguage,
  isScoredUnanswered: boolean,
  mode: 'json' | 'stream'
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: buildSystemPrompt(lang, isScoredUnanswered, input, mode) },
  ];

  const recentHistory = Array.isArray(input.history)
    ? input.history.slice(-MAX_HISTORY_TURNS)
    : [];
  for (const h of recentHistory) {
    const clean = sanitizeText(h.text, MAX_HISTORY_TEXT);
    if (!clean) continue;
    messages.push({
      role: h.role === 'user' ? 'user' : 'assistant',
      content: clean,
    });
  }

  const contextPrefix = buildContextSummary(input, isScoredUnanswered);
  const question = sanitizeText(input.userMessage, 1000);
  messages.push({
    role: 'user',
    content: `${contextPrefix}${question}`,
  });

  return messages;
}

/**
 * Extracts structured classroom sections from streamed plain-text Ollama output.
 */
export function parseClassroomProse(rawText: string): {
  reply: string;
  steps: string[];
  example?: string;
  practicePrompt?: string;
  followUpQuestion?: string;
} {
  const clean = stripThinkTags(rawText).trim();
  if (!clean) {
    return { reply: '', steps: [] };
  }

  const sectionRe = /^(Explanation|Steps|Example|Try this|Follow-up)\s*:\s*/gim;
  const matches = [...clean.matchAll(sectionRe)];
  if (matches.length === 0) {
    return { reply: sanitizeText(clean, MAX_REPLY_CHARS), steps: [] };
  }

  const sections: Record<string, string> = {};
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const key = m[1].toLowerCase();
    const start = (m.index ?? 0) + m[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? clean.length) : clean.length;
    sections[key] = clean.slice(start, end).trim();
  }

  const stepsRaw = sections['steps'] ?? '';
  const steps = stepsRaw
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 5);

  const explanation = sections['explanation'] || clean.slice(0, matches[0].index ?? 0).trim() || clean;
  const example = sections['example'] ? sanitizeText(sections['example'], 900) : undefined;
  const tryThis = sections['try this'] || sections['follow-up'] || undefined;

  return {
    reply: sanitizeText(explanation, MAX_REPLY_CHARS),
    steps,
    example,
    practicePrompt: tryThis ? sanitizeText(tryThis, 400) : undefined,
    followUpQuestion: tryThis ? sanitizeText(tryThis, 300) : undefined,
  };
}

function buildSafeVisualSpec(
  input: TutorChatRequestInput,
  lang: TutorResolvedLanguage
): BilingualTutorOutput['visualSpec'] {
  try {
    const guided = buildBilingualGuidedTutorResponse({
      ...input,
      languageMode: input.languageMode,
      preferredLanguage: lang,
    });
    return guided.visualSpec;
  } catch {
    return undefined;
  }
}

function combineAbortSignals(
  callerSignal: AbortSignal | undefined,
  timeoutMs: number
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort();
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }
  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timeout);
      if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort);
    },
  };
}

const TUTOR_RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    steps: { type: 'array', items: { type: 'string' } },
    example: { type: 'string' },
    practicePrompt: { type: 'string' },
    followUpQuestion: { type: 'string' },
  },
  required: ['reply', 'steps', 'example', 'practicePrompt', 'followUpQuestion'],
};

/**
 * Real AI Tutor provider backed by locally hosted Ollama (e.g., qwen3:4b).
 * Strictly sanitizes input, never sends email/userId/hidden keys for unanswered questions,
 * supports conversation history, Qwen3 think:false compatibility, and NDJSON token streaming.
 */
export class OllamaTutorProvider implements TutorAIProvider {
  readonly name = 'Real AI (Ollama)';
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly timeoutMs: number;

  constructor(baseUrl: string, model: string, timeoutMs = DEFAULT_OLLAMA_TIMEOUT_MS) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.model = model.trim() || 'qwen3:4b';
    this.timeoutMs = Number.isFinite(timeoutMs) && timeoutMs >= 5000 ? timeoutMs : DEFAULT_OLLAMA_TIMEOUT_MS;
  }

  async answerDoubt(
    input: TutorChatRequestInput,
    callerSignal?: AbortSignal
  ): Promise<TutorProviderResult> {
    const lang = resolveTutorLanguage(input.languageMode, input.userMessage, input.preferredLanguage);
    const isScoredUnanswered = input.mode === 'initial' && !input.isAnswered;
    // Use think:true (reading only message.content) for Tamil so Qwen3 avoids English CoT leaks & looping.
    const useThinkingForTamil = lang === 'ta';
    const messages = buildConversationMessages(
      input,
      lang,
      isScoredUnanswered,
      useThinkingForTamil ? 'stream' : 'json'
    );

    const { signal, cleanup } = combineAbortSignals(callerSignal, this.timeoutMs);
    try {
      const requestBody = useThinkingForTamil
        ? {
            model: this.model,
            stream: false,
            think: true,
            options: { temperature: 0.35, repeat_penalty: 1.15, num_predict: 2560 },
            messages,
          }
        : {
            model: this.model,
            stream: false,
            think: false,
            format: TUTOR_RESPONSE_JSON_SCHEMA,
            options: { temperature: 0.35, repeat_penalty: 1.15, num_predict: 700 },
            messages,
          };

      const resp = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal,
      });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`Ollama HTTP ${resp.status}: ${errText.slice(0, 180)}`);
      }
      const data = (await resp.json()) as { message?: { content?: string } };
      const raw = stripThinkTags(data.message?.content ?? '');
      if (!raw) throw new Error('Ollama returned an empty response.');

      let parsed: {
        reply?: string;
        steps?: string[];
        example?: string;
        practicePrompt?: string;
        followUpQuestion?: string;
      } | null = null;
      try {
        const jsonCandidate = raw.replace(/^```json\s*|\s*```$/g, '').trim();
        parsed = JSON.parse(jsonCandidate);
      } catch {
        parsed = null;
      }

      const fallbackProse = parsed ? null : parseClassroomProse(raw);
      const reply = sanitizeText(parsed?.reply ?? fallbackProse?.reply ?? raw, MAX_REPLY_CHARS);
      const steps = parsed
        ? Array.isArray(parsed.steps)
          ? parsed.steps.map((s) => sanitizeText(String(s), 400)).filter(Boolean).slice(0, 5)
          : []
        : fallbackProse?.steps ?? [];
      const example = parsed?.example
        ? sanitizeText(String(parsed.example), 900)
        : fallbackProse?.example;
      const practicePrompt = parsed?.practicePrompt
        ? sanitizeText(String(parsed.practicePrompt), 400)
        : fallbackProse?.practicePrompt;
      const followUpQuestion = parsed?.followUpQuestion
        ? sanitizeText(String(parsed.followUpQuestion), 300)
        : fallbackProse?.followUpQuestion;

      return {
        reply,
        steps,
        example,
        practicePrompt,
        followUpQuestion,
        visualSpec: buildSafeVisualSpec(input, lang),
        resolvedLanguage: lang,
        source: 'ollama',
        modelLabel: `Real AI (Ollama · ${this.model})`,
        isFallback: false,
        policyNote: isScoredUnanswered
          ? `Real AI (${this.model}) · Scored diagnostic mode: conceptual help only (answer protected).`
          : `Generated live by local model (${this.model}) via Ollama.`,
      };
    } finally {
      cleanup();
    }
  }

  async streamDoubt(
    input: TutorChatRequestInput,
    callbacks: { onToken: (delta: string) => void },
    callerSignal?: AbortSignal
  ): Promise<TutorProviderResult> {
    const lang = resolveTutorLanguage(input.languageMode, input.userMessage, input.preferredLanguage);
    const isScoredUnanswered = input.mode === 'initial' && !input.isAnswered;
    const messages = buildConversationMessages(input, lang, isScoredUnanswered, 'stream');

    const { signal, cleanup } = combineAbortSignals(callerSignal, this.timeoutMs);
    try {
      const resp = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          stream: true,
          // Keep Qwen3 reasoning strictly inside chunk.message.thinking (never leaked into student-facing content)
          think: true,
          options: { temperature: 0.35, repeat_penalty: 1.15, num_predict: 2560 },
          messages,
        }),
        signal,
      });
      if (!resp.ok || !resp.body) {
        const errText = await resp.text().catch(() => '');
        throw new Error(`Ollama HTTP ${resp.status}: ${errText.slice(0, 180)}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let lineBuffer = '';
      let fullRaw = '';
      let lastEmittedLen = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split('\n');
        lineBuffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          let chunk: { message?: { content?: string }; done?: boolean; error?: string };
          try {
            chunk = JSON.parse(trimmed);
          } catch {
            continue;
          }
          if (chunk.error) {
            throw new Error(chunk.error);
          }
          const delta = chunk.message?.content ?? '';
          if (delta) {
            fullRaw += delta;
            const visible = stripThinkTags(fullRaw);
            if (visible.length > lastEmittedLen) {
              callbacks.onToken(visible.slice(lastEmittedLen));
              lastEmittedLen = visible.length;
            }
          }
        }
      }

      if (lineBuffer.trim()) {
        try {
          const lastChunk = JSON.parse(lineBuffer.trim()) as { message?: { content?: string } };
          if (lastChunk.message?.content) {
            fullRaw += lastChunk.message.content;
          }
        } catch {
          // ignore trailing partial JSON
        }
      }

      const finalVisible = stripThinkTags(fullRaw);
      if (!finalVisible) {
        throw new Error('Ollama returned an empty streamed response.');
      }
      if (finalVisible.length > lastEmittedLen) {
        callbacks.onToken(finalVisible.slice(lastEmittedLen));
      }

      const parsed = parseClassroomProse(finalVisible);
      return {
        reply: parsed.reply || sanitizeText(finalVisible, MAX_REPLY_CHARS),
        steps: parsed.steps,
        example: parsed.example,
        practicePrompt: parsed.practicePrompt,
        followUpQuestion: parsed.followUpQuestion,
        visualSpec: buildSafeVisualSpec(input, lang),
        resolvedLanguage: lang,
        source: 'ollama',
        modelLabel: `Real AI (Ollama · ${this.model})`,
        isFallback: false,
        policyNote: isScoredUnanswered
          ? `Real AI (${this.model}) · Scored diagnostic mode: conceptual help only (answer protected).`
          : `Generated live by local model (${this.model}) via Ollama.`,
      };
    } finally {
      cleanup();
    }
  }
}

/**
 * Free, zero-dependency built-in lesson engine (always works offline with zero paid APIs).
 * Honestly labels itself as "Guided Lesson Mode" — never claims to be an LLM.
 */
export class GuidedLessonTutorProvider implements TutorAIProvider {
  readonly name = 'Guided Lesson Mode';

  async answerDoubt(input: TutorChatRequestInput): Promise<TutorProviderResult> {
    const res = buildBilingualGuidedTutorResponse(input);
    return {
      ...res,
      source: 'guided-lesson',
      modelLabel: 'Guided Lesson Mode (Built-In · Not AI Generated)',
      isFallback: true,
    };
  }
}
