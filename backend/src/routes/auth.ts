import { Router } from 'express';
import { z } from 'zod';
import {
  config,
  isEmailDeliveryConfigured,
  isExternalEmailProviderConfigured,
  isSupabaseAdminConfigured,
} from '../config.js';
import { getSupabaseAdmin } from '../supabaseAdmin.js';
import {
  ConfiguredEmailSender,
  EmailNotConfiguredError,
  type EmailSender,
} from '../services/emailService.js';
import {
  CHALLENGE_TTL_SECONDS,
  createLoginChallenge,
  decryptPendingSession,
  encryptPendingSession,
  extractJwtSessionId,
  getChallengeEncryptionSecret,
  isSessionVerified,
  LoginChallengeError,
  maskEmail,
  MAX_ATTEMPTS,
  MAX_RESENDS_PER_HOUR,
  RESEND_COOLDOWN_SECONDS,
  resendLoginChallenge,
  SupabaseChallengeStore,
  verifyLoginChallenge,
  type ChallengeStore,
  type PendingSessionTokens,
} from '../services/loginChallengeService.js';

export type SupabaseOtpSender = (email: string) => Promise<void>;
export type SupabaseOtpVerifier = (
  email: string,
  code: string
) => Promise<{ ok: boolean; reason?: 'expired' | 'incorrect'; tokens?: PendingSessionTokens }>;

export interface PasswordVerificationResult {
  ok: boolean;
  reason?: 'invalid_credentials' | 'email_not_confirmed' | 'service_error';
  userId?: string;
  email?: string;
  tokens?: PendingSessionTokens;
}

export type PasswordVerifier = (email: string, password: string) => Promise<PasswordVerificationResult>;

export interface AuthRouterDeps {
  store?: ChallengeStore;
  emailSender?: EmailSender;
  emailProviderMode?: 'supabase' | 'external' | 'none';
  supabaseOtpSender?: SupabaseOtpSender;
  supabaseOtpVerifier?: SupabaseOtpVerifier;
  passwordVerifier?: PasswordVerifier;
  getEncryptionSecret?: () => string;
  resolveUserFromToken?: (token: string) => Promise<{
    userId: string;
    email: string | null;
    emailConfirmedAt: string | null;
  } | null>;
  isConfiguredOverride?: boolean;
  isEmailConfiguredOverride?: boolean;
  now?: () => Date;
}

const SUPABASE_OTP_MARKER = 'SUPABASE_OTP';

async function defaultSupabaseOtpSender(email: string): Promise<void> {
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    throw new EmailNotConfiguredError();
  }
  const resp = await fetch(`${config.supabaseUrl.replace(/\/+$/, '')}/auth/v1/otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.supabaseAnonKey,
    },
    body: JSON.stringify({
      email,
      create_user: false,
    }),
  });
  if (!resp.ok) {
    const errBody = (await resp.json().catch(() => ({}))) as { msg?: string; error_description?: string };
    throw new Error(errBody.error_description || errBody.msg || `Email OTP trigger failed (HTTP ${resp.status}).`);
  }
}

async function defaultSupabaseOtpVerifier(
  email: string,
  code: string
): Promise<{ ok: boolean; reason?: 'expired' | 'incorrect'; tokens?: PendingSessionTokens }> {
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    return { ok: false, reason: 'incorrect' };
  }
  const resp = await fetch(`${config.supabaseUrl.replace(/\/+$/, '')}/auth/v1/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.supabaseAnonKey,
    },
    body: JSON.stringify({
      email,
      token: code,
      type: 'email',
    }),
  });

  const data = (await resp.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_at?: number;
    error_description?: string;
    msg?: string;
    user?: { user_metadata?: { display_name?: string } };
  };

  if (!resp.ok || !data.access_token || !data.refresh_token) {
    const text = `${data.error_description ?? ''} ${data.msg ?? ''}`.toLowerCase();
    return { ok: false, reason: text.includes('expired') ? 'expired' : 'incorrect' };
  }

  const sessionId = extractJwtSessionId(data.access_token);
  if (!sessionId) {
    return { ok: false, reason: 'incorrect' };
  }

  return {
    ok: true,
    tokens: {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: data.expires_at,
      supabaseSessionId: sessionId,
      displayName: data.user?.user_metadata?.display_name,
    },
  };
}

