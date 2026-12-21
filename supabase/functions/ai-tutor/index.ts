import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQ = 24;
const rateBuckets = new Map<string, number[]>();

type TutorLanguageMode = 'en' | 'ta' | 'tanglish' | 'auto';
type TutorResolvedLanguage = 'en' | 'ta' | 'tanglish';

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQ) {
    rateBuckets.set(userId, prev);
    return false;
  }
  prev.push(now);
  rateBuckets.set(userId, prev);
  return true;
}

const TANGLISH_MARKERS = [
  'epdi', 'eppadi', 'enna', 'kekkudhu', 'kekudhu', 'puriyala', 'puriyale',
  'sollunga', 'pannunga', 'kudu', 'kodunga', 'indha', 'intha', 'idhu', 'adhu',
  'yaen', 'vanakkam', 'konjam', 'theriyala', 'paarunga', 'irukku', 'illa',
  'aguthu', 'aaguthu', 'artham', 'vilakkam', 'kelvi', 'mudiyala', 'venum',
];

function detectLanguage(text: string): TutorResolvedLanguage {
  const raw = String(text ?? '').trim();
  const lower = ` ${raw.toLowerCase()} `;
  if (/\b(tanglish|tamil\s*\+\s*english|tamil and english)\b/.test(lower)) return 'tanglish';
  if (/\b(in tamil|tamil la|tamil-la)\b/.test(lower) || /தமிழில்/.test(raw)) return 'ta';
  if (/\b(in english|english la)\b/.test(lower)) return 'en';
  if (/[\u0B80-\u0BFF]/.test(raw)) return 'ta';
  const strong = TANGLISH_MARKERS.some((m) => new RegExp(`\\b${m}\\b`, 'i').test(lower));
  return strong ? 'tanglish' : 'en';
}

function resolveLanguage(
  mode: TutorLanguageMode | undefined,
  msg: string,
  preferred?: TutorResolvedLanguage
): TutorResolvedLanguage {
  if (mode === 'ta' || mode === 'tanglish' || mode === 'en') return mode;
  if (mode === 'auto' || !mode) return detectLanguage(msg);
  return preferred ?? 'en';
}

interface TutorRequest {
  action?: 'chat' | 'tts';
  // TTS fields
  text?: string;
  language?: TutorResolvedLanguage;
  voiceStyle?: 'soft' | 'calm' | 'friendly' | 'professional';
  speechSpeed?: 'slow' | 'normal' | 'fast';
  // Chat fields
  skillSlug?: string;
  skillName?: string;
  questionId?: string;
  conceptSlug?: string;
  difficulty?: string;
  scenario?: string;
  prompt?: string;
  questionType?: string;
  visualizationType?: string;
  visualizationData?: Record<string, unknown>;
  hints?: string[];
  mode?: string;
  isAnswered?: boolean;
  languageMode?: TutorLanguageMode;
  preferredLanguage?: TutorResolvedLanguage;
  learnerContext?: {
    weakConcepts?: string[];
    lastMistakeSummary?: string;
    trackedSkills?: string[];
  };
  userMessage?: string;
  history?: Array<{ role: 'user' | 'tutor'; text: string }>;
}

function buildPolicyNote(lang: TutorResolvedLanguage, isScoredUnanswered: boolean): string {
  if (isScoredUnanswered) {
    if (lang === 'ta') return 'மதிப்பீட்டு முறை: கருத்து உதவி மட்டுமே — சரியான விடை வெளிப்படுத்தப்படாது.';
    if (lang === 'tanglish') return 'Scored assessment mode: concept help mattum — final answer reveal panna maatrom.';
    return 'Scored assessment mode: conceptual help only — final answers are never revealed.';
  }
  if (lang === 'ta') return 'வழிகாட்டும் ஆசிரியர் (Rule-Based · வெளிப்புற LLM இணைக்கப்படவில்லை).';
  if (lang === 'tanglish') return 'Guided Tutor (Rule-Based fallback · external LLM configure pannala).';
  return 'Guided classroom explanation (Rule-Based fallback — no external LLM configured).';
}

