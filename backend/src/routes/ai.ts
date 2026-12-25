import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { config } from '../config.js';
import { generateMentorFeedbackWithFallback } from '../ai/index.js';
import { generateValidatedScenario } from '../ai/scenarioGenerator.js';
import {
  resolveTutorLanguage,
  type TutorResolvedLanguage,
} from '../../../shared/bilingualTutor.js';
import {
  GuidedLessonTutorProvider,
  inspectOllamaStatus,
  OllamaTutorProvider,
} from '../ai/tutorProvider.js';

const router = Router();

const RATE_WINDOW_MS = 60_000;
const TTS_MAX_PER_MIN = 20;
const TUTOR_MAX_PER_MIN = 20;
const ttsBuckets = new Map<string, number[]>();
const tutorBuckets = new Map<string, number[]>();
const guidedLessonProvider = new GuidedLessonTutorProvider();

function allowBucket(buckets: Map<string, number[]>, userId: string, max: number): boolean {
  const now = Date.now();
  const prev = (buckets.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (prev.length >= max) {
    buckets.set(userId, prev);
    return false;
  }
  prev.push(now);
  buckets.set(userId, prev);
  return true;
}

function allowTts(userId: string): boolean {
  return allowBucket(ttsBuckets, userId, TTS_MAX_PER_MIN);
}

const mentorSchema = z.object({
  skillSlug: z.string().min(1).max(80),
  conceptSlug: z.string().max(80).optional(),
  missionTitle: z.string().max(160).optional(),
  objective: z.string().max(500).optional(),
  code: z.string().max(6000).optional(),
  errorMessage: z.string().max(600).optional(),
  actualOutput: z.string().max(1000).optional(),
  isCorrect: z.boolean().optional(),
  questionPrompt: z.string().max(500).optional(),
  studentQuestion: z.string().max(600).optional(),
  mistakeCategory: z.string().max(80).optional(),
  hintsUsed: z.number().int().min(0).max(10).optional(),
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

router.post('/mentor', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = mentorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid AI mentor request payload.', details: parsed.error.flatten() });
    return;
  }

  const result = await generateMentorFeedbackWithFallback(parsed.data);
  res.json(result);
});

router.post('/generate-scenario', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = generateScenarioSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid scenario generation payload.', details: parsed.error.flatten() });
    return;
  }

  const draft = await generateValidatedScenario(parsed.data);
  res.json(draft);
});

const tutorSchema = z.object({
  skillSlug: z.string().min(1).max(80),
  skillName: z.string().min(1).max(120),
  questionId: z.string().max(120).optional(),
  conceptSlug: z.string().max(80).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  scenario: z.string().max(1200).optional(),
  prompt: z.string().max(600).optional(),
  questionType: z.string().max(40).optional(),
  visualizationType: z.string().max(40).optional(),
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
  userMessage: z.string().min(1).max(600),
});

router.get('/tutor/status', requireAuth, async (_req: AuthenticatedRequest, res) => {
  if (config.aiProvider === 'ollama') {
    const status = await inspectOllamaStatus(config.ollamaBaseUrl, config.ollamaModel);
    res.json(status);
    return;
  }
  const hostedConfigured =
    config.aiProvider === 'openai-compatible' &&
    Boolean(config.aiApiBaseUrl && config.aiApiKey && config.aiModel);

  if (hostedConfigured) {
    res.json({
      state: 'real_ai_connected',
      mode: 'configured-llm',
      providerLabel: `Hosted Model (${config.aiModel})`,
      ollamaConfigured: false,
      ollamaReachable: false,
      modelInstalled: true,
      modelName: config.aiModel,
      paidApiRequired: false,
      message: `Connected to configured model (${config.aiModel}).`,
    });
    return;
  }
  res.json({
    state: 'guided_lesson_mode',
    mode: 'guided-lesson',
    providerLabel: 'Guided Lesson Mode (Built-In · Not AI Generated)',
    ollamaConfigured: false,
    ollamaReachable: false,
    modelInstalled: false,
    modelName: null,
    paidApiRequired: false,
    message: 'AI_PROVIDER is set to fallback. Built-in Guided Lesson Mode is active.',
  });
});

