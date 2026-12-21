import { executePython } from './pythonEngine.js';
import {
  buildUnsupportedTopicReply,
  findBestGuidedLesson,
} from './guidedLessons.js';

export type TutorLanguageMode = 'en' | 'ta' | 'tanglish' | 'auto';
export type TutorResolvedLanguage = 'en' | 'ta' | 'tanglish';

export interface BilingualTutorInput {
  skillSlug: string;
  skillName: string;
  questionId?: string;
  conceptSlug?: string;
  difficulty?: string;
  scenario?: string;
  prompt?: string;
  questionType?: string;
  visualizationType?: string;
  visualizationData?: Record<string, unknown>;
  hints?: string[];
  mode?: 'initial' | 'adaptive' | 'practice' | 'mistakes' | 'general';
  isAnswered?: boolean;
  submittedAnswer?: string;
  availableExplanation?: string;
  languageMode?: TutorLanguageMode;
  preferredLanguage?: TutorResolvedLanguage;
  learnerContext?: {
    weakConcepts?: string[];
    lastMistakeSummary?: string;
    trackedSkills?: string[];
  };
  userMessage: string;
}

export interface BilingualTutorVisualSpec {
  type:
    | 'ordering'
    | 'sequence'
    | 'direction-grid'
    | 'relationship'
    | 'budget'
    | 'ratio'
    | 'bar-chart'
    | 'conversation'
    | 'team-board'
    | 'timeline'
    | 'database-table'
    | 'robot-grid';
  data: Record<string, unknown>;
  accessibleDescription: string;
  codeTrace?: {
    code: string;
    steps: Array<{
      line: number;
      variables: Record<string, unknown>;
      output: string[];
    }>;
    finalOutput: string[];
  };
}

export interface BilingualTutorOutput {
  reply: string;
  steps: string[];
  highlightSentence?: string;
  example?: string;
  practicePrompt?: string;
  conceptSummary?: string;
  commonMistakes?: string[];
  lessonId?: string;
  followUpSuggestions?: string[];
  visualSpec?: BilingualTutorVisualSpec;
  resolvedLanguage: TutorResolvedLanguage;
  followUpQuestion?: string;
  source: 'guided-lesson' | 'guided-tutor-fallback';
  modelLabel: string;
  isFallback: true;
  policyNote: string;
}

const TANGLISH_MARKERS = [
  'epdi', 'eppadi', 'enna', 'kekkudhu', 'kekudhu', 'kekuthu', 'puriyala', 'puriyale',
  'purinjikala', 'sollunga', 'sollu', 'pannunga', 'panna', 'kudu', 'kodunga', 'kudunga',
  'indha', 'intha', 'idhu', 'ithu', 'adhu', 'athu', 'yaen', 'yen', 'vanakkam', 'nandri',
  'konjam', 'theriyala', 'paarunga', 'parunga', 'irukku', 'iruku', 'illa', 'ille',
  'aguthu', 'aaguthu', 'artham', 'vilakkam', 'kelvi', 'mudiyala', 'venum', 'namma',
  'unga', 'enaku', 'enakku', 'la ', 'ku ', 'nu ', 'oda ', 'thaan', 'than ',
];

const TAMIL_SCRIPT_RE = /[\u0B80-\u0BFF]/;

/**
 * Detects whether a learner message is in English, Tamil (Unicode), or Tanglish (Romanized Tamil + English).
 * Explicit requests inside the message override automatic script guessing.
 */
export function detectTutorLanguage(text: string): TutorResolvedLanguage {
  const raw = String(text ?? '').trim();
  const lower = ` ${raw.toLowerCase()} `;

  if (/\b(tanglish|tamil\s*\+\s*english|tamil and english|mixed tamil)\b/.test(lower)) {
    return 'tanglish';
  }
  if (/\b(in tamil|tamil la|tamil-la|explain in tamil)\b/.test(lower) || /தமிழில்/.test(raw)) {
    return 'ta';
  }
  if (/\b(in english|english la|explain in english)\b/.test(lower)) {
    return 'en';
  }
  if (TAMIL_SCRIPT_RE.test(raw)) {
    return 'ta';
  }

  let hits = 0;
  for (const m of TANGLISH_MARKERS) {
    if (lower.includes(m)) hits++;
  }
  if (hits >= 1) {
    // Require strong marker match for very short words like 'la ', 'ku ', 'nu '
    const strongHit = TANGLISH_MARKERS.some(
      (m) => m.trim().length >= 4 && new RegExp(`\\b${m.trim()}\\b`, 'i').test(lower)
    );
    if (strongHit || hits >= 2) return 'tanglish';
  }
  return 'en';
}

export function resolveTutorLanguage(
  mode: TutorLanguageMode | undefined,
  userMessage: string,
  preferred?: TutorResolvedLanguage
): TutorResolvedLanguage {
  if (mode === 'ta' || mode === 'tanglish' || mode === 'en') return mode;
  if (mode === 'auto' || !mode) {
    return detectTutorLanguage(userMessage);
  }
  return preferred ?? 'en';
}

function buildRealPythonLoopVisual(): BilingualTutorVisualSpec {
  const code = `total = 0\nfor i in range(3):\n    total = total + i\n    print("i =", i, "total =", total)`;
  const run = executePython(code, { maxSteps: 80 });
  const steps = run.steps
    .filter((t) => t.event === 'assign' || t.event === 'loop_iter' || t.event === 'output')
    .slice(0, 8)
    .map((t) => ({
      line: t.line,
      variables: { ...t.variables },
      output: [...t.output],
    }));

  return {
    type: 'robot-grid',
    data: {
      codeSnippet: code,
      label: 'Real Python Loop Trace (executePython)',
    },
    accessibleDescription:
      'Real Python execution trace showing i taking values 0, 1, and 2 while total accumulates 0, 1, and 3.',
    codeTrace: {
      code,
      steps,
      finalOutput: run.output,
    },
  };
}

function buildSqlJoinVisual(): BilingualTutorVisualSpec {
  return {
    type: 'database-table',
    data: {
      tables: [
        {
          name: 'students',
          columns: ['id', 'name'],
          rows: [
            [1, 'Anu'],
            [2, 'Ravi'],
            [3, 'Meera'],
          ],
        },
        {
          name: 'projects',
          columns: ['student_id', 'title'],
          rows: [
            [1, 'Solar Bot'],
            [2, 'Data Hub'],
          ],
        },
      ],
      querySnippet:
        'SELECT s.name, p.title\nFROM students s\nLEFT JOIN projects p ON s.id = p.student_id;',
      stages: ['FROM students', 'LEFT JOIN projects', 'Match s.id = p.student_id', 'Keep unmatched (Meera → NULL)'],
      note: 'LEFT JOIN keeps every row from the left table (students) and fills unmatched columns with NULL.',
    },
    accessibleDescription:
      'Two example tables (students and projects) showing how LEFT JOIN keeps Meera with NULL title when no project matches.',
  };
}

