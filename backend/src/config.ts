import dotenv from 'dotenv';
import path from 'node:path';

// Load root .env if present, then backend/.env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });
dotenv.config();

const rawEmailProvider = (process.env.EMAIL_PROVIDER ?? 'supabase').toLowerCase();
const emailProvider: 'supabase' | 'resend' | 'brevo' | 'postmark' | 'none' =
  rawEmailProvider === 'supabase' ||
  rawEmailProvider === 'resend' ||
  rawEmailProvider === 'brevo' ||
  rawEmailProvider === 'postmark'
    ? rawEmailProvider
    : 'none';

export const config = {
  port: Number(process.env.PORT ?? 4000),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY ?? '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  authChallengeSecret: process.env.AUTH_CHALLENGE_SECRET ?? '',
  emailProvider,
  authEmailFrom: process.env.AUTH_EMAIL_FROM ?? '',
  resendApiKey: process.env.RESEND_API_KEY ?? '',
  brevoApiKey: process.env.BREVO_API_KEY ?? '',
  postmarkServerToken: process.env.POSTMARK_SERVER_TOKEN ?? '',
  aiProvider: (process.env.AI_PROVIDER ?? 'fallback') as 'ollama' | 'openai-compatible' | 'fallback',
  ollamaBaseUrl: (process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434').replace(/\/+$/, ''),
  ollamaModel: process.env.OLLAMA_MODEL ?? 'qwen3:4b',
  ollamaTimeoutMs: Number(process.env.OLLAMA_TIMEOUT_MS ?? 90000),
  aiApiBaseUrl: process.env.AI_API_BASE_URL ?? '',
  aiApiKey: process.env.AI_API_KEY ?? '',
  aiModel: process.env.AI_MODEL ?? '',
  // Optional server-only Google Cloud Text-to-Speech API key for natural ta-IN / en-IN neural voices
  googleCloudTtsApiKey: process.env.GOOGLE_CLOUD_TTS_API_KEY ?? '',
};

export const isSupabaseAdminConfigured = Boolean(
  config.supabaseUrl &&
    config.supabaseServiceRoleKey &&
    !config.supabaseUrl.includes('your-project')
);

export const isExternalEmailProviderConfigured = Boolean(
  config.authEmailFrom &&
    ((config.emailProvider === 'resend' && config.resendApiKey) ||
      (config.emailProvider === 'brevo' && config.brevoApiKey) ||
      (config.emailProvider === 'postmark' && config.postmarkServerToken))
);

export const isEmailDeliveryConfigured = Boolean(
  isExternalEmailProviderConfigured ||
    (config.emailProvider === 'supabase' && isSupabaseAdminConfigured && Boolean(config.supabaseAnonKey))
);