router.post('/tutor', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!allowBucket(tutorBuckets, req.userId ?? 'anon', TUTOR_MAX_PER_MIN)) {
    res.status(429).json({
      error: 'Too many tutor requests. Please wait a minute before asking again.',
    });
    return;
  }
  const parsed = tutorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid AI tutor request.', details: parsed.error.flatten() });
    return;
  }
  const p = parsed.data;
  const resolvedLanguage: TutorResolvedLanguage = resolveTutorLanguage(
    p.languageMode,
    p.userMessage,
    p.preferredLanguage
  );
  const isScoredUnanswered = p.mode === 'initial' && !p.isAnswered;

  // 1. Free-first local open-weight model via Ollama when configured and reachable
  if (config.aiProvider === 'ollama') {
    const ollama = new OllamaTutorProvider(
      config.ollamaBaseUrl,
      config.ollamaModel,
      config.ollamaTimeoutMs
    );
    try {
      const result = await ollama.answerDoubt({
        ...p,
        languageMode: p.languageMode,
        preferredLanguage: resolvedLanguage,
      });
      res.json(result);
      return;
    } catch {
      // Fall through cleanly to clearly-labeled Guided Lesson fallback for legacy /api/ai/tutor callers
    }
  }

  // Use configured OpenAI-compatible LLM when available on server; otherwise bilingual guided fallback
  if (
    config.aiProvider === 'openai-compatible' &&
    config.aiApiBaseUrl &&
    config.aiApiKey &&
    config.aiModel
  ) {
    const langInstruction =
      resolvedLanguage === 'ta'
        ? 'Respond warmly in clear natural Tamil (தமிழ்), keeping programming/SQL/technical identifiers (like Python, for, range, SELECT, LEFT JOIN, IS NULL, Percentage) in English.'
        : resolvedLanguage === 'tanglish'
        ? 'Respond warmly in natural conversational Tanglish (Tamil written in English letters mixed cleanly with English technical terms).'
        : 'Respond warmly in clear, gentle classroom English.';

    const systemPrompt = [
      'You are the LogicGalaxy Live AI Tutor — a gentle, encouraging classroom teacher.',
      langInstruction,
      'NEVER reveal the final answer, correct option, or exact numeric answer during an unanswered scored assessment.',
      'NEVER translate code identifiers or alter code meaning.',
      'Respond strictly as JSON: {"reply": string, "steps": string[], "highlightSentence": string, "example": string, "practicePrompt": string, "followUpQuestion": string}.',
      isScoredUnanswered
        ? 'POLICY: Active diagnostic test — conceptual help ONLY, zero spoilers.'
        : 'POLICY: Warm, structured classroom coaching grounded in the provided scenario.',
    ].join('\n');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 11000);
    try {
      const base = config.aiApiBaseUrl.replace(/\/+$/, '');
      const resp = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.aiApiKey}`,
        },
        body: JSON.stringify({
          model: config.aiModel,
          max_tokens: 500,
          temperature: 0.35,
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: JSON.stringify({
                skillName: p.skillName,
                conceptSlug: p.conceptSlug,
                difficulty: p.difficulty,
                scenario: p.scenario,
                prompt: p.prompt,
                visualizationType: p.visualizationType,
                hintsAllowed: p.hints?.slice(0, 2) ?? [],
                learnerContext: p.learnerContext,
                learnerQuestion: p.userMessage,
              }),
            },
          ],
        }),
        signal: controller.signal,
      });
      if (resp.ok) {
        const completion = (await resp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = completion.choices?.[0]?.message?.content ?? '';
        try {
          const parsedJson = JSON.parse(raw.trim().replace(/^```json\s*|\s*```$/g, '')) as {
            reply?: string;
            steps?: string[];
            highlightSentence?: string;
            example?: string;
            practicePrompt?: string;
            followUpQuestion?: string;
          };
          if (parsedJson?.reply) {
            res.json({
              reply: String(parsedJson.reply),
              steps: Array.isArray(parsedJson.steps) ? parsedJson.steps.map(String).slice(0, 5) : [],
              highlightSentence: parsedJson.highlightSentence ? String(parsedJson.highlightSentence) : undefined,
              example: parsedJson.example ? String(parsedJson.example) : undefined,
              practicePrompt: parsedJson.practicePrompt ? String(parsedJson.practicePrompt) : undefined,
              resolvedLanguage,
              followUpQuestion: parsedJson.followUpQuestion ? String(parsedJson.followUpQuestion) : undefined,
              source: 'configured-llm',
              modelLabel: config.aiModel,
              isFallback: false,
              policyNote: isScoredUnanswered
                ? 'Diagnostic mode: conceptual assistance only — final answer protected.'
                : `Generated by ${config.aiModel}.`,
            });
            return;
          }
        } catch {
          // Fall through cleanly to bilingual guided fallback
        }
      }
    } catch {
      // Fall through cleanly to bilingual guided fallback
    } finally {
      clearTimeout(timeout);
    }
  }

  const guided = await guidedLessonProvider.answerDoubt({
    ...p,
    languageMode: p.languageMode,
    preferredLanguage: resolvedLanguage,
  });
  res.json(guided);
});

const ttsSchema = z.object({
  text: z.string().min(1).max(1000),
  language: z.enum(['en', 'ta', 'tanglish']).default('en'),
  voiceStyle: z.enum(['soft', 'calm', 'friendly', 'professional']).default('soft'),
  speechSpeed: z.enum(['slow', 'normal', 'fast']).default('normal'),
});

router.post('/tts', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = ttsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid TTS request payload.' });
    return;
  }

  if (!allowTts(req.userId ?? 'anon')) {
    res.status(429).json({
      available: false,
      provider: 'browser-fallback',
      reason: 'Voice rate limit reached. Please wait a moment.',
    });
    return;
  }

  if (!config.googleCloudTtsApiKey) {
    res.json({
      available: false,
      provider: 'browser-fallback',
      reason:
        'GOOGLE_CLOUD_TTS_API_KEY is not configured on the server. Using browser speechSynthesis fallback when available.',
    });
    return;
  }

  const { text, language, voiceStyle, speechSpeed } = parsed.data;
  const languageCode = language === 'ta' ? 'ta-IN' : 'en-IN';
  const voiceName =
    language === 'ta'
      ? voiceStyle === 'professional'
        ? 'ta-IN-Wavenet-D'
        : 'ta-IN-Wavenet-A'
      : voiceStyle === 'professional'
      ? 'en-IN-Neural2-D'
      : 'en-IN-Neural2-A';

  const speakingRate =
    speechSpeed === 'slow' ? 0.84 : speechSpeed === 'fast' ? 1.06 : 0.94;
  const pitch =
    voiceStyle === 'calm' ? -0.8 : voiceStyle === 'friendly' ? 0.6 : voiceStyle === 'soft' ? 0.0 : 0.0;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const resp = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(config.googleCloudTtsApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text },
          voice: { languageCode, name: voiceName },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate,
            pitch,
          },
        }),
        signal: controller.signal,
      }
    );
    if (!resp.ok) {
      res.json({
        available: false,
        provider: 'browser-fallback',
        reason: `Google Cloud TTS returned HTTP ${resp.status}. Falling back to browser voice.`,
      });
      return;
    }
    const data = (await resp.json()) as { audioContent?: string };
    if (!data.audioContent) {
      res.json({
        available: false,
        provider: 'browser-fallback',
        reason: 'Google Cloud TTS returned empty audio content.',
      });
      return;
    }
    res.json({
      available: true,
      provider: 'google-cloud-tts',
      voiceName,
      mimeType: 'audio/mpeg',
      audioBase64: data.audioContent,
    });
  } catch {
    res.json({
      available: false,
      provider: 'browser-fallback',
      reason: 'Google Cloud TTS request timed out or failed. Using browser voice fallback.',
    });
  } finally {
    clearTimeout(timeout);
  }
});

export default router;
