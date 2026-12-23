import type { SkillCategory, SkillItem } from '../types';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'Data Science',
  'Artificial Intelligence',
  'Cybersecurity Fundamentals',
  'Cloud Computing',
  'Communication',
  'Aptitude',
  'Logical Reasoning',
  'Business',
  'Management',
  'Design',
  'Leadership',
  'Teamwork',
  'Professional Skills',
];

export const PRIORITY_SUPPORTED_SLUGS = [
  'python',
  'sql',
  'communication',
  'quantitative-aptitude',
  'logical-reasoning',
  'problem-solving',
  'teamwork',
  'leadership',
  'javascript',
  'java',
  'time-management',
  'data-science',
  'active-listening',
  'strategic-prioritization',
  'interview-problem-walkthroughs',
  'graphql',
  'pandas-dataframes',
  'business-analytics',
] as const;

const FEATURED_PLANETS: Record<
  string,
  {
    planetName: string;
    planetTheme: string;
    accentColor: string;
    isSupported: boolean;
    isFeatured?: boolean;
    description: string;
  }
> = {
  python: {
    planetName: 'Robotics Laboratory',
    planetTheme: 'Interactive robotics lab powered by Python logic, loops, and sensors.',
    accentColor: '#22d3ee',
    isSupported: true,
    isFeatured: true,
    description: 'General-purpose programming for robotics, automation, data, and AI.',
  },
  sql: {
    planetName: 'Database City',
    planetTheme: 'Structured metropolis of tables, read-only queries, joins, and logs.',
    accentColor: '#a855f7',
    isSupported: true,
    isFeatured: true,
    description: 'Relational querying, filtering, joins, and analytical aggregations.',
  },
  javascript: {
    planetName: 'Interactive Space Park',
    planetTheme: 'Dynamic front-end plaza where buttons, events, and async flows come alive.',
    accentColor: '#fbbf24',
    isSupported: true,
    isFeatured: true,
    description: 'Web interactivity, DOM events, async APIs, and modern application logic.',
  },
  java: {
    planetName: 'Digital Factory',
    planetTheme: 'High-precision software factory built with typed classes and clean OOP.',
    accentColor: '#f97316',
    isSupported: true,
    isFeatured: true,
    description: 'Object-oriented systems, enterprise services, collections, and null safety.',
  },
  communication: {
    planetName: 'Communication Studio',
    planetTheme: 'Broadcast & presentation studio for clarity, active listening, and tone.',
    accentColor: '#a78bfa',
    isSupported: true,
    isFeatured: true,
    description: 'Explaining ideas clearly, adapting tone, active listening, and concise writing.',
  },
  'quantitative-aptitude': {
    planetName: 'Numerical Analysis Center',
    planetTheme: 'Precision modeling hub for budgeting, ratios, percentages, and data tables.',
    accentColor: '#38bdf8',
    isSupported: true,
    isFeatured: true,
    description: 'Percentages, ratios, time & work, probability basics, and data interpretation.',
  },
  'logical-reasoning': {
    planetName: 'Logic Research Lab',
    planetTheme: 'Constraint-solving observatory for deductions, patterns, and ordering.',
    accentColor: '#818cf8',
    isSupported: true,
    isFeatured: true,
    description: 'Constraint puzzles, deductive reasoning, assumption checking, and logic flow.',
  },
  'problem-solving': {
    planetName: 'Strategy & Systems Lab',
    planetTheme: 'Triage and root-cause center for structured trade-offs and mitigation.',
    accentColor: '#2dd4bf',
    isSupported: true,
    isFeatured: true,
    description: 'Breaking down complex issues, finding root causes, and evaluating trade-offs.',
  },
  teamwork: {
    planetName: 'Collaboration Center',
    planetTheme: 'Co-creation hub for shared accountability, feedback, and team momentum.',
    accentColor: '#34d399',
    isSupported: true,
    isFeatured: true,
    description: 'Supporting teammates, resolving conflicts constructively, and shared delivery.',
  },
  leadership: {
    planetName: 'Leadership Command Center',
    planetTheme: 'Decision atrium for resource allocation, alignment, and mentoring.',
    accentColor: '#fbbf24',
    isSupported: true,
    isFeatured: true,
    description: 'Prioritizing under constraints, guiding teams, and communicating trade-offs.',
  },
  'machine-learning': {
    planetName: 'Research Station',
    planetTheme: 'Applied ML observatory for models, features, and evaluation metrics.',
    accentColor: '#34d399',
    isSupported: false,
    isFeatured: true,
    description: 'Supervised learning, evaluation metrics, feature engineering, and inference.',
  },
  'data-science': {
    planetName: 'Data Analytics Tower',
    planetTheme: 'Tower for exploratory data analysis, statistics, and storytelling.',
    accentColor: '#06b6d4',
    isSupported: true,
    isFeatured: true,
    description: 'Combining statistics, visualization, and metrics to extract actionable insight.',
  },
  'time-management': {
    planetName: 'Chrono Operations Hub',
    planetTheme: 'Prioritization and deadline-planning hub for balancing high-impact work.',
    accentColor: '#f59e0b',
    isSupported: true,
    isFeatured: false,
    description: 'Prioritizing competing deadlines, estimating effort, and protecting deep focus time.',
  },
  'active-listening': {
    planetName: 'Listening Observatory',
    planetTheme: 'Empathy and dialogue studio for paraphrasing, clarifying questions, and cues.',
    accentColor: '#c084fc',
    isSupported: true,
    isFeatured: false,
    description: 'Paraphrasing, clarifying questions, nonverbal cues, empathy, and follow-through.',
  },
  'strategic-prioritization': {
    planetName: 'Priority Command Deck',
    planetTheme: 'Decision bridge for impact vs. urgency triage, dependencies, and trade-offs.',
    accentColor: '#fb923c',
    isSupported: true,
    isFeatured: false,
    description: 'Weighing impact, urgency, dependencies, resource limits, and stakeholder alignment.',
  },
  'interview-problem-walkthroughs': {
    planetName: 'Briefing & Walkthrough Studio',
    planetTheme: 'Structured reasoning stage for scoping problems, debugging narration, and outcomes.',
    accentColor: '#38bdf8',
    isSupported: true,
    isFeatured: false,
    description: 'Clarifying scope, decomposing investigations, articulating trade-offs, and impact stories.',
  },
  graphql: {
    planetName: 'API Graph Station',
    planetTheme: 'Schema observatory for queries, mutations, nested fields, resolvers, and error paths.',
    accentColor: '#e879f9',
    isSupported: true,
    isFeatured: false,
    description: 'Typed schemas, nested queries, mutations, variables, resolvers, and DataLoader batching.',
  },
  'pandas-dataframes': {
    planetName: 'DataFrame Foundry',
    planetTheme: 'Tabular transformation lab for filtering, grouping, cleaning, and merging datasets.',
    accentColor: '#06b6d4',
    isSupported: true,
    isFeatured: false,
    description: 'Filtering, groupby aggregations, missing values, sorting, merges, and tabular analysis.',
  },
  'business-analytics': {
    planetName: 'Insight & Strategy Deck',
    planetTheme: 'Executive analytics deck for revenue, margins, customer cohorts, and ROI trade-offs.',
    accentColor: '#10b981',
    isSupported: true,
    isFeatured: false,
    description: 'Sales, expenses, profit margins, customer retention, trend analysis, and business decisions.',
  },
};

