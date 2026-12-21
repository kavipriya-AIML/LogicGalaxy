import { executePython } from './pythonEngine.js';

export type LessonLang = 'en' | 'ta' | 'tanglish';

export interface LessonVisualSpec {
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

export interface LocalizedLessonContent {
  conceptSummary: string;
  workedExample: string;
  commonMistakes: string[];
  steps: string[];
  practiceHint: string;
  understandingCheck: string;
  followUpSuggestions: string[];
}

export interface GuidedLesson {
  id: string;
  skillSlug: string;
  skillName: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  keywords: string[];
  buildVisual: () => LessonVisualSpec;
  content: Record<LessonLang, LocalizedLessonContent>;
}

function buildRealPythonVisual(): LessonVisualSpec {
  const code = `total = 0\nfor i in range(3):\n    total = total + i\n    print("i =", i, "total =", total)`;
  const run = executePython(code, { maxSteps: 80 });
  const steps = run.steps
    .filter((t) => t.event === 'assign' || t.event === 'loop_iter' || t.event === 'output')
    .slice(0, 8)
    .map((t) => ({ line: t.line, variables: { ...t.variables }, output: [...t.output] }));
  return {
    type: 'robot-grid',
    data: { codeSnippet: code, label: 'Verified Python Loop Execution' },
    accessibleDescription:
      'Real Python execution trace showing i values 0, 1, 2 and total accumulating 0, 1, 3.',
    codeTrace: { code, steps, finalOutput: run.output },
  };
}

export const GUIDED_LESSONS: GuidedLesson[] = [
  {
    id: 'lesson-logical-patterns',
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    title: 'Ordering Constraints & Patterns',
    difficulty: 'easy',
    keywords: ['logic', 'logical', 'pattern', 'sequence', 'order', 'before', 'after', 'syllogism', 'தர்க்க', 'வரிசை'],
    buildVisual: () => ({
      type: 'sequence',
      data: {
        caption: 'Pattern growth: +2, +4, +6 — check differences step by step',
        category: 'number',
        items: [
          { label: '2', shape: 'circle', color: '#22d3ee' },
          { label: '4', shape: 'circle', color: '#38bdf8' },
          { label: '8', shape: 'circle', color: '#818cf8' },
          { label: '14', shape: 'circle', color: '#a855f7' },
          { label: '?', shape: 'diamond', color: '#f59e0b', isMissing: true },
        ],
      },
      accessibleDescription: 'Number pattern 2, 4, 8, 14, and a missing value where gaps increase by 2 each step.',
    }),
    content: {
      en: {
        conceptSummary: 'Logical reasoning draws conclusions strictly from stated clues — never from guesses. For patterns, compare the differences between consecutive items.',
        workedExample: 'Sequence 2, 4, 8, 14, ?: differences are +2, +4, +6. Next difference is +8, so 14 + 8 = 22.',
        commonMistakes: [
          'Checking only the first gap and assuming every step increases by +2.',
          'Reversing "All A are B" into "All B are A" in deduction problems.',
        ],
        steps: [
          'List each number or clue on its own line.',
          'Find the difference between neighboring items: 4-2=2, 8-4=4, 14-8=6.',
          'Spot the rule governing the differences (+2 each time → next is +8).',
          'Apply the rule once and double-check every stated condition.',
        ],
        practiceHint: 'Always compute at least two consecutive gaps before committing to a pattern rule.',
        understandingCheck: 'In 3, 6, 11, 18, ?, what are the first three differences?',
        followUpSuggestions: ['Explain ordering arrows', 'Give me another logical reasoning example', 'Common syllogism traps'],
      },
      ta: {
        conceptSummary: 'Logical Reasoning என்பது கொடுத்த உண்மைகளை மட்டும் வைத்து சரியான முடிவிற்கு வருவது. எண் தொடர்களில் அடுத்தடுத்த எண்களுக்கு இடையிலான வித்தியாசத்தை முதலில் பாருங்கள்.',
        workedExample: 'தொடர் 2, 4, 8, 14, ?: வித்தியாசங்கள் +2, +4, +6. அடுத்த வித்தியாசம் +8, எனவே 14 + 8 = 22.',
        commonMistakes: [
          'முதல் வித்தியாசம் +2 என்பதைப் பார்த்து அனைத்தும் +2 என ஊகிப்பது.',
          '"அனைத்து A-களும் B" என்பதை "அனைத்து B-களும் A" எனத் தவறாக மாற்றுவது.',
        ],
        steps: [
          'எல்லா எண்களையும் அல்லது நிபந்தனைகளையும் தனித்தனியாக எழுதுங்கள்.',
          'அடுத்தடுத்த எண்களின் வித்தியாசத்தைக் காணுங்கள்: 4-2=2, 8-4=4, 14-8=6.',
          'வித்தியாசம் வளரும் விதியைக் கண்டறியுங்கள் (ஒவ்வொரு முறையும் +2).',
          'அடுத்த எண்ணைக் கணக்கிட்டு அனைத்து விதிகளுடன் சரிபார்க்கவும்.',
        ],
        practiceHint: 'ஒரு விதியைத் தேர்ந்தெடுக்கும் முன் குறைந்தது 2 வித்தியாசங்களைச் சரிபார்க்கவும்.',
        understandingCheck: '3, 6, 11, 18, ? என்ற தொடரில் முதல் மூன்று வித்தியாசங்கள் என்ன?',
        followUpSuggestions: ['வரிசை அம்புக்குறிகளை விளக்குங்கள்', 'மற்றொரு Logical Reasoning உதாரணம் தாருங்கள்', 'இதை எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Logical Reasoning na kudutha clues-ai mattum base panni conclude panradhu. Number patterns-la consecutive gaps check pannunga.',
        workedExample: 'Sequence 2, 4, 8, 14, ?: gaps +2, +4, +6. Next gap +8, so 14 + 8 = 22.',
        commonMistakes: [
          'First gap +2 paathutu ellaame +2 nu guess panradhu.',
          '"All A are B" na "All B are A" nu reverse panradhu.',
        ],
        steps: [
          'Ella numbers or clues-ai line by line ezhudhunga.',
          'Differences kandupudinga: 4-2=2, 8-4=4, 14-8=6.',
          'Gap pattern notice pannunga (+2 each step → next +8).',
          'Rule apply panni double-check pannunga.',
        ],
        practiceHint: 'Always at least 2 gaps check panni confirm pannunga.',
        understandingCheck: '3, 6, 11, 18, ? la first three differences enna?',
        followUpSuggestions: ['Ordering arrows explain pannunga', 'Innoru logic example kudu', 'Konjam simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-aptitude-percentages',
    skillSlug: 'quantitative-aptitude',
    skillName: 'Quantitative Aptitude',
    title: 'Percentages, Budgets & Remainders',
    difficulty: 'easy',
    keywords: ['percent', 'percentage', 'ratio', 'budget', 'aptitude', 'quantitative', 'discount', 'சதவீத', 'பட்ஜெட்'],
    buildVisual: () => ({
      type: 'budget',
      data: {
        totalLabel: 'Example Budget = 1,000 units',
        totalValue: 1000,
        unit: 'units',
        segments: [
          { label: 'Transport (30%)', amountLabel: '300 units', value: 300, percent: 30, color: '#22d3ee' },
          { label: 'Materials (25%)', amountLabel: '250 units', value: 250, percent: 25, color: '#a855f7' },
          { label: 'Remaining (45%)', amountLabel: '450 units', value: 450, percent: 45, color: '#34d399' },
        ],
        note: 'Part = (Percent ÷ 100) × Total. Remainder = Total − Allocated.',
      },
      accessibleDescription: 'Budget bar showing 1,000 total units divided into 30% transport, 25% materials, and 45% remaining.',
    }),
    content: {
      en: {
        conceptSummary: 'Percentage means "out of 100." Always separate what fraction is spent from what fraction remains.',
        workedExample: 'Total 1,000 units: 30% transport = 300, 25% materials = 250. Remaining = 1,000 − 550 = 450 units.',
        commonMistakes: [
          'Stopping after finding the spent share instead of subtracting from the total.',
          'Adding percentages applied to different base totals.',
        ],
        steps: [
          'Write down the exact Total value.',
          'Convert each percentage using `percent ÷ 100`.',
          'Multiply by Total to get each share in concrete units.',
          'Subtract spent parts from Total if asked for what remains.',
        ],
        practiceHint: 'Sanity check: 10% moves the decimal left by one place (10% of 1,000 = 100).',
        understandingCheck: 'What is 15% of 400?',
        followUpSuggestions: ['Teach me ratios', 'Give a percentage discount example', 'Explain more simply'],
      },
      ta: {
        conceptSummary: 'Percentage (சதவீதம்) என்றால் "100-க்கு எவ்வளவு". செலவான தொகையையும் மீதம் உள்ள தொகையையும் தெளிவாகப் பிரியுங்கள்.',
        workedExample: 'மொத்தம் 1,000: 30% = 300, 25% = 250. மீதம் = 1,000 − 550 = 450.',
        commonMistakes: [
          'செலவுப் பங்கைக் கண்டுபிடித்தவுடன் நிறுத்திவிட்டு மீதியைக் கழிக்க மறப்பது.',
          'வெவ்வேறு மொத்த எண்களுக்கான சதவீதங்களை நேரடியாகக் கூட்டுவது.',
        ],
        steps: [
          'மொத்த மதிப்பை (Total) முதலில் எழுதுங்கள்.',
          'சதவீதத்தை `percent ÷ 100` என மாற்றுங்கள்.',
          'மொத்தத்துடன் பெருக்கிப் பங்கைக் காணுங்கள்.',
          'மீதம் கேட்டால் மொத்தத்திலிருந்து கழியுங்கள்.',
        ],
        practiceHint: '10% என்றால் தசமப் புள்ளியை இடப்பக்கம் ஒரு இடம் நகர்த்துங்கள் (1,000-இல் 10% = 100).',
        understandingCheck: '400-இல் 15% எவ்வளவு?',
        followUpSuggestions: ['விகிதம் (Ratio) விளக்குங்கள்', 'தள்ளுபடி உதாரணம் தாருங்கள்', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Percentage na "out of 100." Spent share evlo, remaining share evlo nu clearly separate pannunga.',
        workedExample: 'Total 1,000: 30% = 300, 25% = 250. Remaining = 1,000 − 550 = 450.',
        commonMistakes: [
          'Spent amount mattum kandupudichutu subtract panna marakkardhu.',
          'Different base totals-la irukkura % values-ai direct-aa add panradhu.',
        ],
        steps: [
          'First Total value note pannunga.',
          'Percentage-ai `percent ÷ 100`-aa convert pannunga.',
          'Total kooda multiply panni exact share edunga.',
          'Remaining ketta Total-la irundhu minus pannunga.',
        ],
        practiceHint: 'Shortcut: 10% = decimal left shift (1,000-la 10% = 100).',
        understandingCheck: '400-la 15% evlo?',
        followUpSuggestions: ['Ratio epdi solve panradhu?', 'Discount example kudu', 'Easy-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-python-loops',
    skillSlug: 'python',
    skillName: 'Python',
    title: 'Variables, Loops & Real Code Trace',
    difficulty: 'easy',
    keywords: ['python', 'loop', 'for', 'while', 'range', 'variable', 'code', 'print', 'பைதான்', 'லூப்'],
    buildVisual: buildRealPythonVisual,
    content: {
      en: {
        conceptSummary: 'A Python `for` loop repeats an indented block for each item in a sequence. `range(n)` starts at `0` and stops before `n`.',
        workedExample: 'In the live trace below, `total` starts at `0`. Adding `i` for `0, 1, 2` gives `0`, then `1`, then `3`.',
        commonMistakes: [
          'Expecting `range(3)` to include `3` — it yields `0, 1, 2`.',
          'Putting `total = 0` inside the loop, which resets it every iteration.',
        ],
        steps: [
          'Initialize accumulator variables (`total = 0`) BEFORE the loop.',
          'Trace `i = 0`: `total` becomes `0 + 0 = 0`.',
          'Trace `i = 1`: `total` becomes `0 + 1 = 1`.',
          'Trace `i = 2`: `total` becomes `1 + 2 = 3`, then loop stops before `3`.',
        ],
        practiceHint: 'Keep code identifiers like `range()`, `total`, and `for` unchanged while reasoning.',
        understandingCheck: 'How many times does `for i in range(4):` execute?',
        followUpSuggestions: ['Explain Python lists', 'Common loop off-by-one bugs', 'Give a harder loop example'],
      },
      ta: {
        conceptSummary: 'Python `for` loop ஒரு தொகுதி code-ஐப் பலமுறை இயக்குகிறது. `range(n)` என்பது `0`-இலிருந்து தொடங்கி `n`-க்கு முன்பாக நிற்கும்.',
        workedExample: 'கீழே உள்ள உண்மையான trace-இல் `total = 0` எனத் தொடங்கி `0, 1, 2` ஆகியவற்றைக் கூட்டும்போது `3` வருகிறது.',
        commonMistakes: [
          '`range(3)` என்றால் `3` சேரும் என நினைப்பது — `0, 1, 2` மட்டுமே வரும்.',
          '`total = 0` என்பதை loop-க்குள் எழுதினால் ஒவ்வொரு முறையும் 0 ஆகும்.',
        ],
        steps: [
          'Loop தொடங்குவதற்கு முன் `total = 0` என அமைக்கவும்.',
          '`i = 0` → `total = 0 + 0 = 0`.',
          '`i = 1` → `total = 0 + 1 = 1`.',
          '`i = 2` → `total = 1 + 2 = 3` (3-க்கு முன் நிற்கும்).',
        ],
        practiceHint: '`for`, `range()`, `total` போன்ற code பெயர்களை மாற்றாமல் படிக்கவும்.',
        understandingCheck: '`for i in range(4):` எத்தனை முறை இயங்கும்?',
        followUpSuggestions: ['Python lists விளக்குங்கள்', 'Off-by-one தவறு என்றால் என்ன?', 'வேறு உதாரணம் தாருங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Python `for` loop oru code block-ai repeat pannudhu. `range(n)` 0-la start aagi `n`-ku munnadi stop aagum.',
        workedExample: 'Keela real trace paarunga: `total = 0` la start panni `i = 0, 1, 2` add panna final `total = 3`.',
        commonMistakes: [
          '`range(3)` la `3` varum nu nenaikkardhu — `0, 1, 2` mattum dhaan.',
          '`total = 0` loop ulla vecha ovvoru step-lum reset aagidum.',
        ],
        steps: [
          'Loop munnadi `total = 0` initialize pannunga.',
          'Step 1: `i = 0` → `total = 0`.',
          'Step 2: `i = 1` → `total = 1`.',
          'Step 3: `i = 2` → `total = 3` (stops before 3).',
        ],
        practiceHint: 'Code keywords (`for`, `range()`, `total`) translate pannaama exact-aa trace pannunga.',
        understandingCheck: '`for i in range(4):` evlo times run aagum?',
        followUpSuggestions: ['Python lists explain pannunga', 'Infinite loop epdi varum?', 'Innoru example kudu'],
      },
    },
  },
  {
    id: 'lesson-sql-joins',
    skillSlug: 'sql',
    skillName: 'SQL',
    title: 'LEFT JOIN & NULL Handling',
    difficulty: 'medium',
    keywords: ['sql', 'join', 'left join', 'null', 'is null', 'select', 'group by', 'database', 'having', 'அட்டவணை'],
    buildVisual: () => ({
      type: 'database-table',
      data: {
        tables: [
          { name: 'students', columns: ['id', 'name'], rows: [[1, 'Anu'], [2, 'Ravi'], [3, 'Meera']] },
          { name: 'projects', columns: ['student_id', 'title'], rows: [[1, 'Solar Bot'], [2, 'Data Hub']] },
        ],
        querySnippet:
          'SELECT s.name, p.title\nFROM students s\nLEFT JOIN projects p ON s.id = p.student_id;',
        stages: ['FROM students', 'LEFT JOIN projects', 'Match ON s.id = p.student_id', 'Keep Meera → NULL'],
        note: 'Use IS NULL (never = NULL) to find missing values.',
      },
      accessibleDescription: 'Two database tables students and projects joined with LEFT JOIN keeping Meera with NULL title.',
    }),
    content: {
      en: {
        conceptSummary: 'SQL `LEFT JOIN` keeps every row from the left table and fills missing right-table columns with `NULL`.',
        workedExample: 'Meera has no row in `projects`, so `LEFT JOIN` returns `(Meera, NULL)` instead of dropping her.',
        commonMistakes: ['Writing `WHERE col = NULL` instead of `WHERE col IS NULL`.', 'Using `INNER JOIN` when unmatched rows are required.'],
        steps: [
          'Pick the base table whose rows must all appear (`FROM students s`).',
          'Connect the second table with `LEFT JOIN projects p ON s.id = p.student_id`.',
          'Unmatched rows appear with `NULL` values on the right side.',
        ],
        practiceHint: 'Remember: `NULL` means unknown/missing, not zero or empty string.',
        understandingCheck: 'Which keyword checks for missing values in SQL: `= NULL` or `IS NULL`?',
        followUpSuggestions: ['INNER JOIN vs LEFT JOIN', 'Explain GROUP BY & HAVING', 'Show another SQL example'],
      },
      ta: {
        conceptSummary: 'SQL `LEFT JOIN` இடது அட்டவணையின் எல்லா வரிசைகளையும் வைத்திருக்கும்; பொருத்தம் இல்லாவிட்டால் வலது பக்கம் `NULL` காட்டும்.',
        workedExample: '`projects`-இல் `Meera` இல்லை என்றாலும் `(Meera, NULL)` என விடை வரும்.',
        commonMistakes: ['`IS NULL`-க்கு பதில் `= NULL` என்று எழுதுவது.', 'பொருந்தாத வரிசைகள் தேவையான இடத்தில் `INNER JOIN` பயன்படுத்துவது.'],
        steps: [
          'முக்கிய அட்டவணையை `FROM students s` எனத் தேர்ந்தெடுங்கள்.',
          '`LEFT JOIN projects p ON s.id = p.student_id` மூலம் இணையுங்கள்.',
          'பொருத்தம் இல்லாதவை `NULL` எனத் தோன்றும்.',
        ],
        practiceHint: '`NULL` என்பது "மதிப்பு இல்லை"; அது 0 அல்லது "" அல்ல.',
        understandingCheck: 'காலியான மதிப்புகளைச் சரிபார்க்க `= NULL` அல்லது `IS NULL` — எது சரி?',
        followUpSuggestions: ['INNER JOIN வித்தியாசம்', 'GROUP BY விளக்குங்கள்', 'வேறு உதாரணம் தாருங்கள்'],
      },
      tanglish: {
        conceptSummary: 'SQL `LEFT JOIN` left table rows ellathaiyum vachukkum; match illana right side `NULL` kaattum.',
        workedExample: '`Meera` ku project illanaalum `(Meera, NULL)` row display aagum.',
        commonMistakes: ['`IS NULL` ku badhila `= NULL` ezhudhuradhu.', 'Unmatched rows venum-na `INNER JOIN` use panradhu.'],
        steps: [
          'Left table `FROM students s` select pannunga.',
          '`ON s.id = p.student_id` condition-la join pannunga.',
          'Missing matches `NULL` oda varum.',
        ],
        practiceHint: '`NULL` na missing/unknown value — zero kedaiyaadhu.',
        understandingCheck: 'Missing values check panna `= NULL` aa illa `IS NULL` aa?',
        followUpSuggestions: ['INNER vs LEFT JOIN', 'GROUP BY explain pannunga', 'Innoru SQL example'],
      },
    },
  },
  {
    id: 'lesson-javascript-async',
    skillSlug: 'javascript',
    skillName: 'JavaScript',
    title: 'Event Flow & Async Execution Order',
    difficulty: 'medium',
    keywords: ['javascript', 'js', 'async', 'await', 'promise', 'event', 'map', 'filter'],
    buildVisual: () => ({
      type: 'sequence',
      data: {
        caption: 'JavaScript executes synchronous code before resolved Promise callbacks',
        category: 'mixed',
        items: [
          { label: '1. Sync Start', shape: 'square', color: '#22d3ee' },
          { label: '2. fetch()', shape: 'diamond', color: '#818cf8' },
          { label: '3. Sync End', shape: 'square', color: '#38bdf8' },
          { label: '4. .then()', shape: 'circle', color: '#34d399' },
        ],
      },
      accessibleDescription: 'Sequence diagram showing synchronous statements completing before the Promise callback executes.',
    }),
    content: {
      en: {
        conceptSummary: 'JavaScript runs synchronous lines first; `Promise.then()` and `await` continuations resume on the microtask queue afterward.',
        workedExample: 'Logging "Start", starting `Promise.resolve().then(() => log("Async"))`, then logging "End" outputs: Start, End, Async.',
        commonMistakes: ['Passing `fn()` instead of `fn` to `addEventListener`, running the handler immediately.', 'Forgetting `await` when reading a Promise result.'],
        steps: ['Run all top-level synchronous code.', 'Schedule async callbacks in the event queue.', 'Execute resolved Promise callbacks next.'],
        practiceHint: 'Use `===` and `??` to avoid unexpected type coercion bugs.',
        understandingCheck: 'Which logs first: `console.log("End")` or a `.then()` callback?',
        followUpSuggestions: ['Explain map vs filter', 'Event handler pitfall', 'Explain more simply'],
      },
      ta: {
        conceptSummary: 'JavaScript முதலில் synchronous வரிகளை இயக்கும்; `Promise.then()` மற்றும் `await` பிறகு microtask வரிசையில் இயங்கும்.',
        workedExample: '"Start", `Promise.resolve().then(...)`, "End" → வெளியீடு: Start, End, Async.',
        commonMistakes: ['`addEventListener`-இல் `fn`-க்கு பதில் `fn()` என உடனே அழைப்பது.', '`await` எழுத மறப்பது.'],
        steps: ['முதலில் synchronous code அனைத்தும் ஓடும்.', 'Async callbacks வரிசையில் காத்திருக்கும்.', 'பிறகு Promise விடை செயலாக்கப்படும்.'],
        practiceHint: 'தவறுகளைத் தவிர்க்க `===` மற்றும் `??` பயன்படுத்தவும்.',
        understandingCheck: '`console.log("End")` முதலில் வருமா, அல்லது `.then()` வருமா?',
        followUpSuggestions: ['map மற்றும் filter', 'Event listener உதாரணம்', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'JavaScript first synchronous code run pannum; `Promise.then()` & `await` adhu kapram run aagum.',
        workedExample: 'Start → `Promise.resolve().then(...)` → End output: Start, End, Async.',
        commonMistakes: ['`addEventListener` la `fn` badhila `fn()` call panradhu.', '`await` miss panradhu.'],
        steps: ['Sync lines first execute aagum.', 'Async work queue-la wait pannum.', 'Resolved callback next run aagum.'],
        practiceHint: 'Strict checks-ku `===` and `??` use pannunga.',
        understandingCheck: 'First `console.log("End")` print aaguma illa `.then()` aa?',
        followUpSuggestions: ['map vs filter', 'Promise example kudu', 'Easy-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-java-safety',
    skillSlug: 'java',
    skillName: 'Java',
    title: 'String .equals() & Null Safety',
    difficulty: 'easy',
    keywords: ['java', 'null', 'equals', 'string', 'oop', 'interface', 'hashmap'],
    buildVisual: () => ({
      type: 'relationship',
      data: {
        title: 'Safe String Comparison in Java',
        nodes: [
          { id: 'ref', label: '== checks memory reference', role: 'factor' },
          { id: 'val', label: '.equals() checks text value', role: 'option' },
          { id: 'null', label: 'Guard null before calling', role: 'premise' },
        ],
        edges: [
          { from: 'null', to: 'val', label: 'prevents NPE', kind: 'supports' },
          { from: 'ref', to: 'val', label: 'different check', kind: 'questions' },
        ],
      },
      accessibleDescription: 'Relationship diagram comparing == reference checks, .equals() value checks, and null guards.',
    }),
    content: {
      en: {
        conceptSummary: 'In Java, compare `String` text with `.equals()`, never `==` (which compares object references). Always guard against `null` first.',
        workedExample: '`"OK".equals(status)` safely returns `false` even when `status` is `null` — zero `NullPointerException`.',
        commonMistakes: ['Using `==` to compare user-entered strings.', 'Calling `status.equals("OK")` when `status` may be `null`.'],
        steps: ['Check whether the variable can be `null`.', 'Call the constant string first: `"OK".equals(status)`.', 'Watch out for integer division (`5 / 2 == 2`, cast to `double` for `2.5`).'],
        practiceHint: 'Put the known non-null literal on the left side of `.equals()`.',
        understandingCheck: 'What happens if `status` is `null` and you call `status.equals("OK")`?',
        followUpSuggestions: ['Explain HashMap lookups', 'OOP interface basics', 'Show another Java example'],
      },
      ta: {
        conceptSummary: 'Java-வில் `String` மதிப்புகளை ஒப்பிட `.equals()` பயன்படுத்தவும் (`==` நினைவக முகவரியையே ஒப்பிடும்).',
        workedExample: '`"OK".equals(status)` எழுதினால் `status` `null` ஆனாலும் `NullPointerException` வராது.',
        commonMistakes: ['String ஒப்பிட `==` பயன்படுத்துவது.', '`null` இருக்க வாய்ப்புள்ள variable-இல் `.equals()` அழைப்பது.'],
        steps: ['மதிப்பு `null` ஆக இருக்கலாமா எனப் பாருங்கள்.', 'தெரிந்த String-ஐ முதலில் வையுங்கள்: `"OK".equals(status)`.', 'Integer division கவனமாகக் கையாளுங்கள் (`(double) 5 / 2`).'],
        practiceHint: 'எப்போதும் மாறாத String-ஐ `.equals()`-இன் இடது பக்கம் வையுங்கள்.',
        understandingCheck: '`status` `null` எனில் `status.equals("OK")` என்ன தரும்?',
        followUpSuggestions: ['HashMap விளக்குங்கள்', 'OOP interface உதாரணம்', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Java-la `String` compare panna `.equals()` use pannunga (`==` memory address check pannum).',
        workedExample: '`"OK".equals(status)` safer — `status` `null` naalum `NullPointerException` varadhu.',
        commonMistakes: ['String-ku `==` use panradhu.', 'Null check pannaama method call panradhu.'],
        steps: ['Variable null aaguma nu check pannunga.', 'Constant string left side podunga: `"OK".equals(status)`.', 'Decimal division venumna `(double)` cast pannunga.'],
        practiceHint: 'Non-null literal always `.equals()` left side veikalam.',
        understandingCheck: '`status` null na `status.equals("OK")` enna error varum?',
        followUpSuggestions: ['HashMap explain pannunga', 'OOP example kudu', 'Simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-data-science-outliers',
    skillSlug: 'data-science',
    skillName: 'Data Science',
    title: 'Mean vs. Median with Outliers',
    difficulty: 'medium',
    keywords: ['data', 'science', 'mean', 'median', 'outlier', 'average', 'chart', 'statistics'],
    buildVisual: () => ({
      type: 'bar-chart',
      data: {
        title: 'Example Scores (One Extreme Outlier)',
        xLabel: 'Sample',
        yLabel: 'Value',
        points: [
          { label: 'S1', value: 10 },
          { label: 'S2', value: 12 },
          { label: 'S3', value: 14 },
          { label: 'S4', value: 15 },
          { label: 'S5', value: 99, highlight: true, note: 'Outlier' },
        ],
        chartKind: 'bar',
      },
      accessibleDescription: 'Bar chart showing values 10, 12, 14, 15, and one outlier 99.',
    }),
    content: {
      en: {
        conceptSummary: 'The mean (average) is pulled sharply by extreme outliers, while the median (middle value) stays representative.',
        workedExample: 'Values [10, 12, 14, 15, 99]: Median = 14, while Mean = 30 — skewed high by 99.',
        commonMistakes: ['Reporting the mean without inspecting the chart for outliers.', 'Forgetting to sort the numbers before picking the median.'],
        steps: ['Sort the dataset ascending.', 'Look for extreme spikes in the bar chart.', 'Choose median for skewed data; mean for symmetric data.'],
        practiceHint: 'Always inspect the distribution visually before summarizing with one number.',
        understandingCheck: 'For [10, 12, 14, 15, 99], which is closer to a typical value: 14 or 30?',
        followUpSuggestions: ['Explain percentage change', 'When is mean better?', 'Show another data example'],
      },
      ta: {
        conceptSummary: 'மிகப் பெரிய தனி எண் (outlier) இருந்தால் Mean (சராசரி) உயர்ந்துவிடும்; ஆனால் Median (நடு மதிப்பு) நிலையாக இருக்கும்.',
        workedExample: '[10, 12, 14, 15, 99]: Median = 14, Mean = 30 (99 காரணமாக உயர்ந்துள்ளது).',
        commonMistakes: ['வரைபடத்தைப் பார்க்காமல் Mean-ஐ மட்டும் பயன்படுத்துவது.', 'வரிசைப்படுத்தாமல் Median எடுப்பது.'],
        steps: ['தரவை ஏறுவரிசையில் எழுதுங்கள்.', 'வரைபடத்தில் outliers உள்ளதா எனப் பாருங்கள்.', 'Outlier இருந்தால் Median-ஐத் தேர்ந்தெடுங்கள்.'],
        practiceHint: 'ஒரே எண்ணில் சுருக்கும் முன் data shape-ஐப் பாருங்கள்.',
        understandingCheck: '[10, 12, 14, 15, 99]-இல் எது பொதுவான மதிப்பிற்கு நெருக்கமானது: 14 அல்லது 30?',
        followUpSuggestions: ['Mean எப்போது சிறந்தது?', 'Percentage change விளக்குங்கள்', 'வேறு உதாரணம் தாருங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Extreme outlier irundha Mean skew aagidum; aana Median middle value-ai steady-aa kaattum.',
        workedExample: '[10, 12, 14, 15, 99]: Median = 14, Mean = 30 (99 pull pannudhu).',
        commonMistakes: ['Outliers check pannaama Mean report panradhu.', 'Sort pannaama Median edukkaradhu.'],
        steps: ['First values sort pannunga.', 'Bar chart-la extreme spike irukka nu paarunga.', 'Skewed data-ku Median choose pannunga.'],
        practiceHint: 'Single metric edukkardhukku munnadi chart shape paarunga.',
        understandingCheck: 'Typical value edhu: 14 (Median) aa illa 30 (Mean) aa?',
        followUpSuggestions: ['When is mean better?', 'Innoru data example kudu', 'Simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-communication-clarity',
    skillSlug: 'communication',
    skillName: 'Communication',
    title: 'Clear Messages & Audience Tone',
    difficulty: 'easy',
    keywords: ['communication', 'tone', 'clarity', 'email', 'presentation', 'update', 'தகவல் தொடர்பு'],
    buildVisual: () => ({
      type: 'conversation',
      data: {
        setting: 'email',
        contextLabel: 'Improving a Vague Status Update',
        participants: [
          { name: 'Draft', role: 'sender' },
          { name: 'Clear Version', role: 'recipient' },
        ],
        messages: [
          { speaker: 'Draft', role: 'sender', text: 'Things are delayed, will send later.' },
          { speaker: 'Clear Version', role: 'recipient', text: 'Status: Blocked on missing CSV. ETA: Friday 3 PM. Need: Confirm owner.' },
        ],
      },
      accessibleDescription: 'Side-by-side conversation comparing a vague update with a structured status-ETA-blocker message.',
    }),
    content: {
      en: {
        conceptSummary: 'Clear professional updates state three things quickly: exact status, specific blocker/reason, and concrete next step with timing.',
        workedExample: 'Replace "delayed, will send later" with "Blocked on missing CSV · ETA Friday 3 PM · Can Ravi share the file?"',
        commonMistakes: ['Hiding delays behind vague phrases like "working on it."', 'Using ALL CAPS or blame instead of neutral facts.'],
        steps: ['Lead with the headline status.', 'Name the exact blocker or fact without blame.', 'End with one clear action and realistic timestamp.'],
        practiceHint: 'Ask: "Could my reader act on this message without asking follow-up questions?"',
        understandingCheck: 'Which element turns a vague update into an actionable one: emotion or an ETA?',
        followUpSuggestions: ['Explain active listening', 'How to request a deadline extension', 'Give another email example'],
      },
      ta: {
        conceptSummary: 'தெளிவான செய்தி மூன்று தகவல்களைக் கூறும்: தற்போதைய நிலை, தடை (blocker), மற்றும் அடுத்த செயல் + நேரம்.',
        workedExample: '"பின்னர் அனுப்புகிறேன்" என்பதற்குப் பதில் "CSV கோப்பு இல்லை · வெள்ளி 3 PM-க்குள் அனுப்புவேன்".',
        commonMistakes: ['தாமதத்தை மறைத்துத் தெளிவற்ற சொற்கள் பயன்படுத்துவது.', 'மற்றவர்களைக் குறை கூறுவது.'],
        steps: ['முக்கிய நிலையை முதலில் சொல்லுங்கள்.', 'உண்மையான தடையை அமைதியாகக் குறிப்பிடுங்கள்.', 'அடுத்த நடவடிக்கையையும் நேரத்தையும் கூறுங்கள்.'],
        practiceHint: 'வாசகர் மீண்டும் கேள்வி கேட்காமல் செயல்பட முடியுமா எனச் சரிபார்க்கவும்.',
        understandingCheck: 'தெளிவற்ற செய்தியை மேம்படுத்துவது எது: உணர்ச்சியா அல்லது குறிப்பிட்ட நேரமா (ETA)?',
        followUpSuggestions: ['Active Listening விளக்குங்கள்', 'தாமதக் கடிதம் உதாரணம்', 'வேறு உதாரணம் தாருங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Clear update-la 3 parts irukkanum: status, blocker/reason, and concrete next step with ETA.',
        workedExample: '"Delayed, send later" badhila "Blocked on CSV · ETA Friday 3 PM · Next step confirmed."',
        commonMistakes: ['Vague words ("working on it") use panradhu.', 'Blame or ALL CAPS use panradhu.'],
        steps: ['Status headline first sollunga.', 'Neutral-aa blocker mention pannunga.', 'Realistic ETA + action oda close pannunga.'],
        practiceHint: 'Reader follow-up doubt illaama understand pannuvaangala nu check pannunga.',
        understandingCheck: 'Message actionable aakkuradhu: frustration aa illa clear ETA va?',
        followUpSuggestions: ['Active listening explain pannunga', 'Email example kudu', 'Easy-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-active-listening',
    skillSlug: 'active-listening',
    skillName: 'Active Listening',
    title: 'Paraphrasing & Clarifying Questions',
    difficulty: 'easy',
    keywords: ['active listening', 'listening', 'paraphrase', 'empathy', 'clarify', 'கவனி'],
    buildVisual: () => ({
      type: 'conversation',
      data: {
        setting: 'meeting',
        contextLabel: 'Paraphrase Before Solving',
        participants: [
          { name: 'Teammate', role: 'Speaker' },
          { name: 'You', role: 'Listener' },
        ],
        messages: [
          { speaker: 'Teammate', role: 'teammate', text: 'If we add one more feature, testing will not fit before Friday.' },
          { speaker: 'You', role: 'presenter', text: 'So your main worry is test time before Friday — did I capture that right?' },
        ],
      },
      accessibleDescription: 'Meeting dialogue demonstrating paraphrasing a teammate concern and asking for confirmation.',
    }),
    content: {
      en: {
        conceptSummary: 'Active listening means fully hearing the speaker, reflecting their core concern in your own words, and confirming before offering advice.',
        workedExample: '"So testing won\'t fit before Friday if we add scope — did I capture that right?" validates their concern without arguing.',
        commonMistakes: ['Interrupting immediately with your own solution.', 'Ignoring tone or hesitation cues when someone says "never mind."'],
        steps: ['Pause and let the speaker finish.', 'Summarize the core feeling and fact in your own words.', 'Ask one gentle confirming or clarifying question.'],
        practiceHint: 'Confirming understanding takes 10 seconds and prevents hours of rework.',
        understandingCheck: 'What should come FIRST: giving advice or paraphrasing the concern?',
        followUpSuggestions: ['Reading nonverbal cues', 'Example with an upset teammate', 'Explain more simply'],
      },
      ta: {
        conceptSummary: 'Active Listening என்பது இடைமறிக்காமல் கேட்டு, அவர்கள் கூறிய கருத்தை உங்கள் சொந்த வார்த்தையில் திருப்பிச் சொல்லி உறுதிப்படுத்துவது.',
        workedExample: '"புதிய feature சேர்த்தால் வெள்ளிக்குள் testing முடியாது என்பது உங்கள் கவலை — சரியாகப் புரிந்துகொண்டேனா?"',
        commonMistakes: ['உடனே தீர்வு சொல்ல இடைமறிப்பது.', '"பரவாயில்லை" என்ற தயக்கக் குறிப்புகளைப் புறக்கணிப்பது.'],
        steps: ['அவர்கள் முழுமையாகப் பேசி முடிக்க விடுங்கள்.', 'முக்கியக் கருத்தை உங்கள் வார்த்தையில் சுருக்குங்கள்.', 'உறுதிப்படுத்த ஒரு சிறிய கேள்வி கேளுங்கள்.'],
        practiceHint: 'புரிந்துகொண்டதை உறுதிப்படுத்த 10 வினாடி போதும் — பெரிய தவறுகளைத் தவிர்க்கலாம்.',
        understandingCheck: 'முதலில் எது வர வேண்டும்: அறிவுரை சொல்வதா அல்லது கருத்தைத் திருப்பிச் சொல்வதா?',
        followUpSuggestions: ['உடல் மொழிக் குறிப்புகள்', 'வேறு உதாரணம் தாருங்கள்', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Active Listening na full-aa ketutu, main concern-ai unga own words-la paraphrase panni confirm panradhu.',
        workedExample: '"Testing Friday-kulla mudiyadhu nu worry panringa — correct-aa purinjikittenaa?"',
        commonMistakes: ['Immediate-aa advice kudukka interrupt panradhu.', 'Hesitation cues ignore panradhu.'],
        steps: ['Interrupt pannaama kelunga.', 'Core point summarize pannunga.', 'Oru gentle confirming question kelunga.'],
        practiceHint: '10 seconds confirmation hours of misunderstanding prevent pannum.',
        understandingCheck: 'First edhu varanum: solution aa illa paraphrasing aa?',
        followUpSuggestions: ['Nonverbal cues', 'Innoru listening example', 'Simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-teamwork',
    skillSlug: 'teamwork',
    skillName: 'Teamwork',
    title: 'Shared Ownership & Unblocking',
    difficulty: 'easy',
    keywords: ['teamwork', 'team', 'collaborate', 'conflict', 'feedback', 'குழு'],
    buildVisual: () => ({
      type: 'team-board',
      data: {
        title: 'Sprint Task Coordination Board',
        deadlineLabel: 'Friday Demo',
        members: [
          { name: 'Asha', role: 'Data Prep', workloadPct: 90, task: 'Cleaning CSV', status: 'blocked', dependsOn: 'API Key' },
          { name: 'Ben', role: 'Frontend', workloadPct: 45, task: 'UI polish', status: 'on-track' },
          { name: 'Cara', role: 'Testing', workloadPct: 50, task: 'QA checklist', status: 'pending', dependsOn: 'Asha' },
        ],
      },
      accessibleDescription: 'Team board showing Asha blocked at 90% load, Ben on track at 45%, and Cara waiting on Asha.',
    }),
    content: {
      en: {
        conceptSummary: 'Great teammates spot overloaded or blocked members early and share ownership around the team goal — without taking over rudely.',
        workedExample: 'Ben has capacity (45%) and Cara depends on Asha. Offering to pair on Asha\'s blocker protects the whole Friday demo.',
        commonMistakes: ['Saying "not my task" when a teammate blocks the final deliverable.', 'Silently rewriting someone else\'s work without asking.'],
        steps: ['Check workload and downstream dependencies.', 'Ask the blocked teammate what small slice helps most.', 'Agree clearly on who owns each next step.'],
        practiceHint: 'Focus disagreements on shared goals and evidence, never personalities.',
        understandingCheck: 'Who should Ben check in with first on the board: Cara or Asha?',
        followUpSuggestions: ['Handling team disagreement', 'Giving kind peer feedback', 'Show another example'],
      },
      ta: {
        conceptSummary: 'நல்ல குழுப் பணியில், அதிக சுமையுள்ள அல்லது தடைப்பட்ட நண்பரை முன்கூட்டியே கவனித்து மரியாதையுடன் உதவி செய்வது முக்கியம்.',
        workedExample: 'Ben-க்கு 45% சுமையே உள்ளது; Cara, Asha-விற்காகக் காத்திருக்கிறார். Asha-க்கு உதவுவது முழுப் பணியையும் பாதுகாக்கும்.',
        commonMistakes: ['"அது என் வேலை இல்லை" என்று ஒதுங்குவது.', 'கேட்காமல் மற்றவர் வேலையை மாற்றுவது.'],
        steps: ['பணிச் சுமையையும் சார்புகளையும் (dependencies) பாருங்கள்.', 'தடைப்பட்டவரிடம் எவ்விதம் உதவலாம் எனக் கேளுங்கள்.', 'பொறுப்புகளைத் தெளிவாகப் பகிருங்கள்.'],
        practiceHint: 'கருத்து வேறுபாடுகளில் நபரை அல்ல, பொது இலக்கை மையமாக வையுங்கள்.',
        understandingCheck: 'Ben முதலில் யாருடன் பேச வேண்டும்: Asha அல்லது Cara?',
        followUpSuggestions: ['குழுக் கருத்து வேறுபாடு', 'நல்ல feedback உதாரணம்', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Good teamwork na overloaded/blocked teammates-ai early-aa spot panni respectful-aa help panradhu.',
        workedExample: 'Ben workload 45%, Asha 90% blocked. Asha-kitta help panna demo on-time mudiyum.',
        commonMistakes: ['"Not my task" nu skip panradhu.', 'Ask pannaama teammate work rewrite panradhu.'],
        steps: ['Workload & dependencies check pannunga.', 'Blocked teammate-kitta epdi help pannalam nu kelunga.', 'Clear ownership agree pannunga.'],
        practiceHint: 'Disagreement-la person illa, shared goal focus pannunga.',
        understandingCheck: 'Board padi Ben first yaarkitta check in pannanum?',
        followUpSuggestions: ['Conflict resolution example', 'Peer feedback tips', 'Simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-leadership',
    skillSlug: 'leadership',
    skillName: 'Leadership',
    title: 'Decision Trees & Delegation',
    difficulty: 'medium',
    keywords: ['leadership', 'lead', 'delegate', 'mentor', 'stakeholder', 'decision', 'தலைமை'],
    buildVisual: () => ({
      type: 'team-board',
      data: {
        title: 'Decision Trade-off Comparison',
        deadlineLabel: 'Release Week',
        tradeOffs: [
          { label: 'Option A: Ship core safely + postpone polish', impact: 'Meets deadline with low bug risk', risk: 'low' },
          { label: 'Option B: Rush every feature overnight', impact: 'High chance of broken release', risk: 'high' },
          { label: 'Option C: Coach teammate on non-critical module', impact: 'Builds long-term team capacity', risk: 'medium' },
        ],
      },
      accessibleDescription: 'Decision comparison board listing three options with impact and risk levels.',
    }),
    content: {
      en: {
        conceptSummary: 'Leadership aligns people around transparent trade-offs, raises risks early with options, and grows teammates through clear delegation.',
        workedExample: 'Choosing Option A protects core reliability while communicating the postponed scope clearly to stakeholders.',
        commonMistakes: ['Making promises without checking team capacity.', 'Micromanaging instead of setting clear outcomes and checkpoints.'],
        steps: ['Map the real options and downside risks.', 'Pick the option protecting the core mission and team trust.', 'Share the rationale and next checkpoint transparently.'],
        practiceHint: 'Raise a risk early WITH two proposed options, not just a problem.',
        understandingCheck: 'Why is early risk escalation stronger than waiting until deadline day?',
        followUpSuggestions: ['Strategic prioritization', 'Delegating without micromanaging', 'Show another example'],
      },
      ta: {
        conceptSummary: 'தலைமைத்துவம் என்பது சமரசங்களை (trade-offs) வெளிப்படையாகப் பகிர்ந்து, அபாயங்களை முன்கூட்டியே தெரிவித்து, குழுவை வளர்ப்பது.',
        workedExample: 'Option A முக்கியத் தரத்தைப் பாதுகாத்து, தள்ளிப்போன பகுதியைத் தெளிவாகத் தெரிவிக்கிறது.',
        commonMistakes: ['குழுவின் திறனைப் பார்க்காமல் வாக்குறுதி கொடுப்பது.', 'எல்லாவற்றையும் தானே செய்வது (micromanagement).'],
        steps: ['இருக்கும் வழிகளையும் அபாயங்களையும் எழுதுங்கள்.', 'முக்கிய இலக்கை பாதுகாக்கும் முடிவைத் தேர்ந்தெடுங்கள்.', 'காரணத்தையும் அடுத்த சோதனை நேரத்தையும் பகிருங்கள்.'],
        practiceHint: 'பிரச்சினையோடு 2 தீர்வு வழிகளையும் முன்கூட்டியே கூறுங்கள்.',
        understandingCheck: 'கெடு தேதிக்கு முன்பே risk சொல்வது ஏன் சிறந்தது?',
        followUpSuggestions: ['முன்னுரிமை திட்டமிடல்', 'Delegation உதாரணம்', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Leadership na trade-offs transparent-aa share panni, risks early-aa raise panni, team-ai grow panradhu.',
        workedExample: 'Option A core quality save pannudhu & scope delay clear-aa communicate pannudhu.',
        commonMistakes: ['Capacity check pannaama promise panradhu.', 'Delegate pannaama ellam thaane panradhu.'],
        steps: ['Options and risks compare pannunga.', 'Core mission protect panra decision edunga.', 'Stakeholders kitta clear rationale share pannunga.'],
        practiceHint: 'Risk raise pannumbodhu 2 solutions koodave kudunga.',
        understandingCheck: 'Deadline day munnaadiye risk escalate panradhu yen better?',
        followUpSuggestions: ['Prioritization tips', 'Delegation example kudu', 'Easy-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-strategic-prioritization',
    skillSlug: 'strategic-prioritization',
    skillName: 'Strategic Prioritization',
    title: 'Impact vs. Urgency & Critical Path',
    difficulty: 'medium',
    keywords: ['priority', 'prioritize', 'prioritization', 'urgent', 'impact', 'dependency', 'critical path', 'முன்னுரிமை'],
    buildVisual: () => ({
      type: 'team-board',
      data: {
        title: 'Task Impact & Dependency Board',
        deadlineLabel: 'Next 48 Hours',
        members: [
          { name: 'Billing Fix', role: 'Critical Impact', workloadPct: 80, task: 'Stops failed invoices today', status: 'blocked' },
          { name: 'UI Color Tweak', role: 'Low Impact', workloadPct: 15, task: 'Cosmetic label', status: 'available' },
          { name: 'Deck Review', role: 'Medium Impact', workloadPct: 45, task: 'Needed Friday', status: 'on-track' },
        ],
      },
      accessibleDescription: 'Priority board contrasting a blocking high-impact billing fix, medium deck review, and low-impact tweak.',
    }),
    content: {
      en: {
        conceptSummary: 'Prioritize by real consequence (impact × dependency), not by whoever pings loudest.',
        workedExample: 'Tackling Billing Fix before UI Color Tweak prevents revenue loss and unblocks teammates right away.',
        commonMistakes: ['Grabbing tiny quick tasks first just to check boxes ("urgency bias").', 'Ignoring a prerequisite task that blocks two downstream teammates.'],
        steps: ['Identify tasks blocking users or teammates today.', 'Score remaining work by impact and deadline firmness.', 'Communicate the proposed order and ETA clearly.'],
        practiceHint: 'Ask: "What breaks if this slips by 24 hours?"',
        understandingCheck: 'Which comes first: a 10-minute cosmetic tweak or a blocker stopping billing?',
        followUpSuggestions: ['Time management tips', 'Negotiating competing deadlines', 'Show another example'],
      },
      ta: {
        conceptSummary: 'யார் வேகமாகக் கேட்கிறார்கள் என்பதை விட, அதிகத் தாக்கமும் மற்றவர்களைத் தடுக்கும் தன்மையும் கொண்ட பணிக்கே முன்னுரிமை தர வேண்டும்.',
        workedExample: 'சிறிய நிற மாற்றத்தை விட Billing Fix முக்கியம்.',
        commonMistakes: ['எளிதான சிறிய வேலைகளை முதலில் எடுத்துக் கொள்வது.', 'மற்றவர்களைத் தடுக்கும் பணியைத் தாமதப்படுத்துவது.'],
        steps: ['இன்று பயனர்களை அல்லது குழுவைத் தடுக்கும் பணியைத் தேர்ந்தெடுக்கவும்.', 'தாக்கம் மற்றும் கெடு தேதியின்படி வரிசைப்படுத்தவும்.', 'வரிசையையும் நேரத்தையும் தெரிவிக்கவும்.'],
        practiceHint: '"இது 24 மணிநேரம் தாமதமானால் என்ன பாதிப்பு?" எனக் கேளுங்கள்.',
        understandingCheck: 'எது முதலில்: சிறிய நிற மாற்றமா அல்லது Billing Fix-ஆ?',
        followUpSuggestions: ['நேர மேலாண்மை', 'இரு கெடு தேதிகளை சமாளிப்பது', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Loudest request illa — impact & dependency base panni tasks prioritize pannunga.',
        workedExample: 'UI tweak vida Billing Fix first finish panna big impact save aagum.',
        commonMistakes: ['Quick easy tasks first grabbing (urgency bias).', 'Downstream blockers delay panradhu.'],
        steps: ['Users or teammates-ai block panra tasks first edunga.', 'Impact & deadline firmness compare pannunga.', 'Proposed order + ETA share pannunga.'],
        practiceHint: '24 hrs slip aana enna break aagum nu check pannunga.',
        understandingCheck: 'Cosmetic tweak first aa illa Billing blocker first aa?',
        followUpSuggestions: ['Time blocking guide', 'Innoru priority example', 'Easy-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-time-management',
    skillSlug: 'time-management',
    skillName: 'Time Management',
    title: 'Time-Blocking & Effort Buffering',
    difficulty: 'easy',
    keywords: ['time', 'schedule', 'deadline', 'time management', 'focus', 'pomodoro', 'நேர'],
    buildVisual: () => ({
      type: 'timeline',
      data: {
        title: '4-Hour Deep Focus Plan',
        horizonLabel: 'Today · 4 hrs',
        items: [
          { label: 'Core Deliverable', window: 'Hr 1–2', priority: 'high', startPct: 0, spanPct: 45 },
          { label: 'Buffer & Team Check', window: 'Hr 2.5', priority: 'medium', startPct: 50, spanPct: 20 },
          { label: 'Messages & Admin', window: 'Hr 3.5–4', priority: 'low', startPct: 75, spanPct: 25 },
        ],
      },
      accessibleDescription: 'Four-hour timeline allocating core work first, buffer second, and admin last.',
    }),
    content: {
      en: {
        conceptSummary: 'Protect uninterrupted focus blocks for high-impact work first, add a small buffer for surprises, and batch minor admin tasks later.',
        workedExample: 'Two focused hours on the core deliverable beats four fragmented hours switching between chat and emails.',
        commonMistakes: ['Filling 100% of the schedule with zero buffer.', 'Answering low-priority notifications every five minutes.'],
        steps: ['Choose 1–2 must-finish outcomes today.', 'Block uninterrupted calendar time before meetings take over.', 'Add a 20% buffer for unexpected issues.'],
        practiceHint: 'Batch messages into two short check-in windows instead of constant alerts.',
        understandingCheck: 'Why should you add a buffer block to a tight schedule?',
        followUpSuggestions: ['Prioritizing tasks', 'Handling study distractions', 'Show another example'],
      },
      ta: {
        conceptSummary: 'முக்கிய வேலைகளுக்குக் கவனச் சிதறல் இல்லாத நேரத் தொகுப்பை (time-block) முதலில் ஒதுக்கி, சிறிய buffer நேரமும் சேருங்கள்.',
        workedExample: 'அடிக்கடி chat பார்ப்பதை விட 2 மணி நேர முழு கவனம் அதிகப் பலன் தரும்.',
        commonMistakes: ['100% நேரத்தையும் நிரப்பி buffer விடாமல் இருப்பது.', 'சிறிய அறிவிப்புகளுக்கு 5 நிமிடத்திற்கு ஒருமுறை பதில் சொல்வது.'],
        steps: ['இன்றைய 1–2 முக்கிய இலக்குகளைத் தேர்ந்தெடுக்கவும்.', 'தொடர்ச்சியான நேரத் தொகுப்பை ஒதுக்கவும்.', 'எதிர்பாராத தாமதங்களுக்கு 20% buffer சேர்க்கவும்.'],
        practiceHint: 'செய்திகளை ஒரே நேரத்தில் குழுவாகப் (batch) பாருங்கள்.',
        understandingCheck: 'நெருக்கடியான அட்டவணையில் buffer நேரம் ஏன் தேவை?',
        followUpSuggestions: ['முன்னுரிமை உத்திகள்', 'கவனச் சிதறலை குறைப்பது', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'High-impact work-ku distraction-free time block first podunga, surprise delays-ku buffer vechukkonga.',
        workedExample: 'Fragmented 4 hours vida focused 2 hours Romba effective.',
        commonMistakes: ['Zero buffer vechu 100% schedule pack panradhu.', 'Every 5 min notifications check panradhu.'],
        steps: ['Today 1–2 must-finish goals select pannunga.', 'Deep focus block reserve pannunga.', '20% buffer add panni admin batch pannunga.'],
        practiceHint: 'Messages-ai day-la 2 short slots-la batch check pannunga.',
        understandingCheck: 'Tight schedule-la buffer slot yen important?',
        followUpSuggestions: ['Prioritization tips', 'Focus tips', 'Simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-problem-solving',
    skillSlug: 'problem-solving',
    skillName: 'Problem Solving',
    title: 'Root Cause vs. Symptom Triage',
    difficulty: 'medium',
    keywords: ['problem', 'solve', 'root cause', 'triage', 'symptom', 'mitigate', 'தீர்வு'],
    buildVisual: () => ({
      type: 'relationship',
      data: {
        title: 'Tracing Symptom to Root Cause',
        nodes: [
          { id: 'sym', label: 'Symptom: Slow checkout', role: 'outcome' },
          { id: 'mid', label: 'Clue: Spikes at 6 PM', role: 'factor' },
          { id: 'root', label: 'Root Cause: Unindexed query', role: 'premise' },
        ],
        edges: [
          { from: 'root', to: 'mid', label: 'triggers under load', kind: 'implies' },
          { from: 'mid', to: 'sym', label: 'causes', kind: 'implies' },
        ],
      },
      accessibleDescription: 'Causal chain linking unindexed query root cause to 6 PM spikes and slow checkout symptom.',
    }),
    content: {
      en: {
        conceptSummary: 'Fix root causes, not surface symptoms. Gather evidence on WHEN and WHERE a problem occurs before applying a permanent fix.',
        workedExample: 'Restarting a slow server hides the issue briefly; finding the unindexed query solves the 6 PM spike permanently.',
        commonMistakes: ['Jumping straight to the first familiar patch without testing clues.', 'Treating a single restart as a permanent fix.'],
        steps: ['Describe the observable symptom cleanly.', 'Ask what changed and when the issue spikes.', 'Test the most likely root cause with a small reversible check.'],
        practiceHint: 'Use a quick safe mitigation if users are blocked, THEN investigate the root cause.',
        understandingCheck: 'Is restarting a crashing app a symptom mitigation or a root-cause fix?',
        followUpSuggestions: ['Interview walkthrough stages', 'Weighing trade-offs', 'Show another example'],
      },
      ta: {
        conceptSummary: 'மேலோட்டமான அறிகுறிக்குப் (symptom) பதில் அடிப்படைக் காரணத்தை (root cause) கண்டறிந்து சரிசெய்ய வேண்டும்.',
        workedExample: 'Server-ஐ restart செய்வது தற்காலிகமே; slow query-ஐ சரிசெய்வதே நிரந்தரத் தீர்வு.',
        commonMistakes: ['ஆதாரம் பார்க்காமல் அவசரமாகத் திருத்துவது.', 'தற்காலிக restart-ஐ நிரந்தரத் தீர்வாக நினைப்பது.'],
        steps: ['சரியான அறிகுறியை எழுதுங்கள்.', 'எப்போது, எங்கே ஏற்படுகிறது எனச் சரிபார்க்கவும்.', 'சிறிய சோதனை மூலம் அடிப்படைக் காரணத்தை உறுதிப்படுத்தவும்.'],
        practiceHint: 'பயனர்கள் பாதிக்கப்பட்டால் முதலில் பாதுகாப்பான தற்காலிகத் தீர்வு, பிறகு நிரந்தரத் தீர்வு.',
        understandingCheck: 'App-ஐ restart செய்வது தற்காலிகத் தடுப்பா அல்லது அடிப்படைத் தீர்வா?',
        followUpSuggestions: ['Trade-off பகுப்பாய்வு', 'வேறு உதாரணம் தாருங்கள்', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Surface symptom illa, root cause-ai fix pannunga. First WHEN & WHERE evidence collect pannunga.',
        workedExample: 'Restart temporary mitigation dhaan; unindexed query fix panradhe permanent solution.',
        commonMistakes: ['Clues test pannaama jump-to-fix panradhu.', 'Restart-ai permanent fix nu assume panradhu.'],
        steps: ['Observable symptom note pannunga.', 'When & where spike aagudhu check pannunga.', 'Small safe check moolama root cause verify pannunga.'],
        practiceHint: 'First safe mitigation, then deep root-cause fix.',
        understandingCheck: 'App restart panradhu mitigation aa illa root-cause fix aa?',
        followUpSuggestions: ['Interview walkthroughs', 'Trade-off example', 'Simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-interview-walkthroughs',
    skillSlug: 'interview-problem-walkthroughs',
    skillName: 'Interview & Problem Walkthroughs',
    title: 'Structured Investigation Walkthrough',
    difficulty: 'medium',
    keywords: ['interview', 'walkthrough', 'traffic drop', 'debug', 'narration', 'clarify', 'நேர்காணல்'],
    buildVisual: () => ({
      type: 'sequence',
      data: {
        caption: '4-Stage Investigation Walkthrough Framework',
        category: 'mixed',
        items: [
          { label: '1. Clarify Scope', shape: 'square', color: '#22d3ee' },
          { label: '2. Gather Data', shape: 'circle', color: '#38bdf8' },
          { label: '3. Test Hypotheses', shape: 'diamond', color: '#a855f7' },
          { label: '4. Verify Fix', shape: 'hexagon', color: '#34d399' },
        ],
      },
      accessibleDescription: 'Four investigation stages: Clarify Scope, Gather Data, Test Hypotheses, and Verify Fix.',
    }),
    content: {
      en: {
        conceptSummary: 'Interviewers evaluate how clearly you structure uncertainty: clarify scope first, inspect data, test hypotheses, and explain trade-offs calmly.',
        workedExample: 'For a sudden website traffic drop, ask "When did it start, and which pages/devices dropped?" before guessing server or SEO fixes.',
        commonMistakes: ['Jumping straight into coding or solutions without clarifying constraints.', 'Staying silent instead of narrating your reasoning clearly.'],
        steps: ['Clarify goal, timeline, and affected users.', 'Narrow down signals using data/metrics.', 'Test top hypotheses one at a time.', 'Summarize the fix, edge cases, and measurable result.'],
        practiceHint: 'End walkthroughs by stating how you would verify the fix worked.',
        understandingCheck: 'What is the strongest first step when asked about a sudden traffic drop?',
        followUpSuggestions: ['Explain STAR impact stories', 'How to narrate trade-offs', 'Show another example'],
      },
      ta: {
        conceptSummary: 'நேர்காணலில் விடையை விட, சிக்கலை எப்படித் தெளிவாகப் பிரித்துச் சிந்திக்கிறீர்கள் என்பதையே கவனிக்கிறார்கள்.',
        workedExample: 'Website traffic திடீரெனக் குறைந்தால், "எப்போது குறைந்தது, எந்தப் பக்கங்களில்?" என முதலில் கேளுங்கள்.',
        commonMistakes: ['நிபந்தனைகளைக் கேட்காமல் உடனே தீர்வு சொல்வது.', 'சிந்தனையை வெளியே சொல்லாமல் அமைதியாக இருப்பது.'],
        steps: ['நேரம், இலக்கு, பாதிப்பைத் தெளிவுபடுத்துங்கள்.', 'தரவு மூலம் பகுதியைச் சுருக்குங்கள்.', 'முக்கியக் காரணங்களை ஒவ்வொன்றாகச் சோதிக்கவும்.', 'தீர்வும் சரிபார்ப்பு முறையும் சொல்லுங்கள்.'],
        practiceHint: 'தீர்வை எப்படிச் சரிபார்ப்பீர்கள் என்பதை எப்போதும் இறுதியில் கூறுங்கள்.',
        understandingCheck: 'Traffic குறைந்தால் முதலில் கேட்க வேண்டிய சிறந்த கேள்வி என்ன?',
        followUpSuggestions: ['STAR முறை உதாரணம்', 'Trade-off விளக்குவது எப்படி?', 'எளிமையாக விளக்குங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Interviews-la structured thinking mukkiyam: clarify scope → gather data → test hypotheses → verify fix.',
        workedExample: 'Traffic drop ketta, immediate guess pannaama "Eppo start aachu? Endha pages?" nu clarify pannunga.',
        commonMistakes: ['Scope kekkaama solution jump panradhu.', 'Reasoning narrate pannaama silent-aa irukkardhu.'],
        steps: ['Goal & affected users clarify pannunga.', 'Data/metrics vechu narrow down pannunga.', 'Top hypotheses one by one test pannunga.', 'Fix & verification method summarize pannunga.'],
        practiceHint: 'Always epdi fix verify pannuveenga nu end-la sollunga.',
        understandingCheck: 'Traffic drop scenario-la strongest first step enna?',
        followUpSuggestions: ['STAR story format', 'Trade-offs narrate panradhu', 'Simple-aa sollunga'],
      },
    },
  },
  {
    id: 'lesson-business-budget',
    skillSlug: 'business-analytics',
    skillName: 'Business Analytics',
    title: 'Budget Trade-offs & ROI Comparison',
    difficulty: 'medium',
    keywords: ['business', 'roi', 'cost', 'revenue', 'case study', 'profit', 'வணிகம்'],
    buildVisual: () => ({
      type: 'budget',
      data: {
        totalLabel: 'Quarterly Budget = 10,000 units',
        totalValue: 10000,
        unit: 'units',
        segments: [
          { label: 'Core Product (50%)', amountLabel: '5,000 units', value: 5000, percent: 50, color: '#22d3ee' },
          { label: 'Customer Support (30%)', amountLabel: '3,000 units', value: 3000, percent: 30, color: '#34d399' },
          { label: 'Experiment Pool (20%)', amountLabel: '2,000 units', value: 2000, percent: 20, color: '#a855f7' },
        ],
        note: 'Compare net gain divided by cost before funding experiments.',
      },
      accessibleDescription: 'Quarterly business budget split into 50% core product, 30% support, and 20% experiment pool.',
    }),
    content: {
      en: {
        conceptSummary: 'Business decisions weigh expected return, risk, and opportunity cost across scarce budget allocations.',
        workedExample: 'Investing 2,000 units for an expected 3,000 gain yields +1,000 net return (50% ROI).',
        commonMistakes: ['Comparing revenue alone without subtracting cost.', 'Putting 100% of budget into one untested bet.'],
        steps: ['List fixed commitments vs flexible budget.', 'Compute expected net benefit (`gain − cost`).', 'Keep a reserve pool for experiments and risk.'],
        practiceHint: 'Always mention opportunity cost — what else the same budget could fund.',
        understandingCheck: 'If an initiative costs 2,000 units and returns 2,600 units, what is the net gain?',
        followUpSuggestions: ['Explain percentages', 'Prioritizing projects', 'Show another case study'],
      },
      ta: {
        conceptSummary: 'வணிக முடிவுகள் வருமானம் மட்டுமின்றி, செலவு, அபாயம், மற்றும் மாற்று வாய்ப்பையும் (opportunity cost) ஒப்பிடுகின்றன.',
        workedExample: '2,000 செலவில் 3,000 வருமானம் வந்தால், நிகர லாபம் 1,000 (50% ROI).',
        commonMistakes: ['செலவைக் கழிக்காமல் வருமானத்தை மட்டும் பார்ப்பது.', 'சோதிக்காத ஒரு திட்டத்தில் முழுப் பணத்தையும் போடுவது.'],
        steps: ['நிலையான செலவுகளையும் நெகிழ்வுப் பணத்தையும் பிரியுங்கள்.', 'நிகர லாபத்தைக் (`gain − cost`) கணக்கிடுங்கள்.', 'சோதனைகளுக்கு ஒரு சிறிய பகுதியை ஒதுக்குங்கள்.'],
        practiceHint: 'அதே பணத்தில் செய்யக்கூடிய மற்ற சிறந்த வாய்ப்பையும் கவனியுங்கள்.',
        understandingCheck: '2,000 செலவு செய்து 2,600 கிடைத்தால் நிகர லாபம் என்ன?',
        followUpSuggestions: ['சதவீதம் விளக்குங்கள்', 'முன்னுரிமை திட்டமிடல்', 'வேறு உதாரணம் தாருங்கள்'],
      },
      tanglish: {
        conceptSummary: 'Business decisions-la revenue mattum illa, cost, risk & opportunity cost compare pannanum.',
        workedExample: '2,000 cost → 3,000 return na net gain = +1,000 (50% ROI).',
        commonMistakes: ['Cost subtract pannaama revenue mattum paakkardhu.', 'Untested idea-la full budget podradhu.'],
        steps: ['Fixed vs flexible budget separate pannunga.', 'Net benefit (`gain − cost`) calculate pannunga.', 'Small pool experiments-ku save pannunga.'],
        practiceHint: 'Opportunity cost (adhe budget-la vera enna panna mudiyum) yosikkanum.',
        understandingCheck: 'Cost 2,000 and return 2,600 na net gain evlo?',
        followUpSuggestions: ['Percentages example', 'Prioritization tips', 'Simple-aa sollunga'],
      },
    },
  },
];

export function getLessonsForSkill(skillSlug: string): GuidedLesson[] {
  return GUIDED_LESSONS.filter((l) => l.skillSlug === skillSlug);
}

export function findBestGuidedLesson(skillSlug: string, query: string): GuidedLesson | null {
  const q = query.trim().toLowerCase();
  if (!q) {
    return GUIDED_LESSONS.find((l) => l.skillSlug === skillSlug) ?? null;
  }

  let best: { lesson: GuidedLesson; score: number } | null = null;
  for (const lesson of GUIDED_LESSONS) {
    let score = 0;
    if (lesson.skillSlug === skillSlug && q.length < 40) score += 1;
    for (const kw of lesson.keywords) {
      if (q.includes(kw.toLowerCase())) score += 4;
    }
    if (q.includes(lesson.skillName.toLowerCase())) score += 3;
    if (score > 0 && (!best || score > best.score)) {
      best = { lesson, score };
    }
  }
  return best?.lesson ?? null;
}

export function buildUnsupportedTopicReply(query: string, lang: LessonLang) {
  const related = GUIDED_LESSONS.slice(0, 4).map((l) => `${l.skillName} (${l.title})`);
  const reply =
    lang === 'ta'
      ? `"${query}" என்ற தலைப்பிற்குத் தற்போது built-in Guided Lesson இல்லை. நான் அதைத் தெரிந்ததாக நடிக்க மாட்டேன். கிடைக்கும் தொடர்புடைய பாடங்களைக் கீழே பாருங்கள்:`
      : lang === 'tanglish'
      ? `"${query}" topic-ku ippo built-in Guided Lesson illa — naan fake explanation kudukka maaten. Available lessons-la onna choose pannalam:`
      : `I do not have a built-in Guided Lesson for "${query}" yet, and I will not invent an unverified lesson. Here are related available lessons you can explore right now:`;

  return {
    reply,
    steps: related,
    followUpSuggestions: ['Explain Python loops', 'Explain SQL joins in Tamil', 'Teach me percentages', 'Explain active listening'],
  };
}
