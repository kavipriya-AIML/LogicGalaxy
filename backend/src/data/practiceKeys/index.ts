import type { ServerQuestionAnswerKey } from '../multiSkillAnswerKeys.js';
import { LOGICAL_REASONING_PRACTICE_KEYS } from './logicalReasoning.js';
import { QUANTITATIVE_APTITUDE_PRACTICE_KEYS } from './quantitativeAptitude.js';
import { COMMUNICATION_PRACTICE_KEYS } from './communication.js';
import { PROBLEM_SOLVING_PRACTICE_KEYS } from './problemSolving.js';
import { TEAMWORK_PRACTICE_KEYS } from './teamwork.js';
import { LEADERSHIP_PRACTICE_KEYS } from './leadership.js';
import { TIME_MANAGEMENT_PRACTICE_KEYS } from './timeManagement.js';
import { PYTHON_PRACTICE_KEYS } from './python.js';
import { SQL_PRACTICE_KEYS } from './sql.js';
import { JAVASCRIPT_PRACTICE_KEYS } from './javascript.js';
import { JAVA_PRACTICE_KEYS } from './java.js';
import { DATA_SCIENCE_PRACTICE_KEYS } from './dataScience.js';
import { ACTIVE_LISTENING_ALL_KEYS } from './activeListening.js';
import { STRATEGIC_PRIORITIZATION_ALL_KEYS } from './strategicPrioritization.js';
import { INTERVIEW_WALKTHROUGHS_ALL_KEYS } from './interviewWalkthroughs.js';
import { GRAPHQL_ALL_KEYS } from './graphql.js';
import { PANDAS_ALL_KEYS } from './pandasDataframes.js';
import { BUSINESS_ANALYTICS_ALL_KEYS } from './businessAnalytics.js';

/**
 * Authoritative server-side answer keys for all 900 practice questions
 * across the 18 supported skills (plus 30 diagnostic keys for the 6 newly expanded skills).
 * NEVER bundle into the frontend build.
 */
export const ALL_PRACTICE_KEYS: Record<string, ServerQuestionAnswerKey> = {
  ...LOGICAL_REASONING_PRACTICE_KEYS,
  ...QUANTITATIVE_APTITUDE_PRACTICE_KEYS,
  ...COMMUNICATION_PRACTICE_KEYS,
  ...PROBLEM_SOLVING_PRACTICE_KEYS,
  ...TEAMWORK_PRACTICE_KEYS,
  ...LEADERSHIP_PRACTICE_KEYS,
  ...TIME_MANAGEMENT_PRACTICE_KEYS,
  ...PYTHON_PRACTICE_KEYS,
  ...SQL_PRACTICE_KEYS,
  ...JAVASCRIPT_PRACTICE_KEYS,
  ...JAVA_PRACTICE_KEYS,
  ...DATA_SCIENCE_PRACTICE_KEYS,
  ...ACTIVE_LISTENING_ALL_KEYS,
  ...STRATEGIC_PRIORITIZATION_ALL_KEYS,
  ...INTERVIEW_WALKTHROUGHS_ALL_KEYS,
  ...GRAPHQL_ALL_KEYS,
  ...PANDAS_ALL_KEYS,
  ...BUSINESS_ANALYTICS_ALL_KEYS,
};