const RAW_SKILLS: Array<{ name: string; category: SkillCategory; slug?: string; description?: string }> = [
  // Programming (14)
  { slug: 'python', name: 'Python', category: 'Programming' },
  { slug: 'javascript', name: 'JavaScript', category: 'Programming' },
  { slug: 'java', name: 'Java', category: 'Programming' },
  { name: 'TypeScript', category: 'Programming' },
  { name: 'C++', category: 'Programming' },
  { name: 'C#', category: 'Programming' },
  { name: 'Go', category: 'Programming' },
  { name: 'Rust', category: 'Programming' },
  { name: 'Kotlin', category: 'Programming' },
  { name: 'Swift', category: 'Programming' },
  { name: 'Data Structures & Algorithms', category: 'Programming' },
  { name: 'Object-Oriented Programming', category: 'Programming' },
  { name: 'Unit Testing & Debugging', category: 'Programming' },
  { name: 'Git & Version Control', category: 'Programming' },

  // Databases & Web retained under Programming / Data Science so existing slugs stay intact
  { slug: 'sql', name: 'SQL', category: 'Data Science' },
  { name: 'PostgreSQL', category: 'Data Science' },
  { name: 'SQLite', category: 'Data Science' },
  { name: 'MySQL', category: 'Data Science' },
  { name: 'Database Schema Design', category: 'Data Science' },
  { name: 'Query Optimization & Indexing', category: 'Data Science' },
  { name: 'MongoDB', category: 'Data Science' },
  { name: 'Redis Caching', category: 'Cloud Computing' },
  { name: 'Row Level Security', category: 'Cybersecurity Fundamentals' },
  { name: 'Data Modeling & Normalization', category: 'Data Science' },
  { name: 'Transactions & ACID', category: 'Data Science' },

  // Data Science & Analytics (12)
  { slug: 'data-science', name: 'Data Science', category: 'Data Science' },
  { name: 'Pandas & DataFrames', category: 'Data Science' },
  { name: 'NumPy', category: 'Data Science' },
  { name: 'Data Cleaning & Wrangling', category: 'Data Science' },
  { name: 'Exploratory Data Analysis', category: 'Data Science' },
  { name: 'Data Visualization', category: 'Data Science' },
  { name: 'Statistics & Probability', category: 'Data Science' },
  { name: 'A/B Testing & Hypothesis Testing', category: 'Data Science' },
  { name: 'Spreadsheet Modeling (Excel / Sheets)', category: 'Data Science' },
  { name: 'Power BI / Tableau Dashboards', category: 'Data Science' },
  { name: 'ETL & Data Pipelines', category: 'Data Science' },
  { name: 'Metrics & KPI Design', category: 'Data Science' },

  // Artificial Intelligence & ML (16)
  { slug: 'artificial-intelligence', name: 'Artificial Intelligence', category: 'Artificial Intelligence' },
  { slug: 'machine-learning', name: 'Machine Learning', category: 'Artificial Intelligence' },
  { name: 'Prompt Engineering', category: 'Artificial Intelligence' },
  { name: 'Large Language Models', category: 'Artificial Intelligence' },
  { name: 'Retrieval-Augmented Generation (RAG)', category: 'Artificial Intelligence' },
  { name: 'AI Agents & Tool Use', category: 'Artificial Intelligence' },
  { name: 'AI Safety & Guardrails', category: 'Artificial Intelligence' },
  { name: 'Natural Language Processing', category: 'Artificial Intelligence' },
  { name: 'Computer Vision', category: 'Artificial Intelligence' },
  { name: 'Embeddings & Vector Search', category: 'Artificial Intelligence' },
  { name: 'Linear & Logistic Regression', category: 'Artificial Intelligence' },
  { name: 'Decision Trees & Random Forests', category: 'Artificial Intelligence' },
  { name: 'Neural Networks & Deep Learning', category: 'Artificial Intelligence' },
  { name: 'PyTorch', category: 'Artificial Intelligence' },
  { name: 'scikit-learn', category: 'Artificial Intelligence' },
  { name: 'Model Evaluation & Cross-Validation', category: 'Artificial Intelligence' },
  { name: 'Feature Engineering', category: 'Artificial Intelligence' },
  { name: 'MLOps & Model Deployment', category: 'Artificial Intelligence' },

  // Cybersecurity Fundamentals (6)
  { slug: 'cybersecurity-fundamentals', name: 'Cybersecurity Fundamentals', category: 'Cybersecurity Fundamentals' },
  { name: 'Web Authentication & Security', category: 'Cybersecurity Fundamentals' },
  { name: 'Network Security Basics', category: 'Cybersecurity Fundamentals' },
  { name: 'Threat Modeling & OWASP Top 10', category: 'Cybersecurity Fundamentals' },
  { name: 'Data Privacy & Encryption', category: 'Cybersecurity Fundamentals' },
  { name: 'Incident Response Basics', category: 'Cybersecurity Fundamentals' },

  // Cloud Computing (11)
  { name: 'Cloud Fundamentals', category: 'Cloud Computing' },
  { name: 'AWS Core Services', category: 'Cloud Computing' },
  { name: 'Google Cloud Platform', category: 'Cloud Computing' },
  { name: 'Microsoft Azure', category: 'Cloud Computing' },
  { name: 'Docker & Containers', category: 'Cloud Computing' },
  { name: 'Kubernetes', category: 'Cloud Computing' },
  { name: 'Serverless Functions', category: 'Cloud Computing' },
  { name: 'CI/CD Pipelines', category: 'Cloud Computing' },
  { name: 'Linux Command Line', category: 'Cloud Computing' },
  { name: 'Cloud Networking & DNS', category: 'Cloud Computing' },
  { name: 'Cloud Security & IAM', category: 'Cloud Computing' },

  // Web technologies under Programming (keeps original slugs)
  { name: 'HTML5 & Semantic Markup', category: 'Programming' },
  { name: 'CSS3 & Flexbox/Grid', category: 'Programming' },
  { name: 'Tailwind CSS', category: 'Design' },
  { name: 'React', category: 'Programming' },
  { name: 'Next.js', category: 'Programming' },
  { name: 'Node.js & Express', category: 'Programming' },
  { name: 'REST API Design', category: 'Programming' },
  { name: 'GraphQL', category: 'Programming' },
  { name: 'Web Accessibility (WCAG)', category: 'Design' },
  { name: 'Progressive Web Apps (PWA)', category: 'Programming' },
  { name: 'Three.js & WebGL', category: 'Programming' },

  // Design (10)
  { name: 'UI Design Fundamentals', category: 'Design' },
  { name: 'UX Research & Usability Testing', category: 'Design' },
  { name: 'Wireframing & Prototyping', category: 'Design' },
  { name: 'Figma', category: 'Design' },
  { name: 'Design Systems & Tokens', category: 'Design' },
  { name: 'Typography & Color Theory', category: 'Design' },
  { name: 'Interaction & Motion Design', category: 'Design' },
  { name: '3D Modeling & Spatial Design', category: 'Design' },
  { name: 'Responsive & Mobile-First Design', category: 'Design' },
  { name: 'Information Architecture', category: 'Design' },

  // Communication (9)
  { slug: 'communication', name: 'Communication', category: 'Communication' },
  { slug: 'verbal-communication', name: 'Verbal Communication', category: 'Communication' },
  { slug: 'written-communication', name: 'Written Communication', category: 'Communication' },
  { slug: 'presentation-skills', name: 'Presentation Skills', category: 'Communication' },
  { slug: 'active-listening', name: 'Active Listening', category: 'Communication' },
  { name: 'Technical Writing & Documentation', category: 'Communication' },
  { name: 'Public Speaking & Presentations', category: 'Communication' },
  { name: 'Stakeholder Storytelling with Data', category: 'Communication' },
  { name: 'Written Clarity & Conciseness', category: 'Communication' },

  // Aptitude (6)
  { slug: 'quantitative-aptitude', name: 'Quantitative Aptitude', category: 'Aptitude' },
  { slug: 'numerical-reasoning', name: 'Numerical Reasoning', category: 'Aptitude' },
  { slug: 'data-interpretation', name: 'Data Interpretation', category: 'Aptitude' },
  { name: 'Percentages & Ratio Analysis', category: 'Aptitude' },
  { name: 'Time, Speed & Work Problems', category: 'Aptitude' },
  { name: 'Probability Basics', category: 'Aptitude' },

  // Logical Reasoning (6)
  { slug: 'logical-reasoning', name: 'Logical Reasoning', category: 'Logical Reasoning' },
  { name: 'Deductive Reasoning', category: 'Logical Reasoning' },
  { name: 'Pattern & Sequence Analysis', category: 'Logical Reasoning' },
  { name: 'Constraint Satisfaction & Ordering', category: 'Logical Reasoning' },
  { name: 'Critical Thinking & Assumptions', category: 'Logical Reasoning' },
  { name: 'Decision Trees & Truth Tables', category: 'Logical Reasoning' },

  // Business (8)
  { slug: 'business-analytics', name: 'Business Analytics', category: 'Business' },
  { slug: 'decision-making', name: 'Decision Making', category: 'Business' },
  { name: 'Business Analysis', category: 'Business' },
  { name: 'Startup Strategy & Validation', category: 'Business' },
  { name: 'Financial Literacy & Budgeting', category: 'Business' },
  { name: 'Digital Marketing Fundamentals', category: 'Business' },
  { name: 'Customer Discovery', category: 'Business' },
  { name: 'Data-Driven Decision Making', category: 'Business' },

  // Management (6)
  { slug: 'project-management', name: 'Project Management', category: 'Management' },
  { name: 'Product Management', category: 'Management' },
  { name: 'Agile & Scrum', category: 'Management' },
  { name: 'Project Planning & Roadmapping', category: 'Management' },
  { name: 'Operations & Process Optimization', category: 'Management' },
  { name: 'Risk & Compliance Basics', category: 'Management' },

  // Leadership (5)
  { slug: 'leadership', name: 'Leadership', category: 'Leadership' },
  { name: 'Mentoring & Peer Teaching', category: 'Leadership' },
  { name: 'Strategic Prioritization', category: 'Leadership' },
  { name: 'Stakeholder Alignment', category: 'Leadership' },
  { name: 'Resource Allocation', category: 'Leadership' },

  // Teamwork (6)
  { slug: 'teamwork', name: 'Teamwork', category: 'Teamwork' },
  { name: 'Cross-Functional Collaboration', category: 'Teamwork' },
  { name: 'Conflict Resolution', category: 'Teamwork' },
  { name: 'Remote & Async Teamwork', category: 'Teamwork' },
  { name: 'Code Review Etiquette', category: 'Teamwork' },
  { name: 'Shared Accountability', category: 'Teamwork' },

  // Professional Skills (6)
  { slug: 'problem-solving', name: 'Problem Solving', category: 'Professional Skills' },
  { slug: 'time-management', name: 'Time Management', category: 'Professional Skills' },
  { name: 'Adaptability & Resilience', category: 'Professional Skills' },
  { name: 'Interview & Problem Walkthroughs', category: 'Professional Skills' },
  { name: 'Self-Directed Learning', category: 'Professional Skills' },
  { name: 'Professional Ethics & Integrity', category: 'Professional Skills' },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CATEGORY_COLORS: Record<SkillCategory, string> = {
  Programming: '#22d3ee',
  Databases: '#a855f7',
  'Data Science': '#818cf8',
  'Artificial Intelligence': '#38bdf8',
  'Machine Learning': '#34d399',
  'Data Analytics': '#818cf8',
  'Cybersecurity Fundamentals': '#f43f5e',
  'Cloud Computing': '#60a5fa',
  'Web Development': '#fbbf24',
  Communication: '#a78bfa',
  Aptitude: '#38bdf8',
  'Logical Reasoning': '#6366f1',
  Business: '#fbbf24',
  Management: '#fb923c',
  Design: '#f472b6',
  Leadership: '#f59e0b',
  Teamwork: '#34d399',
  'Professional Skills': '#2dd4bf',
};

const seenSlugs = new Set<string>();
export const SKILLS_CATALOG: SkillItem[] = RAW_SKILLS.filter((raw) => {
  const slug = raw.slug ?? slugify(raw.name);
  if (seenSlugs.has(slug)) return false;
  seenSlugs.add(slug);
  return true;
}).map((raw, idx) => {
  const slug = raw.slug ?? slugify(raw.name);
  const featured = FEATURED_PLANETS[slug];
  return {
    id: `skill-${idx + 1}`,
    slug,
    name: raw.name,
    category: raw.category,
    description:
      featured?.description ??
      raw.description ??
      `${raw.name} skill track in ${raw.category}.`,
    planetName: featured?.planetName,
    planetTheme: featured?.planetTheme,
    isFeatured: featured?.isFeatured ?? false,
    isSupported: featured?.isSupported ?? false,
    accentColor: featured?.accentColor ?? CATEGORY_COLORS[raw.category],
  };
});

export const FEATURED_SKILL_PLANETS = SKILLS_CATALOG.filter((s) => s.isFeatured);
export const SUPPORTED_SKILLS = SKILLS_CATALOG.filter((s) => s.isSupported);

const SKILL_ALIASES: Record<string, string> = {
  js: 'javascript',
  'java script': 'javascript',
  node: 'node-js-express',
  nodejs: 'node-js-express',
  py: 'python',
  python3: 'python',
  pandas: 'pandas-dataframes',
  dataframe: 'pandas-dataframes',
  dataframes: 'pandas-dataframes',
  'pandas and dataframes': 'pandas-dataframes',
  'pandas & dataframes': 'pandas-dataframes',
  gql: 'graphql',
  'graph ql': 'graphql',
  graphql: 'graphql',
  ba: 'business-analytics',
  'business analysis': 'business-analysis',
  'business analytics': 'business-analytics',
  aptitude: 'quantitative-aptitude',
  'quant aptitude': 'quantitative-aptitude',
  quant: 'quantitative-aptitude',
  logic: 'logical-reasoning',
  reasoning: 'logical-reasoning',
  comm: 'communication',
  comms: 'communication',
  sql: 'sql',
  dbms: 'sql',
  excel: 'spreadsheet-modeling-excel-sheets',
  'google sheets': 'spreadsheet-modeling-excel-sheets',
  sheets: 'spreadsheet-modeling-excel-sheets',
  'digital marketing': 'digital-marketing-fundamentals',
  'public speaking': 'public-speaking-presentations',
  cybersecurity: 'cybersecurity-fundamentals',
  ml: 'machine-learning',
  ai: 'artificial-intelligence',
  ds: 'data-science',
  'data analytics': 'data-science',
  figma: 'figma',
  'time mgmt': 'time-management',
  'problem-solving': 'problem-solving',
  'problem solving': 'problem-solving',
};

export interface NormalizedSkillMatch {
  slug: string;
  name: string;
  isCustom: boolean;
  isSupported: boolean;
  matchedExisting: boolean;
  matchedFromAlias: boolean;
}

/**
 * Normalizes a user-entered skill name and checks for exact slug, exact name,
 * or common alias matches in SKILLS_CATALOG so existing validated question banks
 * are always reused instead of creating dead-end custom-* duplicates.
 */
export function normalizeAndResolveSkill(input: string): NormalizedSkillMatch | null {
  const cleaned = input.trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  const normalizedSlug = slugify(cleaned);

  // 1. Exact slug or name match
  const exact = SKILLS_CATALOG.find(
    (s) => s.slug === normalizedSlug || s.name.toLowerCase() === lower
  );
  if (exact) {
    return {
      slug: exact.slug,
      name: exact.name,
      isCustom: false,
      isSupported: exact.isSupported,
      matchedExisting: true,
      matchedFromAlias: false,
    };
  }

  // 2. Alias match (e.g., "Pandas" -> pandas-dataframes, "Aptitude" -> quantitative-aptitude)
  const aliasSlug = SKILL_ALIASES[lower];
  if (aliasSlug) {
    const aliasMatch = SKILLS_CATALOG.find((s) => s.slug === aliasSlug);
    if (aliasMatch) {
      return {
        slug: aliasMatch.slug,
        name: aliasMatch.name,
        isCustom: false,
        isSupported: aliasMatch.isSupported,
        matchedExisting: true,
        matchedFromAlias: true,
      };
    }
  }

  // 3. Genuinely new custom skill
  const customSlug = `custom-${normalizedSlug}`;
  return {
    slug: customSlug,
    name: cleaned,
    isCustom: true,
    isSupported: false,
    matchedExisting: false,
    matchedFromAlias: false,
  };
}
