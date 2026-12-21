import crypto from 'node:crypto';
import { getSupabaseAdmin } from '../supabaseAdmin.js';
import { config } from '../config.js';
import type { EmailSender } from './emailService.js';

export const CHALLENGE_TTL_SECONDS = 600; // 10 minutes
export const RESEND_COOLDOWN_SECONDS = 60;
export const MAX_ATTEMPTS = 5;
export const MAX_RESENDS_PER_HOUR = 5;

export interface PendingSessionTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
  supabaseSessionId: string;
  displayName?: string;
}

export interface StoredChallenge {
  id: string;
  userId: string;
  email: string;
  codeHash: string;
  codeSalt: string;
  encryptedSession: string;
  rememberMe: boolean;
  attempts: number;
  maxAttempts: number;
  resendCount: number;
  lastSentAt: string;
  expiresAt: string;
  consumedAt: string | null;
  invalidatedAt: string | null;
  createdAt: string;
}

export interface StoredVerifiedSession {
  userId: string;
  supabaseSessionId: string;
  verificationMethod: 'password_email_otp' | 'signup_email_confirmation';
  verifiedAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface ChallengeStore {
  invalidatePendingForUser(userId: string, nowIso: string): Promise<void>;
  countRecentSendsForUser(userId: string, sinceIso: string): Promise<number>;
  insertChallenge(challenge: Omit<StoredChallenge, 'id'>): Promise<StoredChallenge>;
  getChallengeById(id: string): Promise<StoredChallenge | null>;
  updateChallenge(id: string, patch: Partial<StoredChallenge>): Promise<void>;
  insertVerifiedSession(session: StoredVerifiedSession): Promise<void>;
  getVerifiedSession(userId: string, supabaseSessionId: string): Promise<StoredVerifiedSession | null>;
  revokeVerifiedSession(userId: string, supabaseSessionId: string, nowIso: string): Promise<void>;
}

export function extractJwtSessionId(jwt: string): string | null {
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      session_id?: unknown;
    };
    return typeof payload.session_id === 'string' && payload.session_id.length > 0
      ? payload.session_id
      : null;
  } catch {
    return null;
  }
}

export function hashVerificationCode(code: string, salt: string): string {
  return crypto.scryptSync(code, salt, 32).toString('hex');
}