function buildGuidedFallback(p: TutorRequest, lang: TutorResolvedLanguage) {
  const msg = String(p.userMessage ?? '').trim().toLowerCase();
  const skillSlug = String(p.skillSlug ?? 'general');
  const skillName = String(p.skillName ?? skillSlug.replace(/-/g, ' '));
  const concept = String(p.conceptSlug ?? skillSlug).replace(/-/g, ' ');
  const isScoredUnanswered = p.mode === 'initial' && !p.isAnswered;
  const scenarioLine = p.scenario
    ? String(p.scenario).split(/[.!?\n]/).map((s) => s.trim()).filter(Boolean)[0] ?? ''
    : '';
  const policyNote = buildPolicyNote(lang, isScoredUnanswered);

  if (msg.includes('arrow') || msg.includes('diagram') || msg.includes('visual') || msg.includes('chart') || msg.includes('வரைபடம்')) {
    return {
      resolvedLanguage: lang,
      reply:
        lang === 'ta'
          ? 'வரைபடத்தில் உள்ள ஒவ்வொரு அம்புக்குறியும், அட்டையும் கேள்வியின் தகவலையே காட்டுகிறது — சரியான விடையைக் காட்டாது.'
          : lang === 'tanglish'
          ? 'Visual board-la irukkura ovvoru arrow, card, or chart bar clue-ai mattum dhaan kaattum — answer-ai reveal pannaadhu.'
          : `Every arrow, bar, card, or table row on the visual board encodes a stated clue from the ${skillName} scenario — never the final answer.`,
      steps:
        lang === 'ta'
          ? ['வரைபடத்தில் உள்ள ஒவ்வொரு பெயரையும் பாருங்கள்.', 'அம்புக்குறியின் திசையை மாற்றாமல் படியுங்கள்.', 'விதியை மீறும் விடைகளை நீக்கவும்.']
          : lang === 'tanglish'
          ? ['Labels & values-ai first paarunga.', 'Arrows direction careful-aa trace pannunga.', 'Rule break panra options eliminate pannunga.']
          : ['Inspect each labeled card, bar, table column, or code line.', 'Read each arrow strictly in the direction stated.', 'Eliminate any option that breaks a shown relationship.'],
      highlightSentence: scenarioLine || p.prompt,
      followUpQuestion:
        lang === 'ta'
          ? 'எந்தத் தொடர்பு அதிக விடைகளை நீக்க உதவுகிறது?'
          : lang === 'tanglish'
          ? 'Endha relationship most options-ai rule out pannudhu?'
          : 'Which relationship on the board locks down the most options?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (msg.includes('hint') || msg.includes('clue') || msg.includes('குறிப்பு')) {
    const clue =
      Array.isArray(p.hints) && p.hints[0]
        ? String(p.hints[0]).trim()
        : `Focus on the core rule for ${concept} and test each option against every stated fact.`;
    return {
      resolvedLanguage: lang,
      reply:
        lang === 'ta'
          ? `"${concept}" கருத்திற்கான ஒரு குறிப்பு: ${clue}`
          : lang === 'tanglish'
          ? `"${concept}"-ku oru gentle hint: ${clue}`
          : `Here is a conceptual hint for ${concept}: ${clue}`,
      steps: [clue, lang === 'ta' ? 'இதை வைத்து விடைகளை ஒவ்வொன்றாக ஒப்பிடுங்கள்.' : 'Apply that clue step by step before picking an answer.'],
      highlightSentence: scenarioLine || p.prompt,
      followUpQuestion:
        lang === 'ta' ? 'இந்தக் குறிப்பால் எதை நீக்கலாம்?' : 'What does that clue let you eliminate first?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (msg.includes('python') || msg.includes('loop') || msg.includes('range(')) {
    return {
      resolvedLanguage: lang,
      reply:
        lang === 'ta'
          ? 'Python-இல் `for` loop ஒரு வேலையைப் பலமுறை செய்கிறது. `range(3)` என்பது 0-இலிருந்து தொடங்கி 3-க்கு முன் நிற்கும் (`0, 1, 2`).'
          : lang === 'tanglish'
          ? 'Python-la `for` loop oru work-ai repeat pannudhu. `range(3)` 0-la start aagi 3-ku munnadi stop aagum (`0, 1, 2`).'
          : 'In Python, a `for` loop repeats a block cleanly. Remember: `range(3)` starts at `0` and stops before `3` (`0, 1, 2`).',
      steps: [
        'Start `total = 0`.',
        'Iteration 1: `i = 0`, `total = 0`.',
        'Iteration 2: `i = 1`, `total = 1`.',
        'Iteration 3: `i = 2`, `total = 3`.',
      ],
      example: '`for i in range(3): print(i)` → `0, 1, 2`.',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (msg.includes('sql') || msg.includes('join')) {
    return {
      resolvedLanguage: lang,
      reply:
        lang === 'ta'
          ? 'SQL `LEFT JOIN` இடது அட்டவணையின் எல்லா வரிசைகளையும் வைத்திருக்கும்; பொருத்தம் இல்லாவிட்டால் `NULL` காட்டும்.'
          : lang === 'tanglish'
          ? 'SQL `LEFT JOIN` left table rows ellathaiyum vachukkum; match illana `NULL` kaattum.'
          : 'A SQL `LEFT JOIN` keeps every row from the left table and fills unmatched right-side columns with `NULL`.',
      steps: [
        'Start from the left table in `FROM`.',
        'Match keys using `ON`.',
        'Unmatched rows appear with `NULL`. Check missing values with `IS NULL`.',
      ],
      example: '`WHERE ticket_code IS NULL` finds missing values accurately.',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  return {
    resolvedLanguage: lang,
    reply:
      lang === 'ta'
        ? `இந்த ${skillName} கேள்வியை ("${concept}") படிப்படியாகப் பார்ப்போம். ${scenarioLine ? `முக்கியக் குறிப்பு: "${scenarioLine}".` : ''}`
        : lang === 'tanglish'
        ? `Indha ${skillName} question-ai ("${concept}") step by step paarppom. ${scenarioLine ? `First clue: "${scenarioLine}".` : ''}`
        : `Let us walk through this ${skillName} question (${concept}) gently, step by step. ${
            scenarioLine ? `Key starting clue: "${scenarioLine}".` : 'Start from the main objective and stated constraints.'
          }`,
    steps:
      lang === 'ta'
        ? ['கேள்வியின் நிபந்தனைகளை ஒவ்வொன்றாகக் குறிக்கவும்.', p.prompt ? `என்ன கேட்கப்படுகிறது: "${p.prompt}".` : 'இலக்கை உறுதிப்படுத்தவும்.', 'ஒவ்வொரு விடையையும் விதிகளுடன் ஒப்பிடுங்கள்.']
        : lang === 'tanglish'
        ? ['Ella clues and constraints-ai note pannunga.', p.prompt ? `Core ask: "${p.prompt}".` : 'Exact target confirm pannunga.', 'Ovvoru option-ai rules kooda check pannunga.']
        : [
            'Identify every stated fact, constraint, or number in the scenario.',
            p.prompt ? `Check exactly what is asked: "${p.prompt}".` : 'Confirm the exact target of the question.',
            'Compare options against the rules one at a time before committing.',
          ],
    highlightSentence: scenarioLine || p.prompt,
    followUpQuestion:
      lang === 'ta'
        ? 'இதை இன்னும் எளிமையாக விளக்கட்டுமா, அல்லது ஒரு உதாரணம் காட்டட்டுமா?'
        : lang === 'tanglish'
        ? 'Simple breakdown venuma illa example venuma?'
        : 'Would you like a simpler breakdown, an analogy, or a hint?',
    source: 'guided-tutor-fallback',
    modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
    isFallback: true,
    policyNote,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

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

  if (!checkRateLimit(userRes.user.id)) {
    return json({ error: 'Too many tutor requests. Please wait a moment before asking again.' }, 429);
  }

  const body = (await req.json().catch(() => ({}))) as TutorRequest;

  // Optional server-side Google Cloud Text-to-Speech (ta-IN / en-IN neural voices)
  if (body.action === 'tts') {
    const text = String(body.text ?? '').trim().slice(0, 1000);
    if (!text) return json({ error: 'Text is required for speech synthesis.' }, 400);

    const ttsKey = Deno.env.get('GOOGLE_CLOUD_TTS_API_KEY') ?? '';
    if (!ttsKey) {
      return json({
        available: false,
        provider: 'browser-fallback',
        reason: 'GOOGLE_CLOUD_TTS_API_KEY is not configured on the server.',
      });
    }

    const lang = body.language ?? 'en';
    const voiceStyle = body.voiceStyle ?? 'soft';
    const speechSpeed = body.speechSpeed ?? 'normal';
    const languageCode = lang === 'ta' ? 'ta-IN' : 'en-IN';
    const voiceName =
      lang === 'ta'
        ? voiceStyle === 'professional'
          ? 'ta-IN-Wavenet-D'
          : 'ta-IN-Wavenet-A'
        : voiceStyle === 'professional'
        ? 'en-IN-Neural2-D'
        : 'en-IN-Neural2-A';
    const speakingRate = speechSpeed === 'slow' ? 0.84 : speechSpeed === 'fast' ? 1.06 : 0.94;
    const pitch = voiceStyle === 'calm' ? -0.8 : voiceStyle === 'friendly' ? 0.6 : 0.0;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
      const resp = await fetch(
        `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(ttsKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            input: { text },
            voice: { languageCode, name: voiceName },
            audioConfig: { audioEncoding: 'MP3', speakingRate, pitch },
          }),
          signal: controller.signal,
        }
      );
      if (!resp.ok) {
        return json({
          available: false,
          provider: 'browser-fallback',
          reason: `Google Cloud TTS returned HTTP ${resp.status}.`,
        });
      }
      const data = (await resp.json()) as { audioContent?: string };
      if (!data.audioContent) {
        return json({
          available: false,
          provider: 'browser-fallback',
          reason: 'Google Cloud TTS returned empty audio content.',
        });
      }
      return json({
        available: true,
        provider: 'google-cloud-tts',
        voiceName,
        mimeType: 'audio/mpeg',
        audioBase64: data.audioContent,
      });
    } catch {
      return json({
        available: false,
        provider: 'browser-fallback',
        reason: 'Google Cloud TTS timed out or failed.',
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  const userMessage = String(body.userMessage ?? '').trim().slice(0, 600);
  if (!userMessage) {
    return json({ error: 'Please enter a question for the AI Tutor.' }, 400);
  }

  const resolvedLanguage = resolveLanguage(body.languageMode, userMessage, body.preferredLanguage);
  const aiBaseUrl = (Deno.env.get('AI_API_BASE_URL') ?? '').replace(/\/+$/, '');
  const aiApiKey = Deno.env.get('AI_API_KEY') ?? '';
  const aiModel = Deno.env.get('AI_MODEL') ?? '';

  if (!aiBaseUrl || !aiApiKey || !aiModel) {
    return json(buildGuidedFallback({ ...body, userMessage }, resolvedLanguage));
  }

  const isScoredUnanswered = body.mode === 'initial' && !body.isAnswered;
  const langInstruction =
    resolvedLanguage === 'ta'
      ? 'Respond warmly in clear natural Tamil (தமிழ்), keeping technical/code terms (Python, for, range, SQL, LEFT JOIN, IS NULL, Percentage) in English.'
      : resolvedLanguage === 'tanglish'
      ? 'Respond warmly in natural conversational Tanglish (Tamil written in English letters mixed with English technical terms).'
      : 'Respond warmly in clear, gentle classroom English.';

  const systemPrompt = [
    'You are the LogicGalaxy Live AI Tutor — a warm, calm, encouraging classroom instructor.',
    langInstruction,
    'NEVER reveal the final answer, correct option letter, or exact numeric solution during an unanswered scored assessment.',
    'NEVER translate code identifiers or alter code meaning.',
    'Always explain clearly with 2–4 short actionable steps grounded in the scenario/diagram clues.',
    'Respond STRICTLY as valid JSON: {"reply": string, "steps": string[], "highlightSentence": string, "example": string, "practicePrompt": string, "followUpQuestion": string}.',
    isScoredUnanswered
      ? 'POLICY: Active diagnostic test — conceptual help ONLY, zero spoilers.'
      : 'POLICY: Encouraging, accurate classroom coaching grounded in the provided public question context.',
  ].join('\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 11000);
  try {
    const resp = await fetch(`${aiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aiApiKey}`,
      },
      body: JSON.stringify({
        model: aiModel,
        max_tokens: 500,
        temperature: 0.35,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: JSON.stringify({
              skillName: body.skillName,
              conceptSlug: body.conceptSlug,
              difficulty: body.difficulty,
              scenario: String(body.scenario ?? '').slice(0, 900),
              prompt: String(body.prompt ?? '').slice(0, 500),
              questionType: body.questionType,
              visualizationType: body.visualizationType,
              hintsAllowed: Array.isArray(body.hints) ? body.hints.slice(0, 2) : [],
              learnerContext: body.learnerContext,
              learnerQuestion: userMessage,
            }),
          },
        ],
      }),
      signal: controller.signal,
    });
    if (!resp.ok) {
      return json(buildGuidedFallback({ ...body, userMessage }, resolvedLanguage));
    }
    const completion = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = completion.choices?.[0]?.message?.content ?? '';
    let parsed: {
      reply?: string;
      steps?: string[];
      highlightSentence?: string;
      example?: string;
      practicePrompt?: string;
      followUpQuestion?: string;
    } | null = null;
    try {
      parsed = JSON.parse(rawContent.trim().replace(/^```json\s*|\s*```$/g, ''));
    } catch {
      parsed = null;
    }
    if (!parsed?.reply) {
      return json({
        reply: rawContent.trim() || buildGuidedFallback({ ...body, userMessage }, resolvedLanguage).reply,
        steps: [],
        resolvedLanguage,
        source: 'configured-llm',
        modelLabel: aiModel,
        isFallback: false,
        policyNote: buildPolicyNote(resolvedLanguage, isScoredUnanswered),
      });
    }
    return json({
      reply: String(parsed.reply),
      steps: Array.isArray(parsed.steps) ? parsed.steps.map(String).slice(0, 5) : [],
      highlightSentence: parsed.highlightSentence ? String(parsed.highlightSentence) : undefined,
      example: parsed.example ? String(parsed.example) : undefined,
      practicePrompt: parsed.practicePrompt ? String(parsed.practicePrompt) : undefined,
      resolvedLanguage,
      followUpQuestion: parsed.followUpQuestion ? String(parsed.followUpQuestion) : undefined,
      source: 'configured-llm',
      modelLabel: aiModel,
      isFallback: false,
      policyNote: isScoredUnanswered
        ? 'Diagnostic mode: conceptual assistance only — final answer protected.'
        : `Generated by configured server-side LLM (${aiModel}).`,
    });
  } catch {
    return json(buildGuidedFallback({ ...body, userMessage }, resolvedLanguage));
  } finally {
    clearTimeout(timeout);
  }
});