const defaultStore = new SupabaseChallengeStore();
const defaultEmailSender = new ConfiguredEmailSender();

async function defaultPasswordVerifier(email: string, password: string): Promise<PasswordVerificationResult> {
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    return { ok: false, reason: 'service_error' };
  }

  const resp = await fetch(`${config.supabaseUrl.replace(/\/+$/, '')}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.supabaseAnonKey,
    },
    body: JSON.stringify({ email, password }),
  });

  const data = (await resp.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_at?: number;
    error?: string;
    error_code?: string;
    error_description?: string;
    msg?: string;
    user?: {
      id?: string;
      email?: string;
      email_confirmed_at?: string | null;
      user_metadata?: { display_name?: string };
    };
  };

  if (!resp.ok) {
    const msg = `${data.error_code ?? ''} ${data.error_description ?? ''} ${data.msg ?? ''}`.toLowerCase();
    if (msg.includes('email_not_confirmed') || msg.includes('email not confirmed')) {
      return { ok: false, reason: 'email_not_confirmed' };
    }
    if (resp.status === 400 || resp.status === 401) {
      return { ok: false, reason: 'invalid_credentials' };
    }
    return { ok: false, reason: 'service_error' };
  }

  if (!data.access_token || !data.refresh_token || !data.user?.id) {
    return { ok: false, reason: 'service_error' };
  }

  if (!data.user.email_confirmed_at) {
    return { ok: false, reason: 'email_not_confirmed' };
  }

  const sessionId = extractJwtSessionId(data.access_token);
  if (!sessionId) {
    return { ok: false, reason: 'service_error' };
  }

  return {
    ok: true,
    userId: data.user.id,
    email: data.user.email ?? email,
    tokens: {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: data.expires_at,
      supabaseSessionId: sessionId,
      displayName: data.user.user_metadata?.display_name,
    },
  };
}

async function defaultResolveUserFromToken(token: string) {
  const admin = getSupabaseAdmin();
  if (!admin) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  return {
    userId: data.user.id,
    email: data.user.email ?? null,
    emailConfirmedAt: data.user.email_confirmed_at ?? null,
  };
}

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(256),
  rememberMe: z.boolean().optional().default(false),
});

const verifyCodeSchema = z.object({
  challengeId: z.string().min(1).max(120),
  code: z.string().min(1).max(12),
});

const resendSchema = z.object({
  challengeId: z.string().min(1).max(120),
});

const completeSignupSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  rememberMe: z.boolean().optional().default(false),
});

function extractBearer(header?: string): string | null {
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

export function createAuthRouter(deps: AuthRouterDeps = {}) {
  const router = Router();
  const store = deps.store ?? defaultStore;
  const emailSender = deps.emailSender ?? defaultEmailSender;
  const otpSender = deps.supabaseOtpSender ?? defaultSupabaseOtpSender;
  const otpVerifier = deps.supabaseOtpVerifier ?? defaultSupabaseOtpVerifier;
  const passwordVerifier = deps.passwordVerifier ?? defaultPasswordVerifier;
  const getSecret = deps.getEncryptionSecret ?? getChallengeEncryptionSecret;
  const resolveUser = deps.resolveUserFromToken ?? defaultResolveUserFromToken;
  const getNow = deps.now ?? (() => new Date());

  const useSupabaseOtpMode = (): boolean => {
    if (deps.emailProviderMode) return deps.emailProviderMode === 'supabase';
    if (isExternalEmailProviderConfigured) return false;
    return config.emailProvider === 'supabase';
  };

  // Public capability check (never exposes secrets)
  router.get('/config-status', (_req, res) => {
    const supabaseConfigured =
      deps.isConfiguredOverride ?? (isSupabaseAdminConfigured && Boolean(config.supabaseAnonKey));
    const emailDeliveryConfigured = deps.isEmailConfiguredOverride ?? isEmailDeliveryConfigured;
    res.json({
      supabaseConfigured,
      emailDeliveryConfigured,
      emailProvider: config.emailProvider,
    });
  });

  // Step 1 of Sign In: validate password FIRST, send 6-digit email code ONLY if password succeeds
  router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid email address and password.' });
      return;
    }

    const configured =
      deps.isConfiguredOverride ?? (isSupabaseAdminConfigured && Boolean(config.supabaseAnonKey));
    if (!configured) {
      res.status(503).json({
        code: 'SUPABASE_NOT_CONFIGURED',
        error: 'Email service is not configured yet. Please contact the administrator.',
      });
      return;
    }

    const email = parsed.data.email.trim().toLowerCase();
    const { password, rememberMe } = parsed.data;

    try {
      const check = await passwordVerifier(email, password);
      if (!check.ok || !check.userId || !check.tokens) {
        if (check.reason === 'email_not_confirmed') {
          res.status(403).json({
            code: 'EMAIL_NOT_CONFIRMED',
            error: 'Please verify your email address before signing in.',
          });
          return;
        }
        if (check.reason === 'service_error') {
          res.status(503).json({
            error: 'Authentication service is temporarily unavailable. Please try again.',
          });
          return;
        }
        // Generic error prevents revealing whether the email exists and sends ZERO emails
        res.status(401).json({
          error: 'Invalid email or password.',
        });
        return;
      }

      if (useSupabaseOtpMode()) {
        const now = getNow();
        const nowIso = now.toISOString();
        const oneHourAgo = new Date(now.getTime() - 3600_000).toISOString();
        const recentCount = await store.countRecentSendsForUser(check.userId, oneHourAgo);
        if (recentCount >= MAX_RESENDS_PER_HOUR) {
          throw new LoginChallengeError(
            429,
            'RATE_LIMITED',
            'Too many verification codes requested. Please wait before trying again.'
          );
        }

        await store.invalidatePendingForUser(check.userId, nowIso);
        const encryptedSession = encryptPendingSession(check.tokens, getSecret());
        const stored = await store.insertChallenge({
          userId: check.userId,
          email: check.email ?? email,
          codeHash: SUPABASE_OTP_MARKER,
          codeSalt: 'supabase-auth',
          encryptedSession,
          rememberMe,
          attempts: 0,
          maxAttempts: MAX_ATTEMPTS,
          resendCount: 0,
          lastSentAt: nowIso,
          expiresAt: new Date(now.getTime() + CHALLENGE_TTL_SECONDS * 1000).toISOString(),
          consumedAt: null,
          invalidatedAt: null,
          createdAt: nowIso,
        });

        try {
          await otpSender(check.email ?? email);
        } catch (sendErr) {
          await store.updateChallenge(stored.id, { invalidatedAt: new Date().toISOString() });
          throw sendErr;
        }

        res.json({
          challengeId: stored.id,
          maskedEmail: maskEmail(check.email ?? email),
          expiresInSeconds: CHALLENGE_TTL_SECONDS,
          resendCooldownSeconds: RESEND_COOLDOWN_SECONDS,
        });
        return;
      }

      const challenge = await createLoginChallenge({
        store,
        emailSender,
        secret: getSecret(),
        userId: check.userId,
        email: check.email ?? email,
        tokens: check.tokens,
        rememberMe,
        now: getNow(),
      });

      res.json(challenge);
    } catch (err) {
      if (err instanceof EmailNotConfiguredError) {
        res.status(503).json({
          code: err.code,
          error: 'Email service is not configured yet. Please contact the administrator.',
        });
        return;
      }
      if (err instanceof LoginChallengeError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({
        error: 'Could not send verification email right now. Please try again later.',
      });
    }
  });

  // Step 2 of Sign In: verify single-use 6-digit code and release verified session tokens
  router.post('/verify-login-code', async (req, res) => {
    const parsed = verifyCodeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Incorrect verification code. Please try again.' });
      return;
    }

    try {
      const existing = await store.getChallengeById(parsed.data.challengeId);
      if (existing && existing.codeHash === SUPABASE_OTP_MARKER) {
        const now = getNow();
        if (existing.consumedAt || existing.invalidatedAt) {
          throw new LoginChallengeError(400, 'CHALLENGE_INVALID', 'Code expired. Please request a new code.');
        }
        if (new Date(existing.expiresAt).getTime() <= now.getTime()) {
          await store.updateChallenge(existing.id, { invalidatedAt: now.toISOString() });
          throw new LoginChallengeError(400, 'CODE_EXPIRED', 'Code expired. Please request a new code.');
        }
        if (existing.attempts >= existing.maxAttempts) {
          await store.updateChallenge(existing.id, { invalidatedAt: now.toISOString() });
          throw new LoginChallengeError(
            429,
            'TOO_MANY_ATTEMPTS',
            'Too many incorrect attempts. Please sign in again to request a new code.'
          );
        }

        const cleaned = parsed.data.code.trim();
        const verified = /^\d{6,8}$/.test(cleaned)
          ? await otpVerifier(existing.email, cleaned)
          : { ok: false as const, reason: 'incorrect' as const };

        if (!verified.ok || !verified.tokens) {
          const nextAttempts = existing.attempts + 1;
          await store.updateChallenge(existing.id, {
            attempts: nextAttempts,
            invalidatedAt: nextAttempts >= existing.maxAttempts ? now.toISOString() : undefined,
          });
          throw new LoginChallengeError(
            400,
            verified.reason === 'expired' ? 'CODE_EXPIRED' : 'CODE_INCORRECT',
            verified.reason === 'expired'
              ? 'Code expired. Please request a new code.'
              : 'Incorrect verification code. Please try again.'
          );
        }

        const nowIso = now.toISOString();
        await store.updateChallenge(existing.id, { consumedAt: nowIso });
        const sessionDurationMs = existing.rememberMe ? 30 * 86400_000 : 24 * 3600_000;
        await store.insertVerifiedSession({
          userId: existing.userId,
          supabaseSessionId: verified.tokens.supabaseSessionId,
          verificationMethod: 'password_email_otp',
          verifiedAt: nowIso,
          expiresAt: new Date(now.getTime() + sessionDurationMs).toISOString(),
          revokedAt: null,
        });

        res.json({
          accessToken: verified.tokens.accessToken,
          refreshToken: verified.tokens.refreshToken,
          expiresAt: verified.tokens.expiresAt,
          rememberMe: existing.rememberMe,
        });
        return;
      }

      const result = await verifyLoginChallenge({
        store,
        secret: getSecret(),
        challengeId: parsed.data.challengeId,
        code: parsed.data.code,
        now: getNow(),
      });
      res.json({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresAt: result.expiresAt,
        rememberMe: result.rememberMe,
      });
    } catch (err) {
      if (err instanceof LoginChallengeError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ error: 'Verification failed. Please try again.' });
    }
  });

  // Resend login verification code (invalidates previous code & enforces cooldown)
  router.post('/resend-login-code', async (req, res) => {
    const parsed = resendSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid verification session.' });
      return;
    }

    try {
      const existing = await store.getChallengeById(parsed.data.challengeId);
      if (existing && existing.codeHash === SUPABASE_OTP_MARKER) {
        const now = getNow();
        if (existing.consumedAt) {
          throw new LoginChallengeError(
            400,
            'CHALLENGE_INVALID',
            'This verification session is no longer active. Please sign in again.'
          );
        }
        const elapsedSec = (now.getTime() - new Date(existing.lastSentAt).getTime()) / 1000;
        if (elapsedSec < RESEND_COOLDOWN_SECONDS) {
          const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - elapsedSec);
          throw new LoginChallengeError(
            429,
            'RESEND_COOLDOWN',
            `Please wait ${wait}s before requesting another code.`
          );
        }

        const nowIso = now.toISOString();
        const tokens = decryptPendingSession(existing.encryptedSession, getSecret());
        await store.invalidatePendingForUser(existing.userId, nowIso);
        const fresh = await store.insertChallenge({
          userId: existing.userId,
          email: existing.email,
          codeHash: SUPABASE_OTP_MARKER,
          codeSalt: 'supabase-auth',
          encryptedSession: encryptPendingSession(tokens, getSecret()),
          rememberMe: existing.rememberMe,
          attempts: 0,
          maxAttempts: MAX_ATTEMPTS,
          resendCount: existing.resendCount + 1,
          lastSentAt: nowIso,
          expiresAt: new Date(now.getTime() + CHALLENGE_TTL_SECONDS * 1000).toISOString(),
          consumedAt: null,
          invalidatedAt: null,
          createdAt: nowIso,
        });
        await otpSender(existing.email);
        res.json({
          challengeId: fresh.id,
          maskedEmail: maskEmail(existing.email),
          expiresInSeconds: CHALLENGE_TTL_SECONDS,
          resendCooldownSeconds: RESEND_COOLDOWN_SECONDS,
        });
        return;
      }

      const next = await resendLoginChallenge({
        store,
        emailSender,
        secret: getSecret(),
        challengeId: parsed.data.challengeId,
        now: getNow(),
      });
      res.json(next);
    } catch (err) {
      if (err instanceof EmailNotConfiguredError) {
        res.status(503).json({
          code: err.code,
          error: 'Email service is not configured yet. Please contact the administrator.',
        });
        return;
      }
      if (err instanceof LoginChallengeError) {
        res.status(err.status).json({ code: err.code, error: err.message });
        return;
      }
      res.status(500).json({ error: 'Could not resend verification code.' });
    }
  });

  // Record a freshly confirmed signup session in verified_login_sessions
  router.post('/complete-signup-verification', async (req, res) => {
    const token = extractBearer(req.headers.authorization);
    if (!token) {
      res.status(401).json({ error: 'Missing Authorization Bearer token.' });
      return;
    }
    const parsed = completeSignupSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid signup completion payload.' });
      return;
    }

    const user = await resolveUser(token);
    if (!user) {
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }
    if (!user.emailConfirmedAt) {
      res.status(403).json({
        code: 'EMAIL_NOT_CONFIRMED',
        error: 'Email address has not been confirmed yet.',
      });
      return;
    }

    // Only allow fresh confirmations (within 15 minutes) to prevent using ordinary password login tokens here
    const now = getNow();
    const confirmedAgeMs = now.getTime() - new Date(user.emailConfirmedAt).getTime();
    if (confirmedAgeMs > 15 * 60_000) {
      res.status(403).json({
        code: 'LOGIN_VERIFICATION_REQUIRED',
        error: 'Please sign in with your password to receive a login verification code.',
      });
      return;
    }

    const sessionId = extractJwtSessionId(token);
    if (!sessionId) {
      res.status(400).json({ error: 'Session ID claim missing from access token.' });
      return;
    }

    const durationMs = parsed.data.rememberMe ? 30 * 86400_000 : 24 * 3600_000;
    await store.insertVerifiedSession({
      userId: user.userId,
      supabaseSessionId: sessionId,
      verificationMethod: 'signup_email_confirmation',
      verifiedAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + durationMs).toISOString(),
      revokedAt: null,
    });

    const admin = getSupabaseAdmin();
    if (admin && parsed.data.displayName) {
      await admin
        .from('profiles')
        .update({ display_name: parsed.data.displayName })
        .eq('id', user.userId);
    }

    res.json({ verified: true, userId: user.userId });
  });

  // Check whether the current Bearer session completed email verification
  router.get('/session-status', async (req, res) => {
    const token = extractBearer(req.headers.authorization);
    if (!token) {
      res.status(401).json({ verified: false, error: 'Missing token.' });
      return;
    }
    const user = await resolveUser(token);
    if (!user) {
      res.status(401).json({ verified: false, error: 'Invalid or expired session token.' });
      return;
    }
    const sessionId = extractJwtSessionId(token);
    const verified = await isSessionVerified(store, user.userId, sessionId, getNow());
    res.json({
      verified,
      userId: user.userId,
      emailConfirmed: Boolean(user.emailConfirmedAt),
    });
  });

  // Revoke active verified session server-side on logout
  router.post('/logout', async (req, res) => {
    const token = extractBearer(req.headers.authorization);
    if (!token) {
      res.json({ ok: true });
      return;
    }
    const user = await resolveUser(token);
    const sessionId = extractJwtSessionId(token);
    if (user && sessionId) {
      await store.revokeVerifiedSession(user.userId, sessionId, getNow().toISOString());
    }
    res.json({ ok: true });
  });

  return router;
}

export default createAuthRouter();