export function verifyCodeHash(code: string, salt: string, expectedHash: string): boolean {
  const actualBuf = Buffer.from(hashVerificationCode(code, salt), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function deriveAesKey(secret: string): Buffer {
  return crypto.createHash('sha256').update(secret).digest();
}

export function encryptPendingSession(tokens: PendingSessionTokens, secret: string): string {
  const key = deriveAesKey(secret);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(tokens), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

export function decryptPendingSession(blob: string, secret: string): PendingSessionTokens {
  const [ivB64, tagB64, dataB64] = blob.split('.');
  if (!ivB64 || !tagB64 || !dataB64) {
    throw new Error('Malformed encrypted session payload.');
  }
  const key = deriveAesKey(secret);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
  const plain = Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64url')),
    decipher.final(),
  ]).toString('utf8');
  return JSON.parse(plain) as PendingSessionTokens;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

function generateSixDigitCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function getChallengeEncryptionSecret(): string {
  if (config.authChallengeSecret && config.authChallengeSecret.length >= 16) {
    return config.authChallengeSecret;
  }
  if (config.supabaseServiceRoleKey) {
    return crypto
      .createHash('sha256')
      .update(`logicgalaxy-challenge:${config.supabaseServiceRoleKey}`)
      .digest('hex');
  }
  throw new Error(
    'AUTH_CHALLENGE_SECRET is not configured on the server. Set a 32+ byte random secret in backend .env.'
  );
}

export class SupabaseChallengeStore implements ChallengeStore {
  private getClient() {
    const admin = getSupabaseAdmin();
    if (!admin) {
      throw new Error('Supabase admin client is not configured.');
    }
    return admin;
  }

  async invalidatePendingForUser(userId: string, nowIso: string): Promise<void> {
    await this.getClient()
      .from('login_challenges')
      .update({ invalidated_at: nowIso })
      .eq('user_id', userId)
      .is('consumed_at', null)
      .is('invalidated_at', null);
  }

  async countRecentSendsForUser(userId: string, sinceIso: string): Promise<number> {
    const { count } = await this.getClient()
      .from('login_challenges')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', sinceIso);
    return count ?? 0;
  }

  async insertChallenge(ch: Omit<StoredChallenge, 'id'>): Promise<StoredChallenge> {
    const { data, error } = await this.getClient()
      .from('login_challenges')
      .insert({
        user_id: ch.userId,
        email: ch.email,
        code_hash: ch.codeHash,
        code_salt: ch.codeSalt,
        encrypted_session: ch.encryptedSession,
        remember_me: ch.rememberMe,
        attempts: ch.attempts,
        max_attempts: ch.maxAttempts,
        resend_count: ch.resendCount,
        last_sent_at: ch.lastSentAt,
        expires_at: ch.expiresAt,
        consumed_at: ch.consumedAt,
        invalidated_at: ch.invalidatedAt,
      })
      .select('*')
      .single();
    if (error || !data) {
      throw new Error(error?.message ?? 'Failed to persist login challenge.');
    }
    return mapChallengeRow(data);
  }

  async getChallengeById(id: string): Promise<StoredChallenge | null> {
    const { data, error } = await this.getClient()
      .from('login_challenges')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) return null;
    return mapChallengeRow(data);
  }

  async updateChallenge(id: string, patch: Partial<StoredChallenge>): Promise<void> {
    const updateObj: Record<string, unknown> = {};
    if (patch.attempts !== undefined) updateObj.attempts = patch.attempts;
    if (patch.consumedAt !== undefined) updateObj.consumed_at = patch.consumedAt;
    if (patch.invalidatedAt !== undefined) updateObj.invalidated_at = patch.invalidatedAt;
    await this.getClient().from('login_challenges').update(updateObj).eq('id', id);
  }

  async insertVerifiedSession(session: StoredVerifiedSession): Promise<void> {
    const { error } = await this.getClient()
      .from('verified_login_sessions')
      .upsert(
        {
          user_id: session.userId,
          supabase_session_id: session.supabaseSessionId,
          verification_method: session.verificationMethod,
          verified_at: session.verifiedAt,
          expires_at: session.expiresAt,
          revoked_at: null,
        },
        { onConflict: 'user_id,supabase_session_id' }
      );
    if (error) {
      throw new Error(error.message);
    }
  }

  async getVerifiedSession(userId: string, supabaseSessionId: string): Promise<StoredVerifiedSession | null> {
    const { data, error } = await this.getClient()
      .from('verified_login_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('supabase_session_id', supabaseSessionId)
      .single();
    if (error || !data) return null;
    return {
      userId: data.user_id as string,
      supabaseSessionId: data.supabase_session_id as string,
      verificationMethod: data.verification_method as StoredVerifiedSession['verificationMethod'],
      verifiedAt: data.verified_at as string,
      expiresAt: data.expires_at as string,
      revokedAt: (data.revoked_at as string | null) ?? null,
    };
  }

  async revokeVerifiedSession(userId: string, supabaseSessionId: string, nowIso: string): Promise<void> {
    await this.getClient()
      .from('verified_login_sessions')
      .update({ revoked_at: nowIso })
      .eq('user_id', userId)
      .eq('supabase_session_id', supabaseSessionId);
  }
}

function mapChallengeRow(r: Record<string, unknown>): StoredChallenge {
  return {
    id: r.id as string,
    userId: r.user_id as string,
    email: r.email as string,
    codeHash: r.code_hash as string,
    codeSalt: r.code_salt as string,
    encryptedSession: r.encrypted_session as string,
    rememberMe: Boolean(r.remember_me),
    attempts: Number(r.attempts ?? 0),
    maxAttempts: Number(r.max_attempts ?? MAX_ATTEMPTS),
    resendCount: Number(r.resend_count ?? 0),
    lastSentAt: r.last_sent_at as string,
    expiresAt: r.expires_at as string,
    consumedAt: (r.consumed_at as string | null) ?? null,
    invalidatedAt: (r.invalidated_at as string | null) ?? null,
    createdAt: r.created_at as string,
  };
}

export class InMemoryChallengeStore implements ChallengeStore {
  private challenges = new Map<string, StoredChallenge>();
  private verifiedSessions = new Map<string, StoredVerifiedSession>();

  async invalidatePendingForUser(userId: string, nowIso: string): Promise<void> {
    for (const ch of this.challenges.values()) {
      if (ch.userId === userId && !ch.consumedAt && !ch.invalidatedAt) {
        ch.invalidatedAt = nowIso;
      }
    }
  }

  async countRecentSendsForUser(userId: string, sinceIso: string): Promise<number> {
    const since = new Date(sinceIso).getTime();
    let count = 0;
    for (const ch of this.challenges.values()) {
      if (ch.userId === userId && new Date(ch.createdAt).getTime() >= since) count++;
    }
    return count;
  }

  async insertChallenge(ch: Omit<StoredChallenge, 'id'>): Promise<StoredChallenge> {
    const row: StoredChallenge = { ...ch, id: crypto.randomUUID() };
    this.challenges.set(row.id, row);
    return row;
  }

  async getChallengeById(id: string): Promise<StoredChallenge | null> {
    return this.challenges.get(id) ?? null;
  }

  async updateChallenge(id: string, patch: Partial<StoredChallenge>): Promise<void> {
    const existing = this.challenges.get(id);
    if (existing) Object.assign(existing, patch);
  }

  async insertVerifiedSession(session: StoredVerifiedSession): Promise<void> {
    this.verifiedSessions.set(`${session.userId}:${session.supabaseSessionId}`, session);
  }

  async getVerifiedSession(userId: string, supabaseSessionId: string): Promise<StoredVerifiedSession | null> {
    return this.verifiedSessions.get(`${userId}:${supabaseSessionId}`) ?? null;
  }

  async revokeVerifiedSession(userId: string, supabaseSessionId: string, nowIso: string): Promise<void> {
    const existing = this.verifiedSessions.get(`${userId}:${supabaseSessionId}`);
    if (existing) existing.revokedAt = nowIso;
  }
}

export class LoginChallengeError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = 'LoginChallengeError';
  }
}

