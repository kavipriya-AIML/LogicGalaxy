import { getMentorPersona, type AIMentorRequest, type AIMentorResult, type AIProvider } from './provider.js';

export class OpenAICompatibleProvider implements AIProvider {
  readonly name = 'Configured Student-Safe LLM';
  private baseUrl: string;
  private apiKey: string;
  private model: string;

  constructor(baseUrl: string, apiKey: string, model: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateMentorFeedback(req: AIMentorRequest): Promise<AIMentorResult> {
    const persona = getMentorPersona(req.skillSlug);
    const systemPrompt = [
      `You are the LogicGalaxy ${persona}, a supportive mentor for students.`,
      'Explain mistakes clearly, avoid giving away full answers immediately, and stay strictly on educational topics.',
      'Keep responses under 120 words and ask one short follow-up question.',
    ].join(' ');

    const userPrompt = [
      `Skill: ${req.skillSlug}`,
      req.conceptSlug ? `Concept: ${req.conceptSlug}` : '',
      req.missionTitle ? `Mission: ${req.missionTitle}` : '',
      req.code ? `Code:\n${req.code}` : '',
      req.errorMessage ? `Error: ${req.errorMessage}` : '',
      req.actualOutput ? `Output: ${req.actualOutput}` : '',
      req.studentQuestion ? `Student question: ${req.studentQuestion}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const resp = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          temperature: 0.3,
          max_tokens: 220,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });
      if (!resp.ok) {
        throw new Error(`LLM endpoint returned HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) {
        throw new Error('LLM endpoint returned an empty completion');
      }
      return {
        message: text,
        source: 'configured-llm',
        modelLabel: this.model,
        isFallback: false,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