function buildPercentageVisual(): BilingualTutorVisualSpec {
  return {
    type: 'budget',
    data: {
      totalLabel: 'Example Budget = 1,000 units',
      totalValue: 1000,
      unit: 'units',
      segments: [
        { label: 'Travel (30%)', amountLabel: '300 units', value: 300, percent: 30, color: '#22d3ee' },
        { label: 'Materials (25%)', amountLabel: '250 units', value: 250, percent: 25, color: '#a855f7' },
        { label: 'Remaining (45%)', amountLabel: '450 units', value: 450, percent: 45, color: '#34d399' },
      ],
      note: '30% of 1,000 = (30 ÷ 100) × 1,000 = 300.',
    },
    accessibleDescription:
      'Example budget bar split into 30% travel (300), 25% materials (250), and 45% remaining (450) out of 1,000 units.',
  };
}

function buildLogicOrderingVisual(): BilingualTutorVisualSpec {
  return {
    type: 'ordering',
    data: {
      label: 'Example Constraint Chain (Separate from Active Test)',
      items: ['Project A', 'Project B', 'Project C'],
      constraints: [
        'A goes BEFORE B (A → B)',
        'B goes BEFORE C (B → C)',
        'Therefore A must also come before C',
      ],
    },
    accessibleDescription:
      'Three example cards showing A before B and B before C, forming a transitive chain.',
  };
}

function buildCommunicationVisual(): BilingualTutorVisualSpec {
  return {
    type: 'conversation',
    data: {
      setting: 'meeting',
      contextLabel: 'Example Active Listening Exchange',
      participants: [
        { name: 'Teammate', role: 'Speaker' },
        { name: 'You', role: 'Listener' },
      ],
      messages: [
        { speaker: 'Teammate', role: 'teammate', text: 'I am stuck because the dataset has missing dates.' },
        { speaker: 'You', role: 'presenter', text: 'So the missing dates are blocking your report — did I capture that right?' },
      ],
    },
    accessibleDescription:
      'Example dialogue showing a speaker sharing a blocker and a listener paraphrasing to confirm understanding.',
  };
}

function buildTeamBoardVisual(): BilingualTutorVisualSpec {
  return {
    type: 'team-board',
    data: {
      title: 'Example Task Priority Board',
      deadlineLabel: 'This Week',
      members: [
        { name: 'Task A', role: 'High Impact', workloadPct: 85, task: 'Unblocks 2 teammates today', status: 'blocked' },
        { name: 'Task B', role: 'Medium Impact', workloadPct: 50, task: 'Due next week', status: 'on-track' },
        { name: 'Task C', role: 'Low Impact', workloadPct: 20, task: 'Optional cleanup', status: 'available' },
      ],
    },
    accessibleDescription:
      'Example team board comparing high-impact blocking work against medium and low-impact tasks.',
  };
}

function buildTimeManagementVisual(): BilingualTutorVisualSpec {
  return {
    type: 'timeline',
    data: {
      title: 'Example Daily Time-Blocking Plan',
      horizonLabel: 'Today · 4 hrs',
      items: [
        { label: 'Deep Focus Task', window: 'Hr 1–2', priority: 'high', startPct: 0, spanPct: 45 },
        { label: 'Team Unblock', window: 'Hr 2.5', priority: 'medium', startPct: 50, spanPct: 20 },
        { label: 'Admin & Review', window: 'Hr 3.5–4', priority: 'low', startPct: 75, spanPct: 25 },
      ],
    },
    accessibleDescription:
      'Four-hour example timeline allocating deep focus first, team unblock next, and admin last.',
  };
}

function firstSentence(text: string | undefined): string {
  if (!text) return '';
  return text.split(/[.!?\n]/).map((s) => s.trim()).filter(Boolean)[0] ?? '';
}

function policyLabel(lang: TutorResolvedLanguage, isScoredUnanswered: boolean): string {
  if (isScoredUnanswered) {
    if (lang === 'ta') return 'மதிப்பீட்டு முறை: கருத்து உதவி மட்டுமே — சரியான விடை வெளிப்படுத்தப்படாது.';
    if (lang === 'tanglish') return 'Scored assessment mode: concept help mattum — final answer reveal panna maatrom.';
    return 'Scored assessment mode: conceptual help only — final answers are never revealed.';
  }
  if (lang === 'ta') return 'வழிகாட்டும் ஆசிரியர் (Rule-Based · வெளிப்புற LLM இணைக்கப்படவில்லை).';
  if (lang === 'tanglish') return 'Guided Tutor (Rule-Based fallback · external LLM configure pannala).';
  return 'Guided classroom explanation (Rule-Based fallback — no external LLM configured).';
}

function extractOrderingConstraintSnippet(vData: Record<string, unknown> | undefined): string | null {
  if (!vData) return null;
  const constraints = vData.constraints;
  if (Array.isArray(constraints) && constraints.length > 0) {
    return String(constraints[0]);
  }
  return null;
}

/**
 * Deterministic bilingual classroom tutor (English, Tamil, Tanglish).
 * Preserves code identifiers untranslated, uses real executePython() traces,
 * never reveals hidden answer keys, and honestly labels itself as Rule-Based fallback.
 */
