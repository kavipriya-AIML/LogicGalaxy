import type { ConceptItem } from '../types';

export const CONCEPTS_DATA: ConceptItem[] = [
  // Python concepts
  { id: 'concept-py-variables', skillSlug: 'python', slug: 'variables', name: 'Variables & Types', description: 'Storing numbers, text, and booleans in named variables and updating values.', orderIndex: 1 },
  { id: 'concept-py-conditionals', skillSlug: 'python', slug: 'conditionals', name: 'Conditionals (if/elif/else)', description: 'Making branching decisions with comparison and boolean operators.', orderIndex: 2 },
  { id: 'concept-py-loops', skillSlug: 'python', slug: 'loops', name: 'Loops (for/while)', description: 'Repeating actions across ranges and collections cleanly.', orderIndex: 3 },
  { id: 'concept-py-lists', skillSlug: 'python', slug: 'lists', name: 'Lists & Indexing', description: 'Storing ordered collections, iterating elements, and guarding against empty lists.', orderIndex: 4 },
  { id: 'concept-py-functions', skillSlug: 'python', slug: 'functions', name: 'Functions & Return Values', description: 'Organizing reusable logic with parameters and return values.', orderIndex: 5 },
  { id: 'concept-py-errors', skillSlug: 'python', slug: 'error-handling', name: 'Edge Cases & Error Handling', description: 'Guarding against division by zero, missing items, and runtime errors.', orderIndex: 6 },

  // SQL concepts
  { id: 'concept-sql-select', skillSlug: 'sql', slug: 'select-filtering', name: 'SELECT & WHERE Filtering', description: 'Choosing columns and filtering rows with precise boolean conditions.', orderIndex: 1 },
  { id: 'concept-sql-null', skillSlug: 'sql', slug: 'null-handling', name: 'NULL Handling (IS NULL)', description: 'Detecting and handling missing values with IS NULL, IS NOT NULL, and COALESCE.', orderIndex: 2 },
  { id: 'concept-sql-sort', skillSlug: 'sql', slug: 'sorting-limits', name: 'Sorting & Limiting (ORDER BY / LIMIT)', description: 'Ranking records ascending/descending and retrieving top rows.', orderIndex: 3 },
  { id: 'concept-sql-agg', skillSlug: 'sql', slug: 'aggregations', name: 'Aggregations & GROUP BY', description: 'Summarizing tables using COUNT, SUM, AVG, GROUP BY, and HAVING.', orderIndex: 4 },
  { id: 'concept-sql-joins', skillSlug: 'sql', slug: 'joins', name: 'Table Joins (INNER / LEFT JOIN)', description: 'Combining related tables accurately while keeping or matching records.', orderIndex: 5 },

  // Communication concepts
  { id: 'concept-comm-clarity', skillSlug: 'communication', slug: 'clarity', name: 'Clarity & Explanations', description: 'Checking understanding and explaining complex ideas with simple examples.', orderIndex: 1 },
  { id: 'concept-comm-tone', skillSlug: 'communication', slug: 'tone', name: 'Tone & Audience Adaptation', description: 'Adjusting language respectfully for classmates, teammates, or faculty.', orderIndex: 2 },
  { id: 'concept-comm-listening', skillSlug: 'communication', slug: 'active-listening', name: 'Active Listening', description: 'Paraphrasing concerns and asking clarifying questions before replying.', orderIndex: 3 },
  { id: 'concept-comm-presentation', skillSlug: 'communication', slug: 'presentation', name: 'Presentation Structure', description: 'Opening with purpose and framing technical work for non-technical listeners.', orderIndex: 4 },
  { id: 'concept-comm-writing', skillSlug: 'communication', slug: 'written-updates', name: 'Concise Written Updates', description: 'Writing structured status updates with clear status, blocker, and next step.', orderIndex: 5 },

  // Quantitative Aptitude concepts
  { id: 'concept-apt-percent', skillSlug: 'quantitative-aptitude', slug: 'percentages', name: 'Percentages & Budgets', description: 'Calculating shares, discounts, and remaining totals accurately.', orderIndex: 1 },
  { id: 'concept-apt-ratio', skillSlug: 'quantitative-aptitude', slug: 'ratios', name: 'Ratios & Proportions', description: 'Scaling quantities fairly across teams, ingredients, or resources.', orderIndex: 2 },
  { id: 'concept-apt-work', skillSlug: 'quantitative-aptitude', slug: 'time-and-work', name: 'Time, Speed & Work', description: 'Combining rates and estimating completion time.', orderIndex: 3 },
  { id: 'concept-apt-prob', skillSlug: 'quantitative-aptitude', slug: 'probability', name: 'Probability Basics', description: 'Computing simple likelihoods and comparing outcomes.', orderIndex: 4 },
  { id: 'concept-apt-data', skillSlug: 'quantitative-aptitude', slug: 'data-interpretation', name: 'Data Interpretation', description: 'Reading tables and computing trends or percentage changes.', orderIndex: 5 },

  // Logical Reasoning concepts
  { id: 'concept-logic-order', skillSlug: 'logical-reasoning', slug: 'ordering', name: 'Constraint Ordering', description: 'Arranging people or steps to satisfy every stated constraint.', orderIndex: 1 },
  { id: 'concept-logic-deduce', skillSlug: 'logical-reasoning', slug: 'deduction', name: 'Deductive Reasoning', description: 'Drawing only valid conclusions supported by explicit premises.', orderIndex: 2 },
  { id: 'concept-logic-assume', skillSlug: 'logical-reasoning', slug: 'assumptions', name: 'Spotting Invalid Assumptions', description: 'Distinguishing facts from unstated leaps in arguments.', orderIndex: 3 },
  { id: 'concept-logic-contra', skillSlug: 'logical-reasoning', slug: 'contradictions', name: 'Contradiction Detection', description: 'Identifying conflicting statements or impossible schedules.', orderIndex: 4 },

  // Problem Solving concepts
  { id: 'concept-ps-triage', skillSlug: 'problem-solving', slug: 'root-cause', name: 'Root Cause Triage', description: 'Separating symptoms from underlying causes before acting.', orderIndex: 1 },
  { id: 'concept-ps-priority', skillSlug: 'problem-solving', slug: 'prioritization', name: 'Prioritization', description: 'Ordering tasks using urgency, impact, and dependency constraints.', orderIndex: 2 },
  { id: 'concept-ps-tradeoffs', skillSlug: 'problem-solving', slug: 'tradeoffs', name: 'Trade-off Analysis', description: 'Weighing speed, quality, cost, and risk transparently.', orderIndex: 3 },
  { id: 'concept-ps-mitigation', skillSlug: 'problem-solving', slug: 'mitigation', name: 'Mitigation Planning', description: 'Designing safe fallback plans and verification checks.', orderIndex: 4 },

  // Teamwork concepts
  { id: 'concept-team-support', skillSlug: 'teamwork', slug: 'collaboration', name: 'Supporting Teammates', description: 'Checking in early and helping blocked teammates without taking over.', orderIndex: 1 },
  { id: 'concept-team-conflict', skillSlug: 'teamwork', slug: 'conflict', name: 'Constructive Disagreement', description: 'Comparing options around shared goals instead of personal friction.', orderIndex: 2 },
  { id: 'concept-team-account', skillSlug: 'teamwork', slug: 'accountability', name: 'Shared Accountability', description: 'Communicating blockers honestly and aligning on ownership.', orderIndex: 3 },
  { id: 'concept-team-feedback', skillSlug: 'teamwork', slug: 'feedback', name: 'Peer Feedback', description: 'Giving specific, actionable, and respectful suggestions.', orderIndex: 4 },

  // Leadership concepts
  { id: 'concept-lead-alloc', skillSlug: 'leadership', slug: 'allocation', name: 'Resource Allocation', description: 'Balancing urgent fixes, core delivery, and long-term sustainability.', orderIndex: 1 },
  { id: 'concept-lead-stake', skillSlug: 'leadership', slug: 'alignment', name: 'Stakeholder Alignment', description: 'Communicating scope trade-offs clearly when priorities collide.', orderIndex: 2 },
  { id: 'concept-lead-mentor', skillSlug: 'leadership', slug: 'mentoring', name: 'Coaching & Delegation', description: 'Growing teammates through clear goals and appropriate autonomy.', orderIndex: 3 },
  { id: 'concept-lead-risk', skillSlug: 'leadership', slug: 'escalation', name: 'Risk Escalation', description: 'Raising delivery risks early with concrete options.', orderIndex: 4 },

  // JavaScript concepts (complete 9-concept progression)
  { id: 'concept-js-vars', skillSlug: 'javascript', slug: 'variables', name: 'Variables (let / const)', description: 'Declaring immutable bindings with const and reassignable state with let.', orderIndex: 1 },
  { id: 'concept-js-cond', skillSlug: 'javascript', slug: 'conditions', name: 'Conditions & Equality', description: 'Branching safely with strict equality (===) and nullish coalescing (??).', orderIndex: 2 },
  { id: 'concept-js-loops', skillSlug: 'javascript', slug: 'loops', name: 'Loops & Iteration', description: 'Iterating collections with for..of and avoiding off-by-one errors.', orderIndex: 3 },
  { id: 'concept-js-arrays', skillSlug: 'javascript', slug: 'arrays', name: 'Arrays (map / filter / reduce)', description: 'Transforming and filtering ordered lists immutably.', orderIndex: 4 },
  { id: 'concept-js-objects', skillSlug: 'javascript', slug: 'objects', name: 'Objects & Properties', description: 'Storing key-value data, destructuring, and safe property checks.', orderIndex: 5 },
  { id: 'concept-js-functions', skillSlug: 'javascript', slug: 'functions', name: 'Functions & Closures', description: 'Writing pure functions, arrow callbacks, and reusable helpers.', orderIndex: 6 },
  { id: 'concept-js-promises', skillSlug: 'javascript', slug: 'promises', name: 'Promises', description: 'Representing pending, fulfilled, and rejected future values safely.', orderIndex: 7 },
  { id: 'concept-js-async', skillSlug: 'javascript', slug: 'async', name: 'Async / Await', description: 'Coordinating asynchronous tasks cleanly with try/catch error handling.', orderIndex: 8 },
  { id: 'concept-js-events', skillSlug: 'javascript', slug: 'events', name: 'DOM Events & Handlers', description: 'Wiring interactive callbacks to elements without invoking them prematurely.', orderIndex: 9 },

  // Java concepts
  { id: 'concept-java-null', skillSlug: 'java', slug: 'null-safety', name: 'Null Safety', description: 'Guarding object references before calling methods.', orderIndex: 1 },
  { id: 'concept-java-strings', skillSlug: 'java', slug: 'strings', name: 'String Comparison (equals)', description: 'Comparing values with .equals() rather than reference ==.', orderIndex: 2 },
  { id: 'concept-java-collections', skillSlug: 'java', slug: 'collections', name: 'Lists & HashMaps', description: 'Choosing safe bounds and key lookups across Java collections.', orderIndex: 3 },
  { id: 'concept-java-oop', skillSlug: 'java', slug: 'oop', name: 'Interfaces & Polymorphism', description: 'Writing flexible code against interfaces rather than rigid subclasses.', orderIndex: 4 },

  // Active Listening concepts
  { id: 'concept-al-paraphrase', skillSlug: 'active-listening', slug: 'paraphrasing', name: 'Paraphrasing & Reflection', description: 'Restating core concerns in your own words to verify shared understanding.', orderIndex: 1 },
  { id: 'concept-al-clarify', skillSlug: 'active-listening', slug: 'clarifying-questions', name: 'Clarifying & Open Questions', description: 'Asking focused, non-leading questions that uncover missing context and constraints.', orderIndex: 2 },
  { id: 'concept-al-nonverbal', skillSlug: 'active-listening', slug: 'nonverbal-cues', name: 'Nonverbal & Tone Cues', description: 'Reading pauses, hesitation, body language, and shifts in tone accurately.', orderIndex: 3 },
  { id: 'concept-al-empathy', skillSlug: 'active-listening', slug: 'empathy-validation', name: 'Empathy & Emotional Validation', description: 'Acknowledging emotions respectfully before jumping into advice or fixes.', orderIndex: 4 },
  { id: 'concept-al-synthesis', skillSlug: 'active-listening', slug: 'feedback-synthesis', name: 'Summarizing & Follow-Through', description: 'Closing discussions with confirmed takeaways, owners, and next steps.', orderIndex: 5 },

  // Strategic Prioritization concepts
  { id: 'concept-sp-impact', skillSlug: 'strategic-prioritization', slug: 'impact-urgency', name: 'Impact vs. Urgency Triage', description: 'Separating high-impact priorities from loud but low-value requests.', orderIndex: 1 },
  { id: 'concept-sp-deps', skillSlug: 'strategic-prioritization', slug: 'dependencies', name: 'Dependencies & Critical Path', description: 'Unblocking downstream work and sequencing tasks along the critical path.', orderIndex: 2 },
  { id: 'concept-sp-resources', skillSlug: 'strategic-prioritization', slug: 'resource-allocation', name: 'Limited Capacity & Resource Trade-offs', description: 'Allocating scarce time, budget, and people intentionally.', orderIndex: 3 },
  { id: 'concept-sp-risk', skillSlug: 'strategic-prioritization', slug: 'risk-tradeoffs', name: 'Risk, Scope & Reversibility', description: 'Evaluating downside risk, reversibility, and safe scope trims.', orderIndex: 4 },
  { id: 'concept-sp-stake', skillSlug: 'strategic-prioritization', slug: 'stakeholder-alignment', name: 'Stakeholder Alignment & Sequencing', description: 'Negotiating trade-offs transparently when teams disagree on priority.', orderIndex: 5 },

  // Interview & Problem Walkthroughs concepts
  { id: 'concept-ipw-scope', skillSlug: 'interview-problem-walkthroughs', slug: 'clarifying-scope', name: 'Clarifying Ambiguity & Constraints', description: 'Defining goals, scale, and constraints before proposing solutions.', orderIndex: 1 },
  { id: 'concept-ipw-breakdown', skillSlug: 'interview-problem-walkthroughs', slug: 'structured-breakdown', name: 'Decomposing Problems & Investigation Stages', description: 'Structuring complex problems into clear, testable stages.', orderIndex: 2 },
  { id: 'concept-ipw-tradeoff', skillSlug: 'interview-problem-walkthroughs', slug: 'tradeoff-articulation', name: 'Explaining Trade-offs & Edge Cases', description: 'Communicating pros, cons, assumptions, and failure cases clearly.', orderIndex: 3 },
  { id: 'concept-ipw-debug', skillSlug: 'interview-problem-walkthroughs', slug: 'debugging-narration', name: 'Narrating Debugging & Verification', description: 'Walking through hypotheses, measurements, root causes, and checks.', orderIndex: 4 },
  { id: 'concept-ipw-story', skillSlug: 'interview-problem-walkthroughs', slug: 'storytelling-impact', name: 'Behavioral Walkthroughs & Measurable Outcomes', description: 'Presenting situation, action, learning, and real results concisely.', orderIndex: 5 },

  // GraphQL concepts
  { id: 'concept-gql-queries', skillSlug: 'graphql', slug: 'queries', name: 'Queries, Aliases & Fragments', description: 'Fetching exact fields cleanly with aliases and reusable fragments.', orderIndex: 1 },
  { id: 'concept-gql-mutations', skillSlug: 'graphql', slug: 'mutations', name: 'Mutations & Input Types', description: 'Structuring safe write operations and typed input objects.', orderIndex: 2 },
  { id: 'concept-gql-types', skillSlug: 'graphql', slug: 'schema-types', name: 'Schema Types & Nullability', description: 'Designing scalar, object, enum, list, and non-null types accurately.', orderIndex: 3 },
  { id: 'concept-gql-nested', skillSlug: 'graphql', slug: 'nested-fields', name: 'Nested Fields & Variables', description: 'Navigating relational graphs safely with typed query variables.', orderIndex: 4 },
  { id: 'concept-gql-resolvers', skillSlug: 'graphql', slug: 'resolvers', name: 'Resolvers, N+1 & Errors', description: 'Implementing resolvers, DataLoader batching, and interpreting errors[] responses.', orderIndex: 5 },

  // Pandas & DataFrames concepts
  { id: 'concept-pd-filtering', skillSlug: 'pandas-dataframes', slug: 'filtering', name: 'Filtering & Selection (.loc/.iloc)', description: 'Slicing rows and columns safely with boolean masks and label/index selection.', orderIndex: 1 },
  { id: 'concept-pd-grouping', skillSlug: 'pandas-dataframes', slug: 'grouping', name: 'GroupBy & Split-Apply-Combine', description: 'Grouping records across one or more columns and applying transforms.', orderIndex: 2 },
  { id: 'concept-pd-missing', skillSlug: 'pandas-dataframes', slug: 'missing-values', name: 'Missing Values & Cleaning', description: 'Handling NaN values with isna(), dropna(), fillna(), and deduplication.', orderIndex: 3 },
  { id: 'concept-pd-sorting', skillSlug: 'pandas-dataframes', slug: 'sorting', name: 'Sorting & Aggregations', description: 'Ranking rows with sort_values() and summarizing with agg() / pivot_table().', orderIndex: 4 },
  { id: 'concept-pd-joining', skillSlug: 'pandas-dataframes', slug: 'joining', name: 'Merging, Joining & Analysis', description: 'Combining DataFrames via merge()/concat() and validating join keys.', orderIndex: 5 },

  // Business Analytics concepts
  { id: 'concept-ba-rev', skillSlug: 'business-analytics', slug: 'revenue-sales', name: 'Sales, Revenue & Funnels', description: 'Analyzing AOV, conversion funnels, growth rates, and product mix.', orderIndex: 1 },
  { id: 'concept-ba-profit', skillSlug: 'business-analytics', slug: 'expenses-profit', name: 'Expenses, Margins & Break-Even', description: 'Calculating gross/net margin, contribution margin, and break-even units.', orderIndex: 2 },
  { id: 'concept-ba-cust', skillSlug: 'business-analytics', slug: 'customer-metrics', name: 'Customer Metrics (CAC / LTV / Churn)', description: 'Evaluating retention cohorts, acquisition cost, churn, and lifetime value.', orderIndex: 3 },
  { id: 'concept-ba-trends', skillSlug: 'business-analytics', slug: 'trends-forecasting', name: 'Trends, Seasonality & A/B Tests', description: 'Reading YoY/MoM trends, avoiding Simpson\'s paradox, and checking significance.', orderIndex: 4 },
  { id: 'concept-ba-dec', skillSlug: 'business-analytics', slug: 'business-decisions', name: 'Data-Driven Business Decisions', description: 'Comparing pricing, discount, inventory, and marketing ROI trade-offs.', orderIndex: 5 },
];
