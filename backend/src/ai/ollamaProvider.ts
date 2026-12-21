import { getMentorPersona, type AIMentorRequest, type AIMentorResult, type AIProvider } from './provider.js';

export class OllamaProvider implements AIProvider {
  readonly name = 'Local Ollama';
  private baseUrl: string;
  private model: string;

  constructor(baseUrl: string, model: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.model = model;
  }

  async generateMentorFeedback(req: AIMentorRequest): Promise<AIMentorResult> {
    const persona = getMentorPersona(req.skillSlug);
    const systemPrompt = [
      `You are the LogicGalaxy ${persona}, a supportive, honest learning mentor for students.`,
      'Be concise (3-5 sentences), encouraging, and accurate.',
      'Do not immediately reveal full solutions; guide reasoning with one short follow-up question.',
      'Never invent facts about what the student was thinking; frame hypotheses cautiously.',
    ].join(' ');

    const userPrompt = [
      `Skill: ${req.skillSlug}`,
      req.conceptSlug ? `Concept: ${req.conceptSlug}` : '',
      req.missionTitle ? `Mission: ${req.missionTitle}` : '',
      req.objective ? `Objective: ${req.objective}` : '',
      req.code ? `Student Code:\n${req.code}` : '',
      req.errorMessage ? `Error: ${req.errorMessage}` : '',
      req.actualOutput ? `Output: ${req.actualOutput}` : '',
      req.studentQuestion ? `Student asks: ${req.studentQuestion}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const resp = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          stream: false,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });
      if (!resp.ok) {
        throw new Error(`Ollama returned HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as { message?: { content?: string } };
      const text = data.message?.content?.trim();
      if (!text) {
        throw new Error('Ollama returned an empty response');
      }
      return {
        message: text,
        source: 'ollama',
        modelLabel: `Ollama (${this.model})`,
        isFallback: false,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
