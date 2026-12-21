export interface AIMentorRequest {
  studentName?: string;
  skillSlug: string;
  conceptSlug?: string;
  missionTitle?: string;
  objective?: string;
  code?: string;
  errorMessage?: string;
  actualOutput?: string;
  isCorrect?: boolean;
  questionPrompt?: string;
  studentQuestion?: string;
  mistakeCategory?: string;
  hintsUsed?: number;
}

export interface AIMentorResult {
  message: string;
  followUpQuestion?: string;
  suggestedNextConcept?: string;
  source: 'ollama' | 'configured-llm' | 'rule-based-fallback';
  modelLabel: string;
  isFallback: boolean;
}

export interface AIProvider {
  readonly name: string;
  generateMentorFeedback(req: AIMentorRequest): Promise<AIMentorResult>;
}

export function getMentorPersona(skillSlug: string): string {
  switch (skillSlug) {
    case 'communication':
      return 'Communication Mentor';
    case 'quantitative-aptitude':
      return 'Aptitude Mentor';
    case 'logical-reasoning':
    case 'problem-solving':
      return 'Logic Mentor';
    case 'teamwork':
      return 'Teamwork Mentor';
    case 'leadership':
      return 'Leadership Mentor';
    case 'business-analytics':
    case 'decision-making':
    case 'project-management':
      return 'Business Mentor';
    default:
      return 'Coding Mentor';
  }
}