export async function createLoginChallenge(params: {
  store: ChallengeStore;
  emailSender: EmailSender;
  secret: string;
  userId: string;
  email: string;
  tokens: PendingSessionTokens;
  rememberMe: boolean;
  resendCount?: number;
  now?: Date;
}): Promise<{
  challengeId: string;
  maskedEmail: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
}> {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();
  const oneHourAgo = new Date(now.getTime() - 3600_000).toISOString();

  const recentCount = await params.store.countRecentSendsForUser(params.userId, oneHourAgo);
  if (recentCount >= MAX_RESENDS_PER_HOUR) {
    throw new LoginChallengeError(
      429,
      'RATE_LIMITED',
      'Too many verification codes requested. Please wait before trying again.'
    );
  }

  // Generate real random 6-digit code — NEVER log or return it!
  const code = generateSixDigitCode();
  const salt = crypto.randomBytes(16).toString('hex');
  const codeHash = hashVerificationCode(code, salt);
  const encryptedSession = encryptPendingSession(params.tokens, params.secret);
  const expiresAt = new Date(now.getTime() + CHALLENGE_TTL_SECONDS * 1000).toISOString();

  // Invalidate prior pending challenges before storing the new one
  await params.store.invalidatePendingForUser(params.userId, nowIso);

  const stored = await params.store.insertChallenge({
    userId: params.userId,
    email: params.email,
    codeHash,
    codeSalt: salt,
    encryptedSession,
    rememberMe: params.rememberMe,
    attempts: 0,
    maxAttempts: MAX_ATTEMPTS,
    resendCount: params.resendCount ?? 0,
    lastSentAt: nowIso,
    expiresAt,
    consumedAt: null,
    invalidatedAt: null,
    createdAt: nowIso,
  });

  try {
    await params.emailSender.sendVerificationCode({
      to: params.email,
      code,
      expiresMinutes: Math.round(CHALLENGE_TTL_SECONDS / 60),
      displayName: params.tokens.displayName,
    });
  } catch (err) {
    await params.store.updateChallenge(stored.id, { invalidatedAt: new Date().toISOString() });
    throw err;
  }

  return {
    challengeId: stored.id,
    maskedEmail: maskEmail(params.email),
    expiresInSeconds: CHALLENGE_TTL_SECONDS,
    resendCooldownSeconds: RESEND_COOLDOWN_SECONDS,
  };
}

