import { SKILLS_CATALOG } from './skillsCatalog';
import { QUESTIONS_DATA } from './questionsData';
import type { Difficulty, QuestionType, SkillCategory } from '../types';

export interface SkillCoverageEntry {
  skillSlug: string;
  skillName: string;
  category: SkillCategory;
  districtName: string;
  availableQuestionCount: number;
  diagnosticCount: number;
  practiceCount: number;
  beginnerPracticeCount: number;
  intermediatePracticeCount: number;
  advancedPracticeCount: number;
  reviewedCount: number;
  visualizationCoverageCount: number;
  difficultyLevels: Difficulty[];
  questionTypes: QuestionType[];
  reviewedStatus: 'reviewed' | 'coming_soon';
  isFullPracticeBank: boolean;
  assessmentAvailable: boolean;
  labRoute: string | null;
}

const DEFAULT_DISTRICT_BY_CATEGORY: Record<SkillCategory, string> = {
  Programming: 'Software Engineering Hub',
  Databases: 'Database Annex',
  'Data Science': 'Data Analytics Tower',
  'Artificial Intelligence': 'AI Research Pavilion',
  'Machine Learning': 'Research Station',
  'Data Analytics': 'Data Analytics Tower',
  'Cybersecurity Fundamentals': 'Security Operations Center',
  'Cloud Computing': 'Cloud Infrastructure Hub',
  'Web Development': 'Interactive Space Park',
  Communication: 'Communication Studio',
  Aptitude: 'Numerical Analysis Center',
  'Logical Reasoning': 'Logic Research Lab',
  Business: 'Business Strategy Atrium',
  Management: 'Project Operations Center',
  Design: 'Spatial Design Studio',
  Leadership: 'Leadership Command Center',
  Teamwork: 'Collaboration Center',
  'Professional Skills': 'Professional Growth Commons',
};

const LAB_ROUTE_BY_SLUG: Record<string, string> = {
  python: '/robot-lab',
  sql: '/missions?skill=sql',
  javascript: '/missions?skill=javascript',
  java: '/missions?skill=java',
  communication: '/labs/communication',
  'quantitative-aptitude': '/labs/quantitative-aptitude',
  'logical-reasoning': '/labs/logical-reasoning',
  teamwork: '/labs/teamwork',
  leadership: '/labs/leadership',
  'problem-solving': '/labs/logical-reasoning',
  'time-management': '/labs/leadership',
  'data-science': '/labs/quantitative-aptitude',
  'active-listening': '/labs/communication',
  'strategic-prioritization': '/labs/leadership',
  'interview-problem-walkthroughs': '/labs/communication',
  graphql: '/missions?skill=javascript',
  'pandas-dataframes': '/labs/quantitative-aptitude',
  'business-analytics': '/labs/quantitative-aptitude',
};

export function getDistrictNameForSkill(slug: string, name: string, category: SkillCategory): string {
  const item = SKILLS_CATALOG.find((s) => s.slug === slug);
  if (item?.planetName) return item.planetName;
  return DEFAULT_DISTRICT_BY_CATEGORY[category] ?? `${name} District`;
}

export const SKILL_COVERAGE_LIST: SkillCoverageEntry[] = SKILLS_CATALOG.map((skill) => {
  const questions = QUESTIONS_DATA.filter((q) => q.skillSlug === skill.slug);
  const diagnostic = questions.filter((q) => q.isInitial);
  const practice = questions.filter((q) => !q.isInitial);
  const beginnerPracticeCount = practice.filter((q) => q.difficulty === 'easy').length;
  const intermediatePracticeCount = practice.filter((q) => q.difficulty === 'medium').length;
  const advancedPracticeCount = practice.filter((q) => q.difficulty === 'hard').length;
  const reviewedCount = questions.filter((q) => (q.reviewStatus ?? 'reviewed') === 'reviewed').length;
  const visualizationCoverageCount = questions.filter(
    (q) => Boolean(q.visualizationType && q.visualizationData)
  ).length;
  const difficultyLevels = Array.from(new Set(questions.map((q) => q.difficulty))) as Difficulty[];
  const questionTypes = Array.from(new Set(questions.map((q) => q.questionType))) as QuestionType[];
  const isReady = skill.isSupported && diagnostic.length >= 5;
  const isFullPracticeBank =
    practice.length >= 50 &&
    beginnerPracticeCount >= 15 &&
    intermediatePracticeCount >= 20 &&
    advancedPracticeCount >= 15;

  return {
    skillSlug: skill.slug,
    skillName: skill.name,
    category: skill.category,
    districtName: skill.planetName ?? DEFAULT_DISTRICT_BY_CATEGORY[skill.category] ?? `${skill.name} District`,
    availableQuestionCount: questions.length,
    diagnosticCount: diagnostic.length,
    practiceCount: practice.length,
    beginnerPracticeCount,
    intermediatePracticeCount,
    advancedPracticeCount,
    reviewedCount,
    visualizationCoverageCount,
    difficultyLevels,
    questionTypes,
    reviewedStatus: isReady ? 'reviewed' : 'coming_soon',
    isFullPracticeBank,
    assessmentAvailable: isReady,
    labRoute: LAB_ROUTE_BY_SLUG[skill.slug] ?? null,
  };
});

export const SKILL_COVERAGE_MAP: Record<string, SkillCoverageEntry> = Object.fromEntries(
  SKILL_COVERAGE_LIST.map((entry) => [entry.skillSlug, entry])
);

export function getSkillCoverage(skillSlug: string): SkillCoverageEntry | undefined {
  return SKILL_COVERAGE_MAP[skillSlug];
}
