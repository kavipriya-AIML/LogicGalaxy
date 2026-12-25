import type { Difficulty } from '@shared/adaptiveEngine';
import type { InteractiveDiagramType } from '../components/diagrams/InteractiveDiagramEngine';

export interface TransferChallengeItem {
  id: string;
  skillSlug: string;
  skillName: string;
  conceptSlug: string;
  originalConcept: string;
  title: string;
  difficulty: Difficulty;
  newScenario: string;
  task: string;
  dataPreview: string;
  diagramType: InteractiveDiagramType;
  accessibleDescription: string;
  options: string[];
  correctOption: string;
  rubric: string[];
  explanation: string;
}

export const TRANSFER_CHALLENGES: TransferChallengeItem[] = [
  {
    id: 'tr-py-sales',
    skillSlug: 'python',
    skillName: 'Python',
    conceptSlug: 'loops',
    originalConcept: 'Basic for-loop sum over a list',
    title: 'Daily Retail Sales Aggregation',
    difficulty: 'medium',
    newScenario:
      'A neighborhood bakery records hourly sales in a list. Refunds appear as negative numbers and must be ignored when calculating gross sales.',
    task: 'Which loop computes gross sales cleanly without including refunds?',
    dataPreview: 'sales = [120, -25, 200, 80, -10]',
    diagramType: 'python-loop',
    accessibleDescription: 'Loop iterates over daily bakery sales, adding only values greater than zero.',
    options: [
      'total = 0\nfor s in sales:\n    if s > 0:\n        total += s',
      'total = 0\nfor s in sales:\n    total += abs(s)',
      'total = sum(sales)',
      'for s in sales:\n    total = s',
    ],
    correctOption: 'total = 0\nfor s in sales:\n    if s > 0:\n        total += s',
    rubric: [
      'Initializes accumulator total = 0 outside the loop',
      'Skips negative refund values using if s > 0',
      'Produces gross sales 400 (not net 365 or 435)',
    ],
    explanation: 'Checking if s > 0 filters out refunds before accumulating, yielding 120 + 200 + 80 = 400.',
  },
  {
    id: 'tr-sql-clinic',
    skillSlug: 'sql',
    skillName: 'SQL',
    conceptSlug: 'joins',
    originalConcept: 'Basic INNER vs LEFT JOIN',
    title: 'Unvisited Clinic Patients Audit',
    difficulty: 'medium',
    newScenario:
      'A community health center needs a list of registered patients who have NEVER completed a follow-up visit so nurses can call them.',
    task: 'Which query accurately returns only patients with zero visits?',
    dataPreview: 'patients(id, name)  |  visits(visit_id, patient_id, fee)',
    diagramType: 'sql-join-group',
    accessibleDescription: 'Clinic patients table left joined to visits table highlighting NULL visit matches.',
    options: [
      'SELECT p.name FROM patients p LEFT JOIN visits v ON p.id = v.patient_id WHERE v.visit_id IS NULL;',
      'SELECT p.name FROM patients p INNER JOIN visits v ON p.id = v.patient_id WHERE v.visit_id IS NULL;',
      'SELECT p.name FROM patients p LEFT JOIN visits v ON p.id = v.patient_id WHERE v.fee = 0;',
      'SELECT name FROM visits WHERE patient_id IS NULL;',
    ],
    correctOption:
      'SELECT p.name FROM patients p LEFT JOIN visits v ON p.id = v.patient_id WHERE v.visit_id IS NULL;',
    rubric: [
      'Preserves unmatched patients with LEFT JOIN',
      'Detects missing match via IS NULL (never = NULL or INNER JOIN)',
    ],
    explanation: 'INNER JOIN drops unmatched rows first. LEFT JOIN + WHERE v.visit_id IS NULL reliably identifies zero-visit patients.',
  },
  {
    id: 'tr-js-cart',
    skillSlug: 'javascript',
    skillName: 'JavaScript',
    conceptSlug: 'arrays',
    originalConcept: 'Array filter() and reduce()',
    title: 'E-Commerce Free Shipping Qualifier',
    difficulty: 'medium',
    newScenario:
      'Your store grants free shipping only when the subtotal of in-stock items reaches ₹500 or more.',
    task: 'Which expression calculates the eligible in-stock subtotal safely?',
    dataPreview: 'cart = [{price: 300, inStock: true}, {price: 400, inStock: false}, {price: 250, inStock: true}]',
    diagramType: 'js-array-object',
    accessibleDescription: 'Interactive array filtering in-stock cart items before summing prices.',
    options: [
      'cart.filter(i => i.inStock).reduce((sum, i) => sum + i.price, 0)',
      'cart.reduce((sum, i) => sum + i.price, 0)',
      'cart.map(i => i.inStock ? i.price : 0)',
      'cart.filter(i => i.price >= 500)',
    ],
    correctOption: 'cart.filter(i => i.inStock).reduce((sum, i) => sum + i.price, 0)',
    rubric: ['Filters out unavailable items first', 'Reduces to numeric subtotal starting at 0'],
    explanation: 'Filtering inStock first gives [300, 250], and reduce sums them to 550 (eligible for free shipping).',
  },
  {
    id: 'tr-gql-mobile',
    skillSlug: 'graphql',
    skillName: 'GraphQL',
    conceptSlug: 'queries',
    originalConcept: 'Selecting minimal fields in GraphQL',
    title: 'Low-Bandwidth Mobile Profile Header',
    difficulty: 'easy',
    newScenario:
      'Learners on rural 3G connections report slow profile headers because the API sends full essay history instead of just name and role.',
    task: 'Which change best applies GraphQL strengths?',
    dataPreview: 'Type Learner { id, name, role, essayHistory, badges, logs }',
    diagramType: 'graphql-schema',
    accessibleDescription: 'Toggle GraphQL fields to minimize payload size for low-bandwidth devices.',
    options: [
      'Request only { learner(id: $id) { name role } } in the header query',
      'Fetch all fields and hide essayHistory with CSS',
      'Duplicate essayHistory inside a nested fragment',
      'Disable type checking on the query variables',
    ],
    correctOption: 'Request only { learner(id: $id) { name role } } in the header query',
    rubric: ['Reduces bytes transferred over the network', 'Preserves typed variables'],
    explanation: 'Requesting only name and role avoids sending essayHistory across the slow 3G link altogether.',
  },
  {
    id: 'tr-apt-budget',
    skillSlug: 'quantitative-aptitude',
    skillName: 'Quantitative Aptitude',
    conceptSlug: 'percentages',
    originalConcept: 'Percentage calculation on a base total',
    title: 'Team Event Budget Shift',
    difficulty: 'medium',
    newScenario:
      'A college club has ₹20,000 for an event. Catering takes 35% and stage audio takes 25%. Half of the remaining money goes to travel.',
    task: 'How much money goes to travel?',
    dataPreview: 'Total = ₹20,000 | Catering = 35% | Audio = 25% | Travel = 50% of remainder',
    diagramType: 'aptitude-percentage',
    accessibleDescription: 'Percentage bar splitting ₹20,000 into allocated and remaining portions.',
    options: ['₹4,000', '₹6,000', '₹8,000', '₹10,000'],
    correctOption: '₹4,000',
    rubric: ['Computes remaining percentage = 40% (₹8,000)', 'Takes half of remainder = ₹4,000'],
    explanation: '35% + 25% = 60% spent, leaving 40% of ₹20,000 = ₹8,000. Half of ₹8,000 is ₹4,000.',
  },
  {
    id: 'tr-logic-shifts',
    skillSlug: 'logical-reasoning',
    skillName: 'Logical Reasoning',
    conceptSlug: 'ordering',
    originalConcept: 'Constraint ordering',
    title: 'Lab Equipment Calibration Sequence',
    difficulty: 'medium',
    newScenario:
      'Four instruments (P, Q, R, S) must be calibrated in sequence. Q must follow P. S must follow R. R must follow Q.',
    task: 'Which calibration order satisfies all rules?',
    dataPreview: 'Rules: P → Q, R → S, Q → R',
    diagramType: 'logic-ordering',
    accessibleDescription: 'Chain calibration rules P before Q, Q before R, and R before S.',
    options: ['P → Q → R → S', 'P → R → Q → S', 'Q → P → R → S', 'R → S → P → Q'],
    correctOption: 'P → Q → R → S',
    rubric: ['Chains all three ordering rules without contradiction'],
    explanation: 'Combining P → Q, Q → R, and R → S leaves a single valid order: P → Q → R → S.',
  },
  {
    id: 'tr-comm-outage',
    skillSlug: 'communication',
    skillName: 'Communication',
    conceptSlug: 'clarity',
    originalConcept: 'Structured status communication',
    title: 'Calm Customer Service Outage Update',
    difficulty: 'medium',
    newScenario:
      'Your payment portal is down for 20 minutes during peak lunch hour. Support tickets are spiking.',
    task: 'Which update best balances clarity, honesty, and customer reassurance?',
    dataPreview: 'Impact: Checkout failing | Root cause: DB timeout | Next update: 15 min',
    diagramType: 'communication-flow',
    accessibleDescription: 'Compare transparent status communication vs vague or overly technical replies.',
    options: [
      'Payments are currently unavailable due to a database timeout. Our team is restoring service now and will update again in 15 minutes.',
      'We are optimizing backend throughput shards momentarily.',
      'Wait until later and refresh your browser repeatedly.',
      'Say nothing until the outage is completely resolved.',
    ],
    correctOption:
      'Payments are currently unavailable due to a database timeout. Our team is restoring service now and will update again in 15 minutes.',
    rubric: ['States plain-language impact', 'Shares action in progress', 'Commits to a concrete next update time'],
    explanation: 'Clear, honest updates reduce panic and repeat tickets without overwhelming users with jargon.',
  },
  {
    id: 'tr-ba-margin',
    skillSlug: 'business-analytics',
    skillName: 'Business Analytics',
    conceptSlug: 'expenses-profit',
    originalConcept: 'Contribution margin under discounting',
    title: 'Flash Sale Profit Erosion Diagnosis',
    difficulty: 'hard',
    newScenario:
      'Monthly orders jumped from 400 to 800 after a 35% discount campaign, yet net profit fell by half.',
    task: 'Which driver best explains falling profit despite doubled order volume?',
    dataPreview: 'Unit Price = $100 | Unit Cost = $55 | Discount jumped 5% → 35%',
    diagramType: 'business-profit',
    accessibleDescription: 'Interactive profit chart comparing higher orders with steep 35% discount.',
    options: [
      'Effective price dropped to $65, slashing unit margin from $40 to $10 even before fixed costs',
      'Fixed expenses always double when orders double',
      'More orders automatically lower revenue',
      'A 35% discount increases unit contribution margin',
    ],
    correctOption:
      'Effective price dropped to $65, slashing unit margin from $40 to $10 even before fixed costs',
    rubric: ['Computes effective discounted price ($65)', 'Compares margin per unit ($10 vs $40)'],
    explanation: 'At 5% off, margin was $95 − $55 = $40/unit. At 35% off, margin fell to $65 − $55 = $10/unit (4× smaller), so doubling orders still cut total profit in half.',
  },
  {
    id: 'tr-lead-sprint',
    skillSlug: 'leadership',
    skillName: 'Leadership',
    conceptSlug: 'allocation',
    originalConcept: 'Balancing scope, quality, and capacity',
    title: 'Pre-Launch Reliability vs Feature Request',
    difficulty: 'medium',
    newScenario:
      'Two days before a school pilot launch, a sponsor asks for a new dark-mode theme while login timeouts still hit 8% of users.',
    task: 'Which leadership response demonstrates sound risk-based prioritization?',
    dataPreview: 'Defect: 8% login failure | Request: Cosmetic theme (3 days effort)',
    diagramType: 'leadership-allocation',
    accessibleDescription: 'Task capacity allocation showing reliability-first trade-off.',
    options: [
      'Fix the 8% login failure first and schedule the theme for the next sprint with transparent trade-offs',
      'Build the theme first so the demo screenshots look nice',
      'Ask developers to skip sleep and ship both untested',
      'Ignore the sponsor message without replying',
    ],
    correctOption:
      'Fix the 8% login failure first and schedule the theme for the next sprint with transparent trade-offs',
    rubric: ['Protects core user access', 'Communicates trade-offs openly rather than overcommitting'],
    explanation: 'Unresolved login failures block real users immediately; transparent sequencing preserves trust and reliability.',
  },
  {
    id: 'tr-team-handoff',
    skillSlug: 'teamwork',
    skillName: 'Teamwork',
    conceptSlug: 'accountability',
    originalConcept: 'Clear shared ownership during blockers',
    title: 'Cross-Timezone Shift Handoff',
    difficulty: 'easy',
    newScenario:
      'Your teammate in another timezone picks up your half-finished migration testing when your workday ends.',
    task: 'Which handoff note best keeps the team aligned?',
    dataPreview: 'Done: Schema checks | Pending: RLS test | Blocker: Staging key expired',
    diagramType: 'leadership-allocation',
    accessibleDescription: 'Structured team handoff checklist balancing clarity and ownership.',
    options: [
      'List completed checks, pending RLS test, exact blocker (expired staging key), and who to ping',
      'Write "almost done, check git logs"',
      'Wait until tomorrow morning to mention the expired key',
      'Reassign the entire task silently',
    ],
    correctOption:
      'List completed checks, pending RLS test, exact blocker (expired staging key), and who to ping',
    rubric: ['States done vs pending clearly', 'Flags blocker early with actionable contact'],
    explanation: 'Specific handoffs prevent wasted duplicate work and hours of timezone stalls.',
  },
  {
    id: 'tr-ds-missing',
    skillSlug: 'data-science',
    skillName: 'Data Science',
    conceptSlug: 'missing-values',
    originalConcept: 'Handling missing observations without bias',
    title: 'Rural Weather Sensor Dropouts',
    difficulty: 'hard',
    newScenario:
      'A solar-powered temperature sensor shuts off every night during cloudy storms, leaving missing values concentrated during cold hours.',
    task: 'What happens if you simply drop all missing rows and report the average temperature?',
    dataPreview: 'Daytime: 32°C (present) | Stormy nights: NaN (missing)',
    diagramType: 'aptitude-probability',
    accessibleDescription: 'Visual illustrating non-random missing observations skewing dataset averages.',
    options: [
      'The reported average is biased upward because cold stormy nights were removed systematically',
      'The average becomes guaranteed exact',
      'Missing rows never affect averages when >100 rows exist',
      'Replacing NaN with 0 removes all bias',
    ],
    correctOption:
      'The reported average is biased upward because cold stormy nights were removed systematically',
    rubric: ['Recognizes non-random missingness (MNAR)', 'Identifies direction of bias (upward)'],
    explanation: 'Because missingness depends on stormy weather itself, dropping rows removes colder readings and inflates the mean.',
  },
  {
    id: 'tr-ps-checkout',
    skillSlug: 'problem-solving',
    skillName: 'Problem Solving',
    conceptSlug: 'root-cause',
    originalConcept: 'Separating symptoms from root causes',
    title: 'Slow Checkout Spike Investigation',
    difficulty: 'medium',
    newScenario:
      'Users complain checkout takes 9 seconds every Friday at 6 PM. CPU usage on the web server is only 22%.',
    task: 'What is the smartest first diagnostic step?',
    dataPreview: 'Web CPU: 22% | Checkout latency: 9s | Peak: Friday 6 PM',
    diagramType: 'js-async',
    accessibleDescription: 'Tracing bottleneck stages outside web CPU such as DB locks or external payment APIs.',
    options: [
      'Inspect database query timings, lock waits, and third-party payment API latency during the spike',
      'Double the web server count immediately without measuring',
      'Rewrite the CSS button styles',
      'Delete Friday logs to save space',
    ],
    correctOption:
      'Inspect database query timings, lock waits, and third-party payment API latency during the spike',
    rubric: ['Uses observed low CPU evidence to rule out web compute first', 'Measures downstream dependencies'],
    explanation: 'Low web CPU suggests the request is waiting on I/O (database or external payment API), not local compute.',
  },
];
