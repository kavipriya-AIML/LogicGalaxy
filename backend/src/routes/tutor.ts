import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { requireTutorAuth, type TutorAuthRequest } from '../middleware/tutorAuth.js';
import { resolveTutorLanguage, type TutorResolvedLanguage } from '../../../shared/bilingualTutor.js';
import {
  GuidedLessonTutorProvider,
  inspectOllamaStatus,
  OllamaTutorProvider,
  type TutorConnectionStatus,
} from '../ai/tutorProvider.js';

const router = Router();

const RATE_WINDOW_MS = 60_000;
const TUTOR_CHAT_MAX_PER_MIN = 20;
const rateBuckets = new Map<string, number[]>();
const guidedLessonProvider = new GuidedLessonTutorProvider();

function allowTutorRequest(userId: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (prev.length >= TUTOR_CHAT_MAX_PER_MIN) {
    rateBuckets.set(userId, prev);
    return false;
  }
  prev.push(now);
  rateBuckets.set(userId, prev);
  return true;
}

const historyItemSchema = z.object({
  role: z.enum(['user', 'tutor']),
  text: z.string().min(1).max(600),
});

// Strict schema: unknown fields (such as client-supplied ollamaBaseUrl or model overrides) are stripped.
const tutorChatSchema = z.object({
  skillSlug: z.string().min(1).max(80).default('general'),
  skillName: z.string().min(1).max(120).default('General Learning'),
  questionId: z.string().max(120).optional(),
  questionNumber: z.number().int().min(1).max(500).optional(),
  totalQuestions: z.number().int().min(1).max(500).optional(),
  currentLesson: z.string().max(160).optional(),
  conceptSlug: z.string().max(100).optional(),
  difficulty: z.string().max(30).optional(),
  scenario: z.string().max(1500).optional(),
  prompt: z.string().max(1500).optional(),
  questionType: z.string().max(40).optional(),
  visualizationType: z.string().max(50).optional(),
  visualizationData: z.record(z.unknown()).optional(),
  hints: z.array(z.string().max(400)).max(3).optional(),
  mode: z.enum(['initial', 'adaptive', 'practice', 'mistakes', 'general']).optional(),
  isAnswered: z.boolean().optional(),
  submittedAnswer: z.string().max(1200).optional(),
  availableExplanation: z.string().max(1200).optional(),
  languageMode: z.enum(['en', 'ta', 'tanglish', 'auto']).default('auto'),
  preferredLanguage: z.enum(['en', 'ta', 'tanglish']).optional(),
  learnerContext: z
    .object({
      weakConcepts: z.array(z.string().max(100)).max(8).optional(),
      lastMistakeSummary: z.string().max(400).optional(),
      trackedSkills: z.array(z.string().max(80)).max(30).optional(),
    })
    .optional(),
  history: z.array(historyItemSchema).max(8).optional(),
  userMessage: z.string().trim().min(1).max(1000),
  stream: z.boolean().optional().default(false),
  useGuidedFallback: z.boolean().optional().default(false),
});

export async function getCurrentTutorStatus(): Promise<TutorConnectionStatus> {
  if (config.aiProvider === 'ollama') {
    return inspectOllamaStatus(config.ollamaBaseUrl, config.ollamaModel);
  }
  if (
    config.aiProvider === 'openai-compatible' &&
    Boolean(config.aiApiBaseUrl && config.aiApiKey && config.aiModel)
  ) {
    return {
      state: 'real_ai_connected',
      mode: 'configured-llm',
      providerLabel: `Hosted AI (${config.aiModel})`,
      ollamaConfigured: false,
      ollamaReachable: false,
      modelInstalled: true,
      modelName: config.aiModel,
      paidApiRequired: false,
      message: `Connected to configured server model (${config.aiModel}).`,
    };
  }
  return {
    state: 'guided_lesson_mode',
    mode: 'guided-lesson',
    providerLabel: 'Guided Lesson Mode (Built-In · Not AI Generated)',
    ollamaConfigured: false,
    ollamaReachable: false,
    modelInstalled: false,
    modelName: null,
    paidApiRequired: false,
    message: 'AI_PROVIDER is set to fallback. Built-in Guided Lesson Mode is active.',
  };
}