export function buildBilingualGuidedTutorResponse(
  p: BilingualTutorInput
): BilingualTutorOutput {
  const userMessage = String(p.userMessage ?? '').trim();
  const q = userMessage.toLowerCase();
  const lang = resolveTutorLanguage(p.languageMode, userMessage, p.preferredLanguage);
  const concept = String(p.conceptSlug ?? p.skillSlug ?? 'general').replace(/-/g, ' ');
  const skillName = String(p.skillName ?? p.skillSlug ?? 'this skill');
  const isScoredUnanswered = p.mode === 'initial' && !p.isAnswered;
  const scenarioLine = firstSentence(p.scenario);
  const policyNote = policyLabel(lang, isScoredUnanswered);
  const hasQuestionContext = Boolean(p.prompt || p.scenario);

  // 0. Completed practice question review walkthrough (never mutates the submitted answer)
  if (hasQuestionContext && p.isAnswered && p.submittedAnswer && p.availableExplanation && !isScoredUnanswered) {
    const sub = p.submittedAnswer.trim();
    const exp = p.availableExplanation.trim();
    const matchedLesson = findBestGuidedLesson(p.skillSlug, p.conceptSlug ?? p.skillSlug);
    const localized = matchedLesson?.content[lang];
    return {
      resolvedLanguage: lang,
      lessonId: matchedLesson?.id,
      conceptSummary: localized?.conceptSummary,
      commonMistakes: localized?.commonMistakes,
      highlightSentence: p.prompt || scenarioLine,
      reply:
        lang === 'ta'
          ? `இந்தப் பயிற்சிக் கேள்வி ஏற்கனவே சமர்ப்பிக்கப்பட்டுப் பூட்டப்பட்டுள்ளது (உங்கள் விடை: "${sub}"). முழு விளக்கம்: ${exp}`
          : lang === 'tanglish'
          ? `Indha practice question already submitted & locked (unga answer: "${sub}"). Full explanation idho: ${exp}`
          : `This practice question is already submitted and locked (your answer: "${sub}"). Here is the full classroom walkthrough: ${exp}`,
      steps:
        localized?.steps ??
        [
          `Your submitted answer was: "${sub}".`,
          `Core reasoning: ${exp}`,
          'Compare how each clue leads to that conclusion.',
        ],
      example: localized?.workedExample,
      practicePrompt: localized?.understandingCheck,
      followUpSuggestions: localized?.followUpSuggestions,
      followUpQuestion:
        lang === 'ta'
          ? 'இந்தக் கருத்தில் மற்றொரு உதாரணம் பார்க்கலாமா?'
          : lang === 'tanglish'
          ? 'Indha concept-la innoru example paarkalama?'
          : 'Would you like another example on this same concept?',
      source: 'guided-lesson',
      modelLabel: 'Guided Lesson (Built-In · Free Offline Engine)',
      isFallback: true,
      policyNote,
    };
  }

  // 0b. General question → match built-in Guided Lesson (with skill-specific visual) or honest unsupported notice
  if (
    !hasQuestionContext &&
    !q.includes('weak concept') &&
    !q.includes('weak area') &&
    !q.includes('பலவீன') &&
    !q.includes('last mistake') &&
    !q.includes('தவறு')
  ) {
    const matched = findBestGuidedLesson(p.skillSlug, userMessage);
    const isLikelyUnsupported =
      !matched &&
      userMessage.length > 8 &&
      !/^(hi|hello|vanakkam|hey|help|thanks|thank you|nandri)\b/i.test(userMessage);
    if (isLikelyUnsupported) {
      const unsup = buildUnsupportedTopicReply(userMessage, lang);
      return {
        resolvedLanguage: lang,
        reply: unsup.reply,
        steps: unsup.steps,
        followUpSuggestions: unsup.followUpSuggestions,
        source: 'guided-lesson',
        modelLabel: 'Guided Lesson (Built-In · Free Offline Engine)',
        isFallback: true,
        policyNote,
      };
    }
    if (matched) {
      const loc = matched.content[lang];
      return {
        resolvedLanguage: lang,
        lessonId: matched.id,
        reply: loc.conceptSummary,
        conceptSummary: loc.conceptSummary,
        example: loc.workedExample,
        commonMistakes: loc.commonMistakes,
        steps: loc.steps,
        practicePrompt: loc.understandingCheck,
        followUpSuggestions: loc.followUpSuggestions,
        followUpQuestion: loc.understandingCheck,
        visualSpec: matched.buildVisual(),
        source: 'guided-lesson',
        modelLabel: 'Guided Lesson (Built-In · Free Offline Engine)',
        isFallback: true,
        policyNote,
      };
    }
  }

  // 1. Weak concepts / last mistake shortcut (grounded strictly in real saved evidence)
  if (q.includes('weak concept') || q.includes('weak area') || q.includes('பலவீன') || q.includes('last mistake') || q.includes('தவறு')) {
    if (q.includes('mistake') || q.includes('தவறு')) {
      const lastM = p.learnerContext?.lastMistakeSummary?.trim();
      if (lastM) {
        return {
          resolvedLanguage: lang,
          reply:
            lang === 'ta'
              ? `உங்கள் சமீபத்திய பதிவு செய்யப்பட்ட தவறு இதோ: ${lastM}. இதைச் சரிசெய்ய முதலில் கேள்வியின் நிபந்தனைகளை ஒவ்வொன்றாகச் சரிபார்ப்போம்.`
              : lang === 'tanglish'
              ? `Unga recent saved mistake idhu dhaan: ${lastM}. Idhai fix panna ovvoru condition-aiyum step by step check pannalam.`
              : `Here is your most recent recorded mistake: ${lastM}. Let us review the exact rule behind it step by step.`,
          steps:
            lang === 'ta'
              ? ['எந்த நிபந்தனை அல்லது கணக்கீடு தவறானது எனப் பாருங்கள்.', 'சரியான விதியை உங்கள் சொந்த வார்த்தையில் சொல்லுங்கள்.', 'அதே கருத்தில் ஒரு சிறிய பயிற்சி செய்யுங்கள்.']
              : lang === 'tanglish'
              ? ['Endha rule or step miss aachu nu check pannunga.', 'Correct concept-ai simple words-la summarize pannunga.', 'Adhe concept-la oru short practice try pannunga.']
              : ['Spot which constraint or step was missed.', 'Restate the core rule in one plain sentence.', 'Try one quick practice question on that same concept.'],
          followUpQuestion:
            lang === 'ta'
              ? 'இந்தக் கருத்திற்கு ஒரு எளிய உதாரணம் வேண்டுமா?'
              : lang === 'tanglish'
              ? 'Indha concept-ku oru simple example venuma?'
              : 'Would you like a simple analogy for this concept?',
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
            ? 'தற்போது உங்கள் கணக்கில் சேமிக்கப்பட்ட தவறான விடைப் பதிவு இல்லை. ஒரு பயிற்சியை முடித்தால் உங்கள் உண்மையான தவறுகளை நான் விளக்குவேன்!'
            : lang === 'tanglish'
            ? 'Ippo unga account-la saved wrong answer record illa. Oru practice finish panna udane, real mistake-ai naan explain pannuven!'
            : 'No incorrect answers are recorded yet in your saved history. Complete a few practice questions and I will analyze your real mistakes — I never invent feedback.',
        steps:
          lang === 'ta'
            ? ['முதலில் 5 கேள்வி நிலைச் சோதனையைத் தொடங்குங்கள்.', 'தவறான விடை வந்தால் இங்கே மீண்டும் கேளுங்கள்.']
            : lang === 'tanglish'
            ? ['First oru 5-question level test start pannunga.', 'Wrong answer vandha thirumba inga kelunga.']
            : ['Start a 5-question level check or practice session.', 'Come back here after submitting an answer for real mistake coaching.'],
        source: 'guided-tutor-fallback',
        modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
        isFallback: true,
        policyNote,
      };
    }

    const weaks = p.learnerContext?.weakConcepts?.filter(Boolean) ?? [];
    if (weaks.length > 0) {
      const list = weaks.slice(0, 4).join(', ');
      return {
        resolvedLanguage: lang,
        reply:
          lang === 'ta'
            ? `உங்கள் சேமிக்கப்பட்ட மதிப்பீடுகளின் அடிப்படையில், இப்போது பயிற்சி செய்ய வேண்டிய முக்கிய கருத்துகள்: ${list}.`
            : lang === 'tanglish'
            ? `Unga saved progress base panni, konjam extra practice thevaiyana concepts: ${list}.`
            : `Based on your actual saved assessment evidence, your priority concepts to strengthen are: ${list}.`,
        steps:
          lang === 'ta'
            ? [`முதலில் "${weaks[0]}" என்ற கருத்தைத் தேர்ந்தெடுக்கவும்.`, 'அடிப்படை விதியைப் புரிந்துகொண்டு எளிய உதாரணம் பாருங்கள்.', 'குறைந்தது 3 பயிற்சி கேள்விகளைச் செய்யுங்கள்.']
            : lang === 'tanglish'
            ? [`First "${weaks[0]}" concept-ai pick pannunga.`, 'Simple rule + oru example paarunga.', 'At least 3 practice questions try pannunga.']
            : [`Focus on "${weaks[0]}" first.`, 'Review one simple worked analogy before jumping to harder problems.', 'Practice 3 targeted questions without rushing.'],
        followUpQuestion:
          lang === 'ta'
            ? `"${weaks[0]}" பற்றித் தமிழ் அல்லது Tanglish-இல் கற்றுக்கொள்ளலாமா?`
            : lang === 'tanglish'
            ? `"${weaks[0]}" pathi simple-aa example-oda paarkalama?`
            : `Would you like me to explain "${weaks[0]}" with a simple example?`,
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
          ? 'இன்னும் போதுமான மதிப்பீட்டுத் தரவு இல்லை, எனவே பலவீனமான கருத்துகளை நான் கணிக்க மாட்டேன். ஒரு திறன் சோதனையைத் தொடங்கி உங்கள் உண்மையான முன்னேற்றத்தைப் பதிவு செய்யுங்கள்.'
          : lang === 'tanglish'
          ? 'Innum enough assessment evidence illa, adhanala weak areas-ai naan invent panna maaten. Oru skill assessment start panni real progress build pannunga.'
          : 'There is not enough saved assessment evidence yet to identify weak concepts. Start any 5-question level test so we can pinpoint real areas to improve.',
      steps:
        lang === 'ta'
          ? ['Dashboard-இல் ஏதேனும் ஒரு திறனைத் தேர்ந்தெடுக்கவும்.', '5 கேள்வி நிலைச் சோதனையை முடிக்கவும்.']
          : lang === 'tanglish'
          ? ['Dashboard-la unga preferred skill select pannunga.', '5-question diagnostic complete pannunga.']
          : ['Pick any ready skill on your Dashboard.', 'Complete its 5-question level test to collect real evidence.'],
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  // 2. "What does before mean?" or ordering constraint explanations
  if (
    hasQuestionContext &&
    (q.includes('before') || q.includes('after') || q.includes('முன்') || q.includes('பின்'))
  ) {
    const firstConstraint = extractOrderingConstraintSnippet(p.visualizationData);
    const clueText = firstConstraint || scenarioLine || p.prompt || '';
    return {
      resolvedLanguage: lang,
      highlightSentence: clueText,
      reply:
        lang === 'ta'
          ? `இங்கே "before" (முன்னால்) என்றால் ஒரு நபர் அல்லது செயல் மற்றொன்றை விட முந்தைய நிலையில் இருக்க வேண்டும் என்பது பொருள். ${
              firstConstraint ? `இந்த கேள்வியின் குறிப்பு: "${firstConstraint}".` : ''
            } ஒவ்வொரு விதியையும் அம்புக்குறி (→) போல எழுதி சரிபார்க்கலாம்.`
          : lang === 'tanglish'
          ? `Inga "before" na oru person/step innorutharukku munnadi varanum nu artham. ${
              firstConstraint ? `Indha question clue: "${firstConstraint}".` : ''
            } Ovvoru rule-aiyum arrow (A → B) maadhiri ezhudhi check pannalam.`
          : `"Before" means the first person or step must come earlier than the second one in the final order. ${
              firstConstraint ? `Look at this clue from your question: "${firstConstraint}".` : ''
            } Try sketching each pair as a one-way arrow (earlier → later).`,
      steps:
        lang === 'ta'
          ? ['"X before Y" என்றால் X → Y என எழுதுங்கள் (X முதலில், Y பிறகு).', '"X after Y" என்றால் Y → X என மாற்றி எழுதுங்கள்.', 'எந்தப் பெயரும் பின்னால் யாருடைய இடத்திற்கும் முரணாக இல்லை என்பதைச் சரிபார்க்கவும்.']
          : lang === 'tanglish'
          ? ['"X before Y" na X → Y nu ezhudhunga (X earlier, Y later).', '"X after Y" na Y → X nu ezhudhunga.', 'Ellaa arrows-um satisfy aagudha nu one by one check pannunga.']
          : ['Write "X before Y" as an arrow X → Y (X earlier, Y later).', 'Rewrite "X after Y" as Y → X so every arrow points the same way.', 'Verify your candidate order satisfies every arrow without conflict.'],
      visualSpec: p.visualizationType ? undefined : buildLogicOrderingVisual(),
      followUpQuestion:
        lang === 'ta'
          ? 'முதல் அம்புக்குறியின் படி யார் யாருக்கு முன்னால் வர வேண்டும்?'
          : lang === 'tanglish'
          ? 'First arrow padi yaaru yaarukku munnadi varanum?'
          : 'Based on the first arrow alone, who must come earlier?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  // 3. Diagram / arrow / chart explanation
  if (q.includes('arrow') || q.includes('diagram') || q.includes('visual') || q.includes('chart') || q.includes('வரைபடம்') || q.includes('அம்பு')) {
    return {
      resolvedLanguage: lang,
      highlightSentence: scenarioLine || p.prompt,
      reply:
        lang === 'ta'
          ? `வலது பக்கம் உள்ள வரைபடத்தின் ஒவ்வொரு அம்புக்குறி, அட்டை, அல்லது பட்டையும் கேள்வியில் கொடுத்த தகவலையே காட்டுகிறது — சரியான விடையைக் காட்டாது. ஒன்றன் பின் ஒன்றாகப் படித்துப் பொருந்தாத விடைகளை நீக்கலாம்.`
          : lang === 'tanglish'
          ? `Visual board-la irukkura ovvoru arrow, card, or chart bar question-la kudutha clue-ai mattum dhaan kaattum — answer-ai reveal pannaadhu. Ovvoru clue-aa trace panni wrong options eliminate pannalam.`
          : `Every arrow, card, bar, or table row on the visual board represents a stated clue from the ${skillName} scenario — never the final answer. Trace each relationship one at a time to see what it rules out.`,
      steps:
        lang === 'ta'
          ? ['வரைபடத்தில் உள்ள ஒவ்வொரு பெயரையும் எண்ணையும் கவனமாகப் பாருங்கள்.', 'அம்புக்குறியின் திசையை மாற்றாமல் படியுங்கள்.', 'ஒரு நிபந்தனையை மீறும் விடைகளையும் உடனே நீக்கவும்.']
          : lang === 'tanglish'
          ? ['Board-la irukkura labels & values-ai first paarunga.', 'Arrows endha direction-la pogudhu nu careful-aa check pannunga.', 'Oru rule break panra options-ai eliminate pannunga.']
          : ['Inspect each labeled card, bar, table column, or code line on the board.', 'Read each arrow or constraint strictly in the direction stated.', 'Eliminate any option that breaks at least one shown relationship.'],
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

  // 4. General topic teaching (Python loops, SQL joins, Percentages, Logic, Communication, Teamwork, Leadership, Time Management)
  if (
    q.includes('python') ||
    q.includes('loop') ||
    q.includes('variable') ||
    q.includes('range(') ||
    p.skillSlug === 'python' && !hasQuestionContext
  ) {
    const visualSpec = buildRealPythonLoopVisual();
    return {
      resolvedLanguage: lang,
      visualSpec,
      reply:
        lang === 'ta'
          ? 'Python-இல் `for` loop ஒரு வேலையைப் பலமுறை சுத்தமாகச் செய்ய உதவுகிறது. `range(3)` என்பது 0-இலிருந்து தொடங்கி 3-க்கு முன்பாக நிற்கும் (`0, 1, 2`). கீழே உள்ள பலகையில் உண்மையான Python execution trace-ஐப் பார்க்கலாம்!'
          : lang === 'tanglish'
          ? 'Python-la `for` loop oru work-ai repeat panna help pannudhu. `range(3)` 0-la start panni 3-ku munnadi stop aagum (`0, 1, 2`). Keela board-la real Python execution trace-ai paarunga!'
          : 'In Python, a `for` loop repeats a block of code cleanly for each value in a sequence. Remember: `range(3)` starts at `0` and stops before `3` (`0, 1, 2`). Below is a real trace executed by the LogicGalaxy Python engine.',
      steps:
        lang === 'ta'
          ? ['`total = 0` என ஆரம்ப மதிப்பை (variable) அமைக்கிறோம்.', '`i = 0` ஆகும் போது `total = 0 + 0 = 0`.', '`i = 1` ஆகும் போது `total = 0 + 1 = 1`.', '`i = 2` ஆகும் போது `total = 1 + 2 = 3`.']
          : lang === 'tanglish'
          ? ['First `total = 0` nu variable set panrom.', 'Loop step 1: `i = 0` → `total = 0 + 0 = 0`.', 'Loop step 2: `i = 1` → `total = 0 + 1 = 1`.', 'Loop step 3: `i = 2` → `total = 1 + 2 = 3`.']
          : ['Start with the variable `total = 0`.', 'Iteration 1: `i = 0`, so `total` stays `0`.', 'Iteration 2: `i = 1`, so `total` becomes `1`.', 'Iteration 3: `i = 2`, so `total` becomes `3` (loop stops before 3).'],
      example: '`for i in range(3): print(i)` → outputs `0`, `1`, `2`.',
      practicePrompt:
        lang === 'ta'
          ? 'பயிற்சி: `for i in range(4): print(i)` எதை அச்சிடும்?'
          : lang === 'tanglish'
          ? 'Practice: `for i in range(4): print(i)` enna output kudukum?'
          : 'Quick practice: What values does `for i in range(4): print(i)` print?',
      followUpQuestion:
        lang === 'ta'
          ? '`range(5)` எத்தனை எண்களை உருவாக்கும் என்று சொல்ல முடியுமா?'
          : lang === 'tanglish'
          ? '`range(5)` evlo numbers generate pannum nu guess panringala?'
          : 'Can you guess what the last number in `range(5)` is?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (q.includes('sql') || q.includes('join') || q.includes('null') || (p.skillSlug === 'sql' && !hasQuestionContext)) {
    return {
      resolvedLanguage: lang,
      visualSpec: buildSqlJoinVisual(),
      reply:
        lang === 'ta'
          ? 'SQL-இல் `JOIN` என்பது இரண்டு database அட்டவணைகளைப் பொதுவான column மூலம் இணைக்கிறது. `LEFT JOIN` இடது அட்டவணையின் எல்லா வரிசைகளையும் வைத்திருக்கும்; பொருத்தம் இல்லாவிட்டால் `NULL` காட்டும்.'
          : lang === 'tanglish'
          ? 'SQL-la `JOIN` rendu database tables-ai common column moolama connect pannudhu. `LEFT JOIN` left table-la irukkura ellaa rows-aiyum vachukkum; match illana `NULL` kaattum.'
          : 'In SQL, a `JOIN` combines rows from two tables using a shared key column. A `LEFT JOIN` keeps every row from the left table and fills unmatched right-side columns with `NULL`.',
      steps:
        lang === 'ta'
          ? ['`FROM students s` இடது அட்டவணையாக அமைக்கிறோம்.', '`LEFT JOIN projects p ON s.id = p.student_id` மூலம் பொருத்துகிறோம்.', 'பொருந்தாத மாணவர் (`Meera`) `NULL` உடன் தோன்றுவார்.']
          : lang === 'tanglish'
          ? ['`FROM students s` left table-aa edukurom.', '`ON s.id = p.student_id` condition-la match panrom.', 'Project illadha row (`Meera`) `NULL` oda display aagum.']
          : ['Start with the left table (`FROM students s`).', 'Match rows where `s.id = p.student_id`.', 'Keep unmatched left rows (`Meera`) with `NULL` for missing `projects` columns.'],
      example: 'Use `WHERE ticket_code IS NULL` (never `= NULL`) to find missing values.',
      practicePrompt:
        lang === 'ta'
          ? 'பயிற்சி: `ticket_code` காலியாக உள்ள பயணிகளைக் கண்டறிய எந்த SQL நிபந்தனையைப் பயன்படுத்துவீர்கள்?'
          : lang === 'tanglish'
          ? 'Practice: Missing `ticket_code` rows-ai kandupudikka `= NULL` use pannalama illa `IS NULL`-aa?'
          : 'Quick practice: Which condition finds missing values — `= NULL` or `IS NULL`?',
      followUpQuestion:
        lang === 'ta'
          ? '`INNER JOIN`-க்கும் `LEFT JOIN`-க்கும் உள்ள வித்தியாசத்தைப் பார்க்கலாமா?'
          : lang === 'tanglish'
          ? '`INNER JOIN` vs `LEFT JOIN` difference paarkalama?'
          : 'Would you like to compare `INNER JOIN` vs `LEFT JOIN`?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (q.includes('percent') || q.includes('ratio') || q.includes('budget') || q.includes('சதவீத')) {
    return {
      resolvedLanguage: lang,
      visualSpec: buildPercentageVisual(),
      reply:
        lang === 'ta'
          ? 'சதவீதம் (Percentage) என்பது "100-க்கு எவ்வளவு" என்று அர்த்தம். 30% என்றால் `30 ÷ 100`. மொத்தத் தொகை 1,000 எனில், 30% = `300` ஆகும்; மீதம் `700`.'
          : lang === 'tanglish'
          ? 'Percentage na "out of 100" nu artham. 30% na `30 ÷ 100`. Total 1,000-la 30% = `300`; subtract panna remaining `700`.'
          : 'Percentage simply means "per 100." To find 30% of 1,000, multiply `1,000 × (30 ÷ 100) = 300`, then subtract from the total if the question asks for what remains.',
      steps:
        lang === 'ta'
          ? ['மொத்த மதிப்பை (Total) முதலில் குறிக்கவும்.', 'சதவீதத்தை `percent ÷ 100` ஆக மாற்றவும்.', 'மொத்தத்துடன் பெருக்கிப் பங்கைக் கணக்கிடுங்கள்.', 'மீதம் கேட்டால் மொத்தத்திலிருந்து கழிக்கவும்.']
          : lang === 'tanglish'
          ? ['First total value-ai note pannunga.', 'Percentage-ai `percent ÷ 100`-aa maathunga.', 'Total kooda multiply panni share kandupudinga.', 'Remaining ketta total-la irundhu subtract pannunga.']
          : ['Write down the total amount first.', 'Convert the percentage into a fraction (`percent ÷ 100`).', 'Multiply by the total to find the allocated part.', 'Subtract from the total if the question asks for the remainder.'],
      example: '25% of 800 = `800 × 0.25 = 200`.',
      practicePrompt:
        lang === 'ta'
          ? 'பயிற்சி: 500-இல் 20% எவ்வளவு?'
          : lang === 'tanglish'
          ? 'Practice: 500-la 20% evlo?'
          : 'Quick practice: What is 20% of 500?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (
    !hasQuestionContext &&
    (q.includes('communication') || q.includes('listening') || q.includes('தகவல் தொடர்பு') || q.includes('பேசு'))
  ) {
    return {
      resolvedLanguage: lang,
      visualSpec: buildCommunicationVisual(),
      reply:
        lang === 'ta'
          ? 'நல்ல Communication என்பது தெளிவாகப் பேசுவதும், எதிரில் உள்ளவர் சொல்வதைக் கவனமாகக் கேட்பதும் (Active Listening) ஆகும். முதலில் மற்றவர் கருத்தைச் சுருக்கமாகத் திருப்பிச் சொல்லி உறுதிப்படுத்துங்கள்.'
          : lang === 'tanglish'
          ? 'Good Communication na clear-aa pesuradhum, opposite person solradhai carefully kekkuradhum (Active Listening). Advice kudukkuradhukku munnadi avanga point-ai paraphrase panni confirm pannunga.'
          : 'Strong communication combines clarity with active listening: summarize what the other person said, check that you understood correctly, and offer one concrete next step.',
      steps:
        lang === 'ta'
          ? ['இடைமறிக்காமல் முழுமையாகக் கேளுங்கள்.', 'அவர்கள் கூறிய முக்கியப் பிரச்சினையை உங்கள் வார்த்தையில் திருப்பிச் சொல்லுங்கள்.', 'தெளிவுக்காக ஒரு சிறிய கேள்வி கேளுங்கள்.']
          : lang === 'tanglish'
          ? ['Interrupt pannaama full-aa kelunga.', 'Main concern-ai unga own words-la repeat panni confirm pannunga.', 'Oru clear, specific follow-up question kelunga.']
          : ['Listen fully without interrupting.', 'Paraphrase the core concern to verify shared understanding.', 'Ask one open clarifying question before proposing solutions.'],
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (!hasQuestionContext && (q.includes('logical reasoning') || q.includes('தர்க்க'))) {
    return {
      resolvedLanguage: lang,
      visualSpec: buildLogicOrderingVisual(),
      reply:
        lang === 'ta'
          ? 'Logical Reasoning என்பது கொடுத்த உண்மைகளை மட்டும் வைத்து சரியான முடிவிற்கு வருவது. ஊகம் (assumption) செய்யாமல் ஒவ்வொரு நிபந்தனையையும் ஒன்றன் பின் ஒன்றாகச் சரிபார்க்க வேண்டும்.'
          : lang === 'tanglish'
          ? 'Logical Reasoning na kudutha facts-ai mattum use panni valid conclusion edukkardhu. Guessing illaama ovvoru rule-aiyum chain maadhiri connect pannanum.'
          : 'Logical Reasoning is the skill of drawing only conclusions that strictly follow from stated clues — without making unsupported assumptions.',
      steps:
        lang === 'ta'
          ? ['எல்லா நிபந்தனைகளையும் தனித்தனியாகப் பட்டியலிடுங்கள்.', 'அம்புக்குறிகள் (A → B → C) மூலம் இணைக்கவும்.', 'எந்த ஒரு விதியையும் மீறும் விடையை நீக்கவும்.']
          : lang === 'tanglish'
          ? ['Ellaa clues-aiyum separate lines-la ezhudhunga.', 'Arrows (A → B → C) pottu connect pannunga.', 'Oru rule break panra option-ai remove pannunga.']
          : ['List each explicit premise separately.', 'Link shared entities with arrows (A → B → C).', 'Reject any option that contradicts even one premise.'],
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (!hasQuestionContext && (q.includes('teamwork') || q.includes('leadership') || q.includes('priorit'))) {
    return {
      resolvedLanguage: lang,
      visualSpec: buildTeamBoardVisual(),
      reply:
        lang === 'ta'
          ? 'Teamwork மற்றும் Leadership-இல், எந்தப் பணி அதிகத் தாக்கத்தை (impact) ஏற்படுத்தும், யாரைத் தடுக்கிறது (dependency) என்பதை முதலில் கவனிக்க வேண்டும்.'
          : lang === 'tanglish'
          ? 'Teamwork & Leadership-la, endha task high impact kudukum and yaarai unblock pannudhu nu paathu prioritize pannanum.'
          : 'Effective teamwork and prioritization compare impact, dependencies (who is blocked), and deadlines — rather than simply reacting to the loudest request.',
      steps:
        lang === 'ta'
          ? ['மற்றவர்களைத் தடுக்கும் பணிகளை முதலில் அடையாளம் காணுங்கள்.', 'கெடு தேதி மற்றும் தாக்கத்தை ஒப்பிடுங்கள்.', 'முடிவைத் தெளிவாகக் குழுவுடன் பகிருங்கள்.']
          : lang === 'tanglish'
          ? ['Teammates-ai block panra tasks-ai first identify pannunga.', 'Impact + deadline compare pannunga.', 'Chosen order-ai clear-aa team kooda communicate pannunga.']
          : ['Identify tasks blocking teammates downstream.', 'Weigh real impact against deadline firmness.', 'Communicate the proposed order transparently.'],
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  if (!hasQuestionContext && (q.includes('time management') || q.includes('நேர'))) {
    return {
      resolvedLanguage: lang,
      visualSpec: buildTimeManagementVisual(),
      reply:
        lang === 'ta'
          ? 'நேர மேலாண்மையில் (Time Management), அதிக கவனம் தேவைப்படும் முக்கிய வேலையை முதலில் Time-block செய்து முடிப்பது மிகச் சிறந்த வழி.'
          : lang === 'tanglish'
          ? 'Time Management-la high-impact deep work-ku first dedicated time block pannunga; minor admin tasks-ai later slots-la veikalam.'
          : 'Strong time management protects focused blocks for high-impact tasks first and batches small administrative items into lower-energy slots.',
      steps:
        lang === 'ta'
          ? ['இன்றைய 1–2 முக்கிய இலக்குகளைத் தேர்வு செய்யுங்கள்.', 'கவனச் சிதறல் இல்லாத நேரத் தொகுப்பை ஒதுக்குங்கள்.', 'சிறிய பணிகளைக் கடைசி நேரத்தில் குழுவாக முடியுங்கள்.']
          : lang === 'tanglish'
          ? ['Innikku top 1–2 priorities select pannunga.', 'Distraction-free focus block set pannunga.', 'Small admin tasks-ai batch panni finish pannunga.']
          : ['Pick 1–2 top impact priorities for the day.', 'Reserve uninterrupted focus time for them first.', 'Batch quick low-friction admin tasks afterward.'],
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  // 5. Hints (never reveals final answer)
  if (q.includes('hint') || q.includes('clue') || q.includes('குறிப்பு')) {
    const clue =
      Array.isArray(p.hints) && p.hints[0]
        ? String(p.hints[0]).trim()
        : `Focus on the core rule for ${concept} and check each choice against every stated fact.`;
    return {
      resolvedLanguage: lang,
      highlightSentence: scenarioLine || p.prompt,
      reply:
        lang === 'ta'
          ? `"${concept}" கருத்திற்கான ஒரு சிறிய குறிப்பு இதோ (விடையை நேரடியாகச் சொல்லாமல்): ${clue}`
          : lang === 'tanglish'
          ? `"${concept}"-ku oru gentle hint (answer reveal pannaama): ${clue}`
          : `Here is a gentle conceptual hint for ${concept}: ${clue}`,
      steps:
        lang === 'ta'
          ? [clue, 'இந்தக் குறிப்பைக் கொண்டு ஒவ்வொன்றாக விடைகளை ஒப்பிடுங்கள்.']
          : lang === 'tanglish'
          ? [clue, 'Indha clue use panni options-ai one by one eliminate pannunga.']
          : [clue, 'Apply that clue step by step before picking an answer.'],
      followUpQuestion:
        lang === 'ta'
          ? 'இந்தக் குறிப்பின் மூலம் எந்த விடையை முதலில் நீக்கலாம்?'
          : lang === 'tanglish'
          ? 'Indha hint vechu endha option-ai first eliminate pannalam?'
          : 'What does that clue let you eliminate first?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  // 6. Example / analogy request
  if (q.includes('example') || q.includes('analogy') || q.includes('உதாரணம்')) {
    const analogies: Record<string, Record<TutorResolvedLanguage, string>> = {
      'logical-reasoning': {
        en: 'If X precedes Y and Y precedes Z, X must precede Z — but "All A are B" does NOT mean "All B are A."',
        ta: 'X என்பவர் Y-க்கு முன்னால் மற்றும் Y என்பவர் Z-க்கு முன்னால் வந்தால், X கண்டிப்பாக Z-க்கு முன்னால் வருவார். ஆனால் "அனைத்து A-களும் B" என்பதால் "அனைத்து B-களும் A" என்று கூற முடியாது.',
        tanglish: 'X comes before Y, Y comes before Z na, X definitely Z-ku munnadi varuvaar. Aana "All A are B" na "All B are A" nu reverse panna koodaadhu.',
      },
      'quantitative-aptitude': {
        en: 'With a budget of 1,000 units where 30% is spent (300), subtract 300 from 1,000 to get 700 remaining.',
        ta: 'மொத்தம் 1,000 அலகுகள் இருந்து 30% (300) செலவானால், மீதம் 1,000 - 300 = 700 அலகுகள் இருக்கும்.',
        tanglish: 'Total 1,000 units-la 30% (300) spend panna, remaining 1,000 - 300 = 700 units.',
      },
      communication: {
        en: 'When someone looks confused, ask "Which part would help to explain with an example?" instead of repeating the same sentence.',
        ta: 'கேட்பவருக்குப் புரியவில்லை என்றால், அதே வாக்கியத்தைத் திரும்பச் சொல்வதற்குப் பதில் "எந்தப் பகுதிக்கு ஒரு உதாரணம் கொடுக்கட்டும்?" எனக் கேளுங்கள்.',
        tanglish: 'Listener confused-aa irundha, same sentence repeat pannaama "Endha part-ku example kudukkalam?" nu gentle-aa kelunga.',
      },
      python: {
        en: '`for i in range(3): print(i)` begins at 0 and prints `0, 1, 2` (stopping before `3`).',
        ta: '`for i in range(3): print(i)` என்பது 0-இலிருந்து தொடங்கி `0, 1, 2` என்று அச்சிடும் (3-க்கு முன் நிற்கும்).',
        tanglish: '`for i in range(3): print(i)` 0-la start aagi `0, 1, 2` print pannum (`3`-ku munnadi stop aagum).',
      },
      sql: {
        en: 'Use `WHERE ticket_code IS NULL` (never `= NULL`) for missing values, and `HAVING` for grouped counts.',
        ta: 'காலியான மதிப்புகளைக் கண்டறிய `WHERE ticket_code IS NULL` பயன்படுத்தவும் (`= NULL` அல்ல).',
        tanglish: 'Missing values check panna `IS NULL` use pannunga (`= NULL` work aagadhu); grouped filter-ku `HAVING`.',
      },
    };
    const skillEx = analogies[p.skillSlug]?.[lang] ??
      (lang === 'ta'
        ? `${skillName} கேள்வியை (1) இலக்கு, (2) நிபந்தனைகள், (3) விளைவுகள் என மூன்று பகுதிகளாகப் பிரித்துப் பாருங்கள்.`
        : lang === 'tanglish'
        ? `${skillName} scenario-ai (1) goal, (2) constraints, (3) trade-offs nu 3 parts-aa pirichu paarunga.`
        : `Break any ${skillName} scenario into (1) goal, (2) stated constraints, and (3) trade-offs.`);

    return {
      resolvedLanguage: lang,
      highlightSentence: scenarioLine || p.prompt,
      reply:
        lang === 'ta'
          ? `உங்கள் கேள்வியின் விடையைக் கெடுக்காமல் "${concept}" கருத்திற்கு ஒரு தனி உதாரணம் இதோ:`
          : lang === 'tanglish'
          ? `Current question answer spoil pannaama "${concept}"-ku oru separate example idho:`
          : `Here is a separate practice analogy for ${concept} (keeping your current question unspoiled):`,
      example: skillEx,
      steps:
        lang === 'ta'
          ? ['இந்த உதாரணத்தில் பயன்படுத்திய விதியைக் கவனியுங்கள்.', 'அதே சிந்தனை முறையை உங்கள் கேள்விக்குப் பொருத்துங்கள்.']
          : lang === 'tanglish'
          ? ['Indha example-la use panna rule-ai notice pannunga.', 'Adhe logic-ai unga current question-ku apply pannunga.']
          : ['Notice the rule used in this separate example.', 'Apply that exact same reasoning pattern back to your question.'],
      followUpQuestion:
        lang === 'ta'
          ? 'இந்த உதாரணம் உங்கள் கேள்வியின் எந்தப் பகுதியோடு பொருந்துகிறது?'
          : lang === 'tanglish'
          ? 'Indha example unga question-oda endha part kooda match aagudhu?'
          : 'How does this analogy map onto your current scenario?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  // 7. Simplify / "explain more simply"
  if (q.includes('simpl') || q.includes('easy') || q.includes('எளிமை') || q.includes('புரியல') || q.includes('puriyala')) {
    return {
      resolvedLanguage: lang,
      highlightSentence: p.prompt || scenarioLine,
      reply:
        lang === 'ta'
          ? `எளிமையாகச் சொன்னால்: இந்த ${skillName} கேள்வி "${concept}" என்பதைச் சோதிக்கிறது. ${
              p.prompt ? `முக்கியமாகக் கேட்பது: "${p.prompt}".` : 'கொடுக்கப்பட்ட முக்கியத் தகவல்களை மட்டும் தனியாகப் பிரித்துப் பாருங்கள்.'
            }`
          : lang === 'tanglish'
          ? `Simple-aa sonna: indha ${skillName} question "${concept}" test pannudhu. ${
              p.prompt ? `Core ask: "${p.prompt}".` : 'Extra words ignore panni main rules mattum paarunga.'
            }`
          : `Let us simplify: this ${skillName} question tests "${concept}". ${
              p.prompt ? `The core ask is: "${p.prompt}".` : 'Separate fixed rules from what is being asked.'
            }`,
      steps:
        lang === 'ta'
          ? ['கதைப் பகுதிகளைத் தள்ளி வைத்து 2–3 முக்கிய உண்மைகளை மட்டும் எடுங்கள்.', 'கடைசி வாக்கியம் என்ன கேட்கிறது என்று உறுதிப்படுத்தவும்.', 'ஒரு நிபந்தனையை மீறும் விடையையும் நீக்கவும்.']
          : lang === 'tanglish'
          ? ['Story details konjam aside vachi 2–3 core facts mattum edunga.', 'Final question enna kekkudhu nu confirm pannunga.', 'Oru fact break pannaalum andha option-ai eliminate pannunga.']
          : ['Set aside extra wording and list the 2–3 core facts.', 'Re-read the final question sentence so you solve for the right target.', 'Drop any choice that breaks even one fact.'],
      followUpQuestion:
        lang === 'ta'
          ? 'இப்போது இந்தக் கேள்வியில் எந்த உண்மை மிகத் தெளிவாகப் புரிகிறது?'
          : lang === 'tanglish'
          ? 'Ippo endha single fact ungalukku clearest-aa puriyudhu?'
          : 'Which single fact in this scenario feels clearest right now?',
      source: 'guided-tutor-fallback',
      modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
      isFallback: true,
      policyNote,
    };
  }

  // 8. Default warm classroom walkthrough (question-aware or general)
  return {
    resolvedLanguage: lang,
    highlightSentence: scenarioLine || p.prompt,
    reply: hasQuestionContext
      ? lang === 'ta'
        ? `இந்த ${skillName} கேள்வியை ("${concept}") வகுப்பறை போலப் படிப்படியாகப் பார்ப்போம். ${
            scenarioLine ? `முதல் முக்கியக் குறிப்பு: "${scenarioLine}".` : 'முதலில் இலக்கையும் நிபந்தனைகளையும் அடையாளம் காண்போம்.'
          }`
        : lang === 'tanglish'
        ? `Indha ${skillName} question-ai ("${concept}") calm-aa step by step paarppom. ${
            scenarioLine ? `First key clue: "${scenarioLine}".` : 'First goal & constraints-ai identify pannalam.'
          }`
        : `Let us walk through this ${skillName} question (${concept}) gently, step by step. ${
            scenarioLine ? `Key starting clue: "${scenarioLine}".` : 'Start from the main objective and stated constraints.'
          }`
      : lang === 'ta'
      ? `வணக்கம்! நான் உங்கள் LogicGalaxy AI ஆசிரியர். ${skillName} பற்றித் தமிழ், English அல்லது Tanglish-இல் எது வேண்டுமானாலும் கேட்கலாம் — உதாரணமாக Python loop, SQL JOIN, Percentage, அல்லது Logical Reasoning.`
      : lang === 'tanglish'
      ? `Vanakkam! Naan unga LogicGalaxy AI Tutor. ${skillName} pathi Tamil, English, or Tanglish-la edhu venaalum kelunga — example: Python loop, SQL JOIN, Percentage, or Logical Reasoning.`
      : `Welcome! I am your LogicGalaxy AI Tutor. Ask me anything about ${skillName} — such as Python loops, SQL joins, percentages, communication, teamwork, or logical reasoning — in English, Tamil, or Tanglish.`,
    steps: hasQuestionContext
      ? lang === 'ta'
        ? [
            'கேள்வியில் கொடுத்த எல்லா எண்களையும் நிபந்தனைகளையும் குறிக்கவும்.',
            p.prompt ? `சரியாக என்ன கேட்கப்பட்டுள்ளது என்பதைப் படியுங்கள்: "${p.prompt}".` : 'கேள்வியின் முக்கிய இலக்கை உறுதிப்படுத்தவும்.',
            'ஒவ்வொரு விடையையும் நிபந்தனைகளுடன் தனித்தனியாக ஒப்பிடுங்கள்.',
          ]
        : lang === 'tanglish'
        ? [
            'Scenario-la irukkura ellaa facts, numbers, and rules-ai note pannunga.',
            p.prompt ? `Question exact-aa enna kekkudhu nu paarunga: "${p.prompt}".` : 'Exact target confirm pannunga.',
            'Ovvoru option-aiyum rules kooda compare panni choose pannunga.',
          ]
        : [
            'Identify every stated fact, constraint, or number in the scenario.',
            p.prompt ? `Check exactly what is asked: "${p.prompt}".` : 'Confirm the exact target of the question.',
            'Compare options against the rules one at a time before committing.',
          ]
      : lang === 'ta'
      ? ['கீழே உள்ள தலைப்பில் ஒன்றைக் கேளுங்கள் (எ.கா., "Python loop விளக்குங்கள்").', 'காட்சிப் பலகையில் (Teaching Board) உதாரணத்தைப் பாருங்கள்.']
      : lang === 'tanglish'
      ? ['Try asking: "Python loop epdi work aguthu?" or "Explain SQL joins in Tamil".', 'Visual board-la step by step trace & examples paarunga.']
      : ['Try asking "Explain percentages" or "How do SQL joins work?"', 'Use the Teaching Board to step through visuals and real examples.'],
    followUpQuestion:
      lang === 'ta'
        ? 'இதை இன்னும் எளிமையாக விளக்கட்டுமா, ஒரு உதாரணம் காட்டட்டுமா, அல்லது குறிப்பு (hint) தரட்டுமா?'
        : lang === 'tanglish'
        ? 'Simple breakdown venuma, example venuma, illa hint kudukkattuma?'
        : 'Would you like a simpler breakdown, an analogy, or a hint?',
    source: 'guided-tutor-fallback',
    modelLabel: 'Guided Tutor (Rule-Based · No LLM Configured)',
    isFallback: true,
    policyNote,
  };
}
