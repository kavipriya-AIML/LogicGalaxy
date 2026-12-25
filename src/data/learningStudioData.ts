import type { InteractiveDiagramType } from '../components/diagrams/InteractiveDiagramEngine';

export interface StudioLesson {
  id: string;
  skillSlug: string;
  skillName: string;
  conceptSlug: string;
  title: string;
  diagramType: InteractiveDiagramType;
  accessibleDescription: string;
  simpleExplanation: string;
  tryItPrompt: string;
  realWorldApplication: string;
  checkQuestion: {
    prompt: string;
    options: string[];
    correctOption: string;
    explanation: string;
  };
}

export const LEARNING_STUDIO_LESSONS: StudioLesson[] = [
  {
    id: 'studio-python-loops',
    skillSlug: 'python',
    skillName: 'Python',
    conceptSlug: 'loops',
    title: 'Accumulating Totals with Python Loops',
    diagramType: 'python-loop',
    accessibleDescription:
      'Step-by-step Python for-loop multiplying each index i by a bonus multiplier and adding it to total.',
    simpleExplanation:
      'A Python for-loop visits each value in a sequence one by one. By keeping an accumulator variable like total = 0 outside the loop and updating it inside, you can summarize hundreds of records reliably without repeating code.',
    tryItPrompt:
      'Set Loop count to 5 and Bonus multiplier to 10. Step through each iteration and watch total increase by 10, 20, 30, 40, and 50.',
    realWorldApplication:
      'Processing daily sales totals, summing student marks, aggregating sensor alerts, or checking inventory thresholds across rows.',
    checkQuestion: {
      prompt: 'With total = 0 and for i in range(1, 5): total = total + i * 10, what is printed at the end?',
      options: ['40', '50', '100', '150'],
      correctOption: '100',
      explanation: 'range(1, 5) produces 1, 2, 3, 4. Multiplying by 10 gives 10 + 20 + 30 + 40 = 100.',
    },
  },
  {
    id: 'studio-js-arrays-objects',
    skillSlug: 'javascript',
    skillName: 'JavaScript',
    conceptSlug: 'arrays',
    title: 'Arrays vs Objects & Live Filtering',
    diagramType: 'js-array-object',
    accessibleDescription:
      'Interactive comparison showing ordered numeric indexing in arrays alongside key-value property lookup in objects.',
    simpleExplanation:
      'Use an Array when order matters and you want to transform or filter lists (map, filter, reduce). Use an Object when you want named properties accessed directly by key (like learner.score).',
    tryItPrompt:
      'Click any array box to increase its value by +5, then drag the filter threshold slider to see which elements survive.',
    realWorldApplication:
      'Filtering shopping cart items above a discount threshold while storing each customer profile as a keyed object.',
    checkQuestion: {
      prompt: 'Which expression safely keeps only numbers >= 15 from [12, 25, 8, 40]?',
      options: [
        'arr.map(x => x >= 15)',
        'arr.filter(x => x >= 15)',
        'arr.object(x => x >= 15)',
        'arr[15]',
      ],
      correctOption: 'arr.filter(x => x >= 15)',
      explanation: 'filter() returns a new array containing only items matching the condition; map() returns booleans.',
    },
  },
  {
    id: 'studio-js-async',
    skillSlug: 'javascript',
    skillName: 'JavaScript',
    conceptSlug: 'async',
    title: 'Promises & Async/Await Timeline',
    diagramType: 'js-async',
    accessibleDescription:
      'Four-stage event loop timeline showing Call Stack, Web API, Microtask Queue, and DOM update during async fetch.',
    simpleExplanation:
      'JavaScript runs on a single thread. async/await pauses only the current async function while network work completes in the background, keeping buttons and animations responsive.',
    tryItPrompt:
      'Press Play on the timeline and trace how the Call Stack stays free while the request waits in the Web API layer.',
    realWorldApplication:
      'Fetching assessment questions, saving drafts, or streaming AI Tutor responses without freezing the learner interface.',
    checkQuestion: {
      prompt: 'Why should network requests use async/await with try/catch?',
      options: [
        'It makes the CPU run twice as fast',
        'It keeps the UI responsive and handles rejected promises cleanly',
        'It removes the need for HTTP status codes',
        'It converts arrays into objects automatically',
      ],
      correctOption: 'It keeps the UI responsive and handles rejected promises cleanly',
      explanation: 'Non-blocking awaits keep the browser responsive and try/catch safely catches failed requests.',
    },
  },
  {
    id: 'studio-sql-joins',
    skillSlug: 'sql',
    skillName: 'SQL',
    conceptSlug: 'joins',
    title: 'INNER JOIN vs LEFT JOIN & GROUP BY',
    diagramType: 'sql-join-group',
    accessibleDescription:
      'Interactive clinic patients and visits tables switching live between INNER JOIN, LEFT JOIN, WHERE department filter, and GROUP BY aggregation.',
    simpleExplanation:
      'An INNER JOIN returns only rows that match in both tables. A LEFT JOIN keeps every row from the left table and fills unmatched right columns with NULL so nothing silently disappears.',
    tryItPrompt:
      'Toggle between LEFT JOIN and INNER JOIN and watch what happens to Ravi and Dev. Then turn on GROUP BY dept.',
    realWorldApplication:
      'Auditing customers who signed up without placing an order, or finding clinic patients awaiting follow-up visits.',
    checkQuestion: {
      prompt: 'Which join preserves patients who have zero recorded visits?',
      options: ['INNER JOIN', 'LEFT JOIN', 'CROSS DROP', 'DISTINCT JOIN'],
      correctOption: 'LEFT JOIN',
      explanation: 'LEFT JOIN keeps every row from the left table (patients) and sets unmatched visit columns to NULL.',
    },
  },
  {
    id: 'studio-graphql-schema',
    skillSlug: 'graphql',
    skillName: 'GraphQL',
    conceptSlug: 'queries',
    title: 'Shaping Exact GraphQL Responses',
    diagramType: 'graphql-schema',
    accessibleDescription:
      'Interactive GraphQL field picker showing how selecting or deselecting schema fields changes both the query and JSON response payload.',
    simpleExplanation:
      'Unlike fixed REST endpoints, GraphQL lets clients request the exact fields they need from a typed schema — eliminating unnecessary payload bloat (overfetching).',
    tryItPrompt:
      'Toggle the skills field on and off and inspect how the nested JSON response matches your selection exactly.',
    realWorldApplication:
      'Mobile apps on slow networks fetching only learner name and active skill badges instead of full historical records.',
    checkQuestion: {
      prompt: 'What problem does selecting only needed fields in GraphQL directly solve?',
      options: ['Syntax highlighting', 'Overfetching unused data', 'CSS alignment', 'Database indexing'],
      correctOption: 'Overfetching unused data',
      explanation: 'GraphQL returns only the requested fields, cutting wasted bandwidth and simplifying client payloads.',
    },
  },
  {
    id: 'studio-aptitude-pct',
    skillSlug: 'quantitative-aptitude',
    skillName: 'Quantitative Aptitude',
    conceptSlug: 'percentages',
    title: 'Percentages & Part-to-Whole Reasoning',
    diagramType: 'aptitude-percentage',
    accessibleDescription:
      'Interactive percentage bar showing Base Value, Percentage, calculated part value, and remaining balance.',
    simpleExplanation:
      'A percentage expresses a share out of 100. Convert it to a decimal or fraction first: p% of Base = (p / 100) × Base.',
    tryItPrompt:
      'Set Base Value to 1200 and Percentage to 25%. Verify mentally that one quarter equals 300 and remaining is 900.',
    realWorldApplication:
      'Computing store discounts, exam accuracy, budget allocations, tax amounts, and sales growth rates.',
    checkQuestion: {
      prompt: 'What is 15% of 400?',
      options: ['45', '50', '60', '75'],
      correctOption: '60',
      explanation: '10% of 400 is 40, 5% of 400 is 20, so 15% = 40 + 20 = 60.',
    },
  },
  {
    id: 'studio-aptitude-ratio',
    skillSlug: 'quantitative-aptitude',
    skillName: 'Quantitative Aptitude',
    conceptSlug: 'ratios',
    title: 'Ratios & Fair Resource Splitting',
    diagramType: 'aptitude-ratio',
    accessibleDescription:
      'Interactive ratio split bar dividing a total value into Part A and Part B shares dynamically.',
    simpleExplanation:
      'When splitting a total in ratio A:B, add the parts (A + B) to find total shares, calculate one share = Total / (A + B), then multiply by A and B.',
    tryItPrompt:
      'Set Total to 500, Part A to 3, and Part B to 2. Confirm Part A gets 300 and Part B gets 200.',
    realWorldApplication:
      'Splitting project budgets, mixing ingredients proportionally, or allocating sprint capacity across teams.',
    checkQuestion: {
      prompt: 'If 600 is split in ratio 2:1, what is the larger share?',
      options: ['200', '300', '400', '450'],
      correctOption: '400',
      explanation: 'Total parts = 2 + 1 = 3. One part = 200, so 2 parts = 400.',
    },
  },
  {
    id: 'studio-aptitude-speed',
    skillSlug: 'quantitative-aptitude',
    skillName: 'Quantitative Aptitude',
    conceptSlug: 'time-and-work',
    title: 'Time, Speed & Distance Relationship',
    diagramType: 'aptitude-speed-distance',
    accessibleDescription:
      'Interactive slider bar connecting speed in km/h and travel hours to total distance covered.',
    simpleExplanation:
      'Distance grows directly with both speed and travel time: Distance = Speed × Time. Keeping units consistent (km/h with hours) prevents mistakes.',
    tryItPrompt:
      'Drag Speed to 80 km/h and Time to 2.5 hrs. Check that distance equals 200 km.',
    realWorldApplication:
      'Estimating delivery ETAs, commute planning, and throughput forecasting in operations.',
    checkQuestion: {
      prompt: 'How far does a vehicle traveling at 60 km/h cover in 1.5 hours?',
      options: ['60 km', '75 km', '90 km', '120 km'],
      correctOption: '90 km',
      explanation: '60 × 1.5 = 90 km.',
    },
  },
  {
    id: 'studio-logic-ordering',
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    conceptSlug: 'ordering',
    title: 'Constraint Ordering & Sequences',
    diagramType: 'logic-ordering',
    accessibleDescription:
      'Interactive ordering cards where learners reorder four students and verify all three stated constraints in real time.',
    simpleExplanation:
      'Check every stated condition one by one rather than guessing visually. Chain comparisons (A < B and B < C implies A < C) to eliminate invalid positions fast.',
    tryItPrompt:
      'Move the student cards up or down until all 3 green checkmarks appear simultaneously.',
    realWorldApplication:
      'Scheduling exams, sequencing dependent software releases, or resolving shift handoff rules.',
    checkQuestion: {
      prompt: 'If Dev is before Anu, Anu is before Ravi, and Meera is after Ravi, who presents first?',
      options: ['Anu', 'Dev', 'Ravi', 'Meera'],
      correctOption: 'Dev',
      explanation: 'Chaining the constraints gives Dev → Anu → Ravi → Meera, so Dev presents first.',
    },
  },
  {
    id: 'studio-comm-flow',
    skillSlug: 'communication',
    skillName: 'Communication',
    conceptSlug: 'clarity',
    title: 'Adapting Responses to Context',
    diagramType: 'communication-flow',
    accessibleDescription:
      'Interactive conversation flow comparing three realistic response styles and explaining their likely impact.',
    simpleExplanation:
      'Effective communication balances empathy, clarity, and urgency. Different situations call for different styles — no single phrase works universally.',
    tryItPrompt:
      'Click all three response buttons and compare how tone and likely team reaction shift.',
    realWorldApplication:
      'Handling tense deadline check-ins, incident updates, and stakeholder feedback meetings.',
    checkQuestion: {
      prompt: 'Which action most reliably reduces confusion in a deadline update?',
      options: [
        'Hiding blockers until tomorrow',
        'Sharing current status, exact blocker, and next step',
        'Using complex jargon to sound senior',
        'Replying only with "working on it"',
      ],
      correctOption: 'Sharing current status, exact blocker, and next step',
      explanation: 'Clear status + blocker + next step lets teammates help immediately and align expectations.',
    },
  },
  {
    id: 'studio-business-profit',
    skillSlug: 'business-analytics',
    skillName: 'Business Analytics',
    conceptSlug: 'expenses-profit',
    title: 'Why Rising Sales Can Drop Profit',
    diagramType: 'business-profit',
    accessibleDescription:
      'Interactive profit simulator adjusting Orders, Discount %, Unit Cost, Unit Price, and Fixed Expenses to reveal Revenue vs Total Cost and Net Profit.',
    simpleExplanation:
      'High revenue does not guarantee profit! Heavy discounts lower effective price per order, and if unit costs + fixed expenses exceed effective revenue, growing sales can shrink margins.',
    tryItPrompt:
      'Keep Orders high (900) and raise Discount to 40%. Watch Revenue look healthy while Net Profit drops sharply or turns negative.',
    realWorldApplication:
      'Diagnosing promotional campaigns, unit economics, break-even pricing, and margin erosion.',
    checkQuestion: {
      prompt: 'If Unit Price is $100 with a 30% discount and Unit Cost is $60, what is the contribution margin per unit?',
      options: ['$10', '$30', '$40', '$70'],
      correctOption: '$10',
      explanation: 'Effective price = $70. Contribution margin = $70 − $60 = $10 per unit before fixed costs.',
    },
  },
  {
    id: 'studio-leadership-alloc',
    skillSlug: 'leadership',
    skillName: 'Leadership',
    conceptSlug: 'allocation',
    title: 'Capacity Allocation & Trade-offs',
    diagramType: 'leadership-allocation',
    accessibleDescription:
      'Interactive team capacity splitter comparing balanced delivery, deadline rush, and stability-first allocations.',
    simpleExplanation:
      'Leaders rarely get everything at once. Every capacity choice trades off speed, reliability, and long-term team health — making trade-offs explicit builds trust.',
    tryItPrompt:
      'Click each allocation option and read the downstream risk and benefit carefully.',
    realWorldApplication:
      'Sprint planning, incident triage, and negotiating realistic launch scopes with stakeholders.',
    checkQuestion: {
      prompt: 'What is the main risk of putting 85%+ capacity into deadline delivery with minimal bug fixes?',
      options: [
        'Higher post-launch defects and team burnout',
        'Guaranteed zero user feedback',
        'Too much mentoring time',
        'Lower short-term feature output',
      ],
      correctOption: 'Higher post-launch defects and team burnout',
      explanation: 'Deferring reliability and growth work speeds short-term shipping but increases defects and fatigue.',
    },
  },
];