/**
 * GET /api/tutor/status
 * Exposes real AI connection health without leaking internal URLs, keys, or hostnames.
 */
router.get('/status', async (_req, res) => {
  const status = await getCurrentTutorStatus();
  res.json(status);
});

/**
 * POST /api/tutor/chat
 * Primary LogicGalaxy AI Tutor chat endpoint.
 * Never accepts arbitrary model names or backend URLs from clients.
 * Never silently disguises Guided Lesson fallback as Real AI.
 */
router.post('/chat', requireTutorAuth, async (req: TutorAuthRequest, res) => {
  if (!allowTutorRequest(req.userId ?? 'anon')) {
    res.status(429).json({
      error: 'Too many tutor requests. Please wait a minute before asking again.',
    });
    return;
  }

  const parsed = tutorChatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid AI tutor request.',
      details: parsed.error.flatten(),
    });
    return;
  }

  const p = parsed.data;
  const resolvedLanguage: TutorResolvedLanguage = resolveTutorLanguage(
    p.languageMode,
    p.userMessage,
    p.preferredLanguage
  );

  // Explicit opt-in Guided Lesson Mode (clearly labeled NOT AI-generated)
  if (p.useGuidedFallback || config.aiProvider === 'fallback') {
    const guided = await guidedLessonProvider.answerDoubt({
      ...p,
      languageMode: p.languageMode,
      preferredLanguage: resolvedLanguage,
    });
    res.json(guided);
    return;
  }

  const abortController = new AbortController();
  const onClose = () => {
    if (!res.writableEnded) abortController.abort();
  };
  res.on('close', onClose);

  try {
    if (config.aiProvider === 'ollama') {
      const status = await inspectOllamaStatus(config.ollamaBaseUrl, config.ollamaModel);
      if (status.state !== 'real_ai_connected') {
        res.status(503).json({
          error: status.message,
          aiStatus: status,
          fallbackAvailable: true,
        });
        return;
      }

      const ollama = new OllamaTutorProvider(
        config.ollamaBaseUrl,
        config.ollamaModel,
        config.ollamaTimeoutMs
      );

      if (p.stream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();

        const sendEvent = (event: string, data: unknown) => {
          if (!res.writableEnded) {
            res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
          }
        };

        try {
          const result = await ollama.streamDoubt(
            {
              ...p,
              languageMode: p.languageMode,
              preferredLanguage: resolvedLanguage,
            },
            {
              onToken: (token) => sendEvent('token', { token }),
            },
            abortController.signal
          );
          sendEvent('done', result);
        } catch (err) {
          if (!abortController.signal.aborted) {
            const detail = err instanceof Error ? err.message : 'Generation failed.';
            sendEvent('error', {
              error: `AI Tutor generation failed: ${detail}`,
              aiStatus: {
                ...status,
                state: 'ai_unavailable',
                providerLabel: 'AI Temporarily Unavailable',
              },
              fallbackAvailable: true,
            });
          }
        } finally {
          if (!res.writableEnded) res.end();
        }
        return;
      }

      const result = await ollama.answerDoubt(
        {
          ...p,
          languageMode: p.languageMode,
          preferredLanguage: resolvedLanguage,
        },
        abortController.signal
      );
      res.json(result);
      return;
    }

    // Configured OpenAI-compatible server provider (non-streaming JSON)
    if (
      config.aiProvider === 'openai-compatible' &&
      config.aiApiBaseUrl &&
      config.aiApiKey &&
      config.aiModel
    ) {
      const isScoredUnanswered = p.mode === 'initial' && !p.isAnswered;
      const base = config.aiApiBaseUrl.replace(/\/+$/, '');
      const resp = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.aiApiKey}`,
        },
        body: JSON.stringify({
          model: config.aiModel,
          max_tokens: 550,
          temperature: 0.35,
          messages: [
            {
              role: 'system',
              content: isScoredUnanswered
                ? 'You are LogicGalaxy AI Tutor. Active diagnostic: conceptual help only, zero spoilers. Reply strictly as JSON {"reply":string,"steps":string[],"example":string,"practicePrompt":string,"followUpQuestion":string}.'
                : 'You are LogicGalaxy AI Tutor, a friendly classroom teacher. Reply strictly as JSON {"reply":string,"steps":string[],"example":string,"practicePrompt":string,"followUpQuestion":string}.',
            },
            {
              role: 'user',
              content: JSON.stringify({
                skillName: p.skillName,
                prompt: p.prompt,
                scenario: p.scenario,
                userMessage: p.userMessage,
                language: resolvedLanguage,
              }),
            },
          ],
        }),
        signal: abortController.signal,
      });

      if (!resp.ok) {
        res.status(503).json({
          error: 'Configured AI provider is temporarily unavailable.',
          fallbackAvailable: true,
        });
        return;
      }
      const completion = (await resp.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = completion.choices?.[0]?.message?.content ?? '';
      const parsedJson = JSON.parse(raw.trim().replace(/^```json\s*|\s*```$/g, '')) as {
        reply?: string;
        steps?: string[];
        example?: string;
        practicePrompt?: string;
        followUpQuestion?: string;
      };
      res.json({
        reply: String(parsedJson.reply ?? raw),
        steps: Array.isArray(parsedJson.steps) ? parsedJson.steps.map(String).slice(0, 5) : [],
        example: parsedJson.example ? String(parsedJson.example) : undefined,
        practicePrompt: parsedJson.practicePrompt ? String(parsedJson.practicePrompt) : undefined,
        followUpQuestion: parsedJson.followUpQuestion ? String(parsedJson.followUpQuestion) : undefined,
        resolvedLanguage,
        source: 'configured-llm',
        modelLabel: `Hosted AI (${config.aiModel})`,
        isFallback: false,
        policyNote: isScoredUnanswered
          ? 'Diagnostic mode: conceptual assistance only — final answer protected.'
          : `Generated by ${config.aiModel}.`,
      });
      return;
    }

    res.status(503).json({
      error: 'No AI provider is currently available on the backend.',
      fallbackAvailable: true,
    });
  } catch (err) {
    if (abortController.signal.aborted) {
      if (!res.writableEnded) res.end();
      return;
    }
    const status = await inspectOllamaStatus(config.ollamaBaseUrl, config.ollamaModel);
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    res.status(503).json({
      error: isTimeout
        ? 'Local AI model took too long to respond. Please retry or switch to Guided Lesson Mode.'
        : status.state !== 'real_ai_connected'
        ? status.message
        : 'AI Tutor is temporarily unavailable. Please retry or switch to Guided Lesson Mode.',
      aiStatus: status,
      fallbackAvailable: true,
    });
  } finally {
    res.off('close', onClose);
  }
});

const generateChallengeSchema = z.object({
  skillSlug: z.string().min(1).max(80),
  skillName: z.string().min(1).max(120),
  conceptSlug: z.string().min(1).max(100),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  scenarioType: z.string().max(80).default('real-world-workplace'),
  language: z.enum(['en', 'ta', 'tanglish']).default('en'),
  includeVisual: z.boolean().optional().default(true),
});

/**
 * POST /api/tutor/generate-challenge
 * Produces a fresh unscored practice challenge using Ollama when connected,
 * or a clearly labeled structured template fallback. Never overwrites verified banks.
 */
router.post('/generate-challenge', requireTutorAuth, async (req: TutorAuthRequest, res) => {
  if (!allowTutorRequest(req.userId ?? 'anon')) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
    return;
  }
  const parsed = generateChallengeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid challenge generator payload.' });
    return;
  }
  const p = parsed.data;

  const fallbackChallenge = {
    title: `${p.skillName} Practice Scenario — ${p.conceptSlug}`,
    scenario: `In a ${p.scenarioType.replace(/-/g, ' ')} setting (${p.difficulty} difficulty), your team applies "${p.conceptSlug}" to solve a practical problem with real constraints.`,
    prompt: `Explain step by step how you would apply "${p.conceptSlug}" in ${p.skillName}, handle one edge case, and verify the result.`,
    rubric: [
      `Applies "${p.conceptSlug}" accurately to the scenario`,
      'Identifies at least one realistic edge case or trade-off',
      'Explains how to verify the outcome',
    ],
    explanation:
      'Generated via offline structured template (not AI-generated). Unscored practice does not change verified assessment results.',
    diagramType: p.includeVisual ? 'concept-outline' : undefined,
  };

  if (config.aiProvider === 'ollama') {
    const status = await inspectOllamaStatus(config.ollamaBaseUrl, config.ollamaModel);
    if (status.state === 'real_ai_connected') {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), Math.min(45_000, config.ollamaTimeoutMs));
      try {
        const langHint =
          p.language === 'ta'
            ? 'Write in simple clear Tamil (தமிழ்), keeping technical terms in English.'
            : p.language === 'tanglish'
            ? 'Write in friendly Tanglish (Tamil in English letters mixed with English technical terms).'
            : 'Write in clear, concise classroom English.';
        const resp = await fetch(`${config.ollamaBaseUrl.replace(/\/+$/, '')}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: config.ollamaModel,
            stream: false,
            think: false,
            format: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                scenario: { type: 'string' },
                prompt: { type: 'string' },
                rubric: { type: 'array', items: { type: 'string' } },
                explanation: { type: 'string' },
              },
              required: ['title', 'scenario', 'prompt', 'rubric', 'explanation'],
            },
            options: { temperature: 0.45, repeat_penalty: 1.15, num_predict: 550 },
            messages: [
              {
                role: 'system',
                content: `Create one fresh unscored ${p.difficulty} practice scenario for skill "${p.skillName}" and concept "${p.conceptSlug}" in a ${p.scenarioType} context. ${langHint} Return valid JSON only.`,
              },
              { role: 'user', content: 'Generate the practice challenge JSON now.' },
            ],
          }),
          signal: controller.signal,
        });
        if (resp.ok) {
          const data = (await resp.json()) as { message?: { content?: string } };
          const obj = JSON.parse(String(data.message?.content ?? '').trim()) as {
            title?: string;
            scenario?: string;
            prompt?: string;
            rubric?: string[];
            explanation?: string;
          };
          if (obj.title && obj.scenario && obj.prompt) {
            res.json({
              challenge: {
                title: String(obj.title).slice(0, 180),
                scenario: String(obj.scenario).slice(0, 1000),
                prompt: String(obj.prompt).slice(0, 800),
                rubric: Array.isArray(obj.rubric) ? obj.rubric.map(String).slice(0, 5) : fallbackChallenge.rubric,
                explanation: String(obj.explanation ?? 'AI-generated unscored practice. Verify with core documentation.').slice(0, 800),
                diagramType: p.includeVisual ? 'concept-outline' : undefined,
              },
              isVerified: false,
              source: 'ollama',
              modelLabel: `Real AI (Ollama · ${config.ollamaModel})`,
            });
            return;
          }
        }
      } catch {
        // Fall through cleanly to clearly labeled structured fallback
      } finally {
        clearTimeout(timeout);
      }
    }
  }

  res.json({
    challenge: fallbackChallenge,
    isVerified: false,
    source: 'structured-generator',
    modelLabel: 'Structured Generator (Offline · Not AI Generated)',
  });
});

export default router;
