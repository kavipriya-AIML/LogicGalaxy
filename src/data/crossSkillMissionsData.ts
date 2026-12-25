import type { InteractiveDiagramType } from '../components/diagrams/InteractiveDiagramEngine';

export interface CrossSkillStep {
  id: string;
  skillSlug: string;
  skillLabel: string;
  prompt: string;
  kind: 'choice' | 'text';
  options?: string[];
  correctOption?: string;
  rubricKeywords?: string[];
  feedback: string;
}

export interface CrossSkillMission {
  id: string;
  title: string;
  skills: string[];
  summary: string;
  datasetSummary: string;
  diagramType: InteractiveDiagramType;
  accessibleDescription: string;
  steps: CrossSkillStep[];
  scoringCriteria: string[];
}

export const CROSS_SKILL_MISSIONS: CrossSkillMission[] = [
  {
    id: 'csm-business-decision',
    title: 'Business Decision Mission',
    skills: ['business-analytics', 'quantitative-aptitude', 'communication'],
    summary:
      'A local store doubled order volume during a promotion, yet profit dropped. Interpret the data, compute the percentage, diagnose the issue, choose an action, and write a concise summary.',
    datasetSummary:
      'Last month: 400 orders × $100 (5% off) = $38,000 revenue; costs $22,000 + $10,000 fixed = $32,000 → $6,000 profit.\nThis month: 800 orders × $100 (35% off) = $52,000 revenue; costs $44,000 + $10,000 fixed = $54,000 → -$2,000 loss.',
    diagramType: 'business-profit',
    accessibleDescription: 'Interactive profit simulator comparing revenue and costs before and after a 35% discount.',
    scoringCriteria: [
      'Accurate percentage/margin calculation',
      'Identifies discount-driven margin erosion',
      'Clear stakeholder explanation naming metric and action',
    ],
    steps: [
      {
        id: 'bd-1',
        skillSlug: 'quantitative-aptitude',
        skillLabel: 'Quantitative Aptitude',
        prompt: '1. Revenue rose from $38,000 to $52,000. Approximately what percentage increase is revenue?',
        kind: 'choice',
        options: ['~26.9%', '~36.8%', '~50.0%', '~14.0%'],
        correctOption: '~36.8%',
        feedback: '($52,000 − $38,000) / $38,000 = 14,000 / 38,000 ≈ 36.8%.',
      },
      {
        id: 'bd-2',
        skillSlug: 'business-analytics',
        skillLabel: 'Business Analytics',
        prompt: '2. Why did net profit swing from +$6,000 to -$2,000 despite higher revenue?',
        kind: 'choice',
        options: [
          'The 35% discount cut unit margin from $40 to $10, so variable costs rose faster than effective revenue',
          'Higher order volume always causes a loss',
          'Fixed costs must have disappeared',
        ],
        correctOption:
          'The 35% discount cut unit margin from $40 to $10, so variable costs rose faster than effective revenue',
        feedback: 'Effective price fell to $65 against $55 unit cost, leaving only $10/order to cover $10,000 fixed expenses.',
      },
      {
        id: 'bd-3',
        skillSlug: 'business-analytics',
        skillLabel: 'Business Analytics',
        prompt: '3. Which corrective action best restores profitability while keeping loyal buyers?',
        kind: 'choice',
        options: [
          'Cap discounts at 15% and bundle higher-margin items',
          'Raise discount to 50% to chase volume',
          'Stop tracking unit costs completely',
        ],
        correctOption: 'Cap discounts at 15% and bundle higher-margin items',
        feedback: 'At 15% off, effective price is $85 ($30 margin/unit), protecting profit without canceling growth.',
      },
      {
        id: 'bd-4',
        skillSlug: 'communication',
        skillLabel: 'Communication',
        prompt: '4. Write a 1–2 sentence executive update stating the problem, cause, and recommended action.',
        kind: 'text',
        rubricKeywords: ['discount', 'margin', 'profit', '15', 'cost', 'cap', 'price'],
        feedback: 'Strong updates mention the profit drop, link it to discounting/margin erosion, and propose a measurable next step.',
      },
    ],
  },
  {
    id: 'csm-warehouse-loop',
    title: 'Warehouse Loop Router',
    skills: ['python', 'logical-reasoning'],
    summary: 'Combine Python loop logic with constraint ordering to schedule fragile warehouse deliveries safely.',
    datasetSummary: 'Packages: A (heavy), B (fragile), C (light). Rules: A before C; B must never be placed under A.',
    diagramType: 'python-loop',
    accessibleDescription: 'Python loop step visualizer paired with delivery ordering rules.',
    scoringCriteria: ['Valid constraint ordering', 'Loop handles conditional skipping safely'],
    steps: [
      {
        id: 'wl-1',
        skillSlug: 'logical-reasoning',
        skillLabel: 'Logical Reasoning',
        prompt: '1. Which loading order places A before C while keeping B on top (after A)?',
        kind: 'choice',
        options: ['A → C → B', 'B → A → C', 'C → A → B'],
        correctOption: 'A → C → B',
        feedback: 'A precedes C and fragile B loads last on top.',
      },
      {
        id: 'wl-2',
        skillSlug: 'python',
        skillLabel: 'Python',
        prompt: '2. In Python, which line inside a loop skips packages tagged "HOLD" without ending the loop?',
        kind: 'choice',
        options: ['if status == "HOLD": continue', 'if status == "HOLD": break', 'if status == "HOLD": return'],
        correctOption: 'if status == "HOLD": continue',
        feedback: 'continue skips only the current iteration; break terminates the loop.',
      },
    ],
  },
  {
    id: 'csm-checkout-triage',
    title: 'Checkout Bug Triage',
    skills: ['javascript', 'problem-solving'],
    summary: 'Diagnose a production JavaScript UI freeze by combining async reasoning with root-cause triage.',
    datasetSummary: 'Error logs show NaN totals when price is null and slow main-thread rendering during API fetch.',
    diagramType: 'js-async',
    accessibleDescription: 'Async event loop timeline paired with checkout bug symptoms.',
    scoringCriteria: ['Identifies safe nullish handling', 'Applies evidence-first root-cause step'],
    steps: [
      {
        id: 'ct-1',
        skillSlug: 'javascript',
        skillLabel: 'JavaScript',
        prompt: '1. Which expression defaults a missing discount (null/undefined) safely to 0 without overwriting valid 0?',
        kind: 'choice',
        options: ['discount ?? 0', 'discount || 10', 'discount == null && 0'],
        correctOption: 'discount ?? 0',
        feedback: 'Nullish coalescing (??) falls back only for null or undefined.',
      },
      {
        id: 'ct-2',
        skillSlug: 'problem-solving',
        skillLabel: 'Problem Solving',
        prompt: '2. Users report the pay button freezes for 4 seconds. What is the smartest first diagnostic action?',
        kind: 'choice',
        options: [
          'Check browser DevTools Performance/Network trace to separate main-thread blocking from API wait',
          'Add random setTimeout calls everywhere',
          'Change button color immediately',
        ],
        correctOption:
          'Check browser DevTools Performance/Network trace to separate main-thread blocking from API wait',
        feedback: 'Measure first so the fix targets the true bottleneck.',
      },
    ],
  },
  {
    id: 'csm-churn-audit',
    title: 'Churn Cohort Audit',
    skills: ['sql', 'business-analytics'],
    summary: 'Query inactive accounts accurately with SQL and translate findings into a retention recommendation.',
    datasetSummary: 'users(id, signup_date) | sessions(id, user_id, last_seen)',
    diagramType: 'sql-join-group',
    accessibleDescription: 'SQL LEFT JOIN and GROUP BY explorer applied to customer retention.',
    scoringCriteria: ['Preserves inactive users with LEFT JOIN', 'Prioritizes retention metric appropriately'],
    steps: [
      {
        id: 'ca-1',
        skillSlug: 'sql',
        skillLabel: 'SQL',
        prompt: '1. Which join preserves users who never logged in after signup?',
        kind: 'choice',
        options: ['LEFT JOIN sessions ON users.id = sessions.user_id', 'INNER JOIN sessions ON users.id = sessions.user_id'],
        correctOption: 'LEFT JOIN sessions ON users.id = sessions.user_id',
        feedback: 'LEFT JOIN retains zero-session accounts with NULL session fields.',
      },
      {
        id: 'ca-2',
        skillSlug: 'business-analytics',
        skillLabel: 'Business Analytics',
        prompt: '2. If 40% of new users drop before day 2, what should the team investigate first?',
        kind: 'choice',
        options: [
          'Onboarding friction during first-session setup',
          'Year-end enterprise renewal pricing',
          'Color palette on the footer',
        ],
        correctOption: 'Onboarding friction during first-session setup',
        feedback: 'Day-1 drop-off almost always points to activation or onboarding barriers.',
      },
    ],
  },
  {
    id: 'csm-exec-alignment',
    title: 'Executive Launch Alignment',
    skills: ['communication', 'leadership'],
    summary: 'Align conflicting stakeholder deadlines calmly using clear written updates and risk-based prioritization.',
    datasetSummary: 'Launch date: Friday | Login reliability: 92% | Requested extra feature: 3 days dev time.',
    diagramType: 'leadership-allocation',
    accessibleDescription: 'Capacity trade-off visualizer paired with stakeholder communication.',
    scoringCriteria: ['Protects core launch stability', 'Transparent trade-off communication'],
    steps: [
      {
        id: 'ea-1',
        skillSlug: 'leadership',
        skillLabel: 'Leadership',
        prompt: '1. What is the strongest launch recommendation?',
        kind: 'choice',
        options: [
          'Stabilize login first and propose the extra feature for release +1 week',
          'Commit silently to shipping everything on Friday',
          'Cancel the pilot indefinitely',
        ],
        correctOption: 'Stabilize login first and propose the extra feature for release +1 week',
        feedback: 'Transparent sequencing protects trust and user access.',
      },
      {
        id: 'ea-2',
        skillSlug: 'communication',
        skillLabel: 'Communication',
        prompt: '2. Draft a concise 1-sentence alignment message offering the trade-off clearly.',
        kind: 'text',
        rubricKeywords: ['login', 'friday', 'next', 'week', 'risk', 'option', 'stabilize', 'trust'],
        feedback: 'Good alignment messages frame concrete options, risk impact, and a clear next date.',
      },
    ],
  },
  {
    id: 'csm-sprint-conflict',
    title: 'Sprint Conflict Resolution',
    skills: ['teamwork', 'problem-solving'],
    summary: 'Turn a heated design-vs-engineering disagreement into a measurable shared experiment.',
    datasetSummary: 'Design wants rich animations; Engineering warns mobile frame drops on older phones.',
    diagramType: 'communication-flow',
    accessibleDescription: 'Constructive response comparison for cross-functional conflict.',
    scoringCriteria: ['Balances user experience and device constraints', 'Uses collaborative conflict resolution'],
    steps: [
      {
        id: 'sc-1',
        skillSlug: 'teamwork',
        skillLabel: 'Teamwork',
        prompt: '1. Which response keeps both teammates engaged toward the shared goal?',
        kind: 'choice',
        options: [
          '“Let’s keep the signature animation on capable devices and offer reduced motion on low-end phones, then test both.”',
          '“Stop arguing and just delete all animations.”',
          '“Let engineering decide without inviting design.”',
        ],
        correctOption:
          '“Let’s keep the signature animation on capable devices and offer reduced motion on low-end phones, then test both.”',
        feedback: 'Reframing friction into a shared quality check preserves ownership and quality.',
      },
      {
        id: 'sc-2',
        skillSlug: 'problem-solving',
        skillLabel: 'Problem Solving',
        prompt: '2. How can you verify whether the compromise succeeds?',
        kind: 'choice',
        options: [
          'Measure frame rate on a budget mobile device and collect quick usability feedback',
          'Rely only on desktop screenshots',
          'Ship without testing reduced-motion toggle',
        ],
        correctOption: 'Measure frame rate on a budget mobile device and collect quick usability feedback',
        feedback: 'Testing on the constrained target environment gives objective evidence.',
      },
    ],
  },
];