export async function verifyLoginChallenge(params: {
  store: ChallengeStore;
  secret: string;
  challengeId: string;
  code: string;
  now?: Date;
}): Promise<{
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
  rememberMe: boolean;
}> {
  const now = params.now ?? new Date();
  const ch = await params.store.getChallengeById(params.challengeId);
  if (!ch || ch.consumedAt || ch.invalidatedAt) {
    throw new LoginChallengeError(
      400,
      'CHALLENGE_INVALID',
      'Code expired. Please request a new code.'
    );
  }

  if (new Date(ch.expiresAt).getTime() <= now.getTime()) {
    await params.store.updateChallenge(ch.id, { invalidatedAt: now.toISOString() });
    throw new LoginChallengeError(
      400,
      'CODE_EXPIRED',
      'Code expired. Please request a new code.'
    );
  }

  if (ch.attempts >= ch.maxAttempts) {
    await params.store.updateChallenge(ch.id, { invalidatedAt: now.toISOString() });
    throw new LoginChallengeError(
      429,
      'TOO_MANY_ATTEMPTS',
      'Too many incorrect attempts. Please sign in again to request a new code.'
    );
  }

  const trimmedCode = params.code.trim();
  const matches = /^\d{6}$/.test(trimmedCode) && verifyCodeHash(trimmedCode, ch.codeSalt, ch.codeHash);

  if (!matches) {
    const nextAttempts = ch.attempts + 1;
    await params.store.updateChallenge(ch.id, {
      attempts: nextAttempts,
      invalidatedAt: nextAttempts >= ch.maxAttempts ? now.toISOString() : undefined,
    });
    throw new LoginChallengeError(
      400,
      'CODE_INCORRECT',
      nextAttempts >= ch.maxAttempts
        ? 'Too many incorrect attempts. Please request a new code.'
        : 'Incorrect verification code. Please try again.'
    );
  }

  const tokens = decryptPendingSession(ch.encryptedSession, params.secret);
  const nowIso = now.toISOString();
  await params.store.updateChallenge(ch.id, { consumedAt: nowIso });

  const sessionDurationMs = ch.rememberMe ? 30 * 86400_000 : 24 * 3600_000;
  await params.store.insertVerifiedSession({
    userId: ch.userId,
    supabaseSessionId: tokens.supabaseSessionId,
    verificationMethod: 'password_email_otp',
    verifiedAt: nowIso,
    expiresAt: new Date(now.getTime() + sessionDurationMs).toISOString(),
    revokedAt: null,
  });

  return {
    userId: ch.userId,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresAt: tokens.expiresAt,
    rememberMe: ch.rememberMe,
  };
}

export async function resendLoginChallenge(params: {
  store: ChallengeStore;
  emailSender: EmailSender;
  secret: string;
  challengeId: string;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  const existing = await params.store.getChallengeById(params.challengeId);
  if (!existing || existing.consumedAt) {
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

  const tokens = decryptPendingSession(existing.encryptedSession, params.secret);
  return createLoginChallenge({
    store: params.store,
    emailSender: params.emailSender,
    secret: params.secret,
    userId: existing.userId,
    email: existing.email,
    tokens,
    rememberMe: existing.rememberMe,
    resendCount: existing.resendCount + 1,
    now,
  });
}

export async function isSessionVerified(
  store: ChallengeStore,
  userId: string,
  supabaseSessionId: string | null,
  now: Date = new Date()
): Promise<boolean> {
  if (!supabaseSessionId) return false;
  const row = await store.getVerifiedSession(userId, supabaseSessionId);
  if (!row || row.revokedAt) return false;
  return new Date(row.expiresAt).getTime() > now.getTime();
}
