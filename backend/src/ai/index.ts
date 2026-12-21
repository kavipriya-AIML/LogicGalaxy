import { config } from '../config.js';
import type { AIMentorRequest, AIMentorResult, AIProvider } from './provider.js';
import { RuleBasedFallbackProvider } from './fallbackProvider.js';
import { OllamaProvider } from './ollamaProvider.js';
import { OpenAICompatibleProvider } from './openaiCompatProvider.js';

export type { AIMentorRequest, AIMentorResult, AIProvider };

const fallback = new RuleBasedFallbackProvider();

export function getActiveAIProvider(): AIProvider {
  if (config.aiProvider === 'ollama') {
    return new OllamaProvider(config.ollamaBaseUrl, config.ollamaModel);
  }
  if (config.aiProvider === 'openai-compatible' && config.aiApiBaseUrl && config.aiApiKey && config.aiModel) {
    return new OpenAICompatibleProvider(config.aiApiBaseUrl, config.aiApiKey, config.aiModel);
  }
  return fallback;
}

export async function generateMentorFeedbackWithFallback(req: AIMentorRequest): Promise<AIMentorResult> {
  const primary = getActiveAIProvider();
  if (primary === fallback) {
    return fallback.generateMentorFeedback(req);
  }
  try {
    return await primary.generateMentorFeedback(req);
  } catch (err) {
    console.warn(`[LogicGalaxy AI] Primary provider (${primary.name}) unavailable, using rule-based fallback:`, err);
    return fallback.generateMentorFeedback(req);
  }
}
