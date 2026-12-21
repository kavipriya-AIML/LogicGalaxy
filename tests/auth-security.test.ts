import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { createAuthRouter } from '../backend/src/routes/auth.js';
import {
  extractJwtSessionId,
  InMemoryChallengeStore,
  isSessionVerified,
} from '../backend/src/services/loginChallengeService.js';
import type { EmailSender, EmailVerificationPayload } from '../backend/src/services/emailService.js';

const require = createRequire(import.meta.url);
const express = require('../backend/node_modules/express') as {
  (): { use: (...args: unknown[]) => void; (req: http.IncomingMessage, res: http.ServerResponse): void };
  json: () => unknown;
};

function makeFakeJwt(userId: string, sessionId: string): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ sub: userId, session_id: sessionId })).toString('base64url');
  return `${header}.${payload}.sig`;
}

function startTestServer(app: ReturnType<typeof express>): Promise<{ url: string; close: () => Promise<void> }> {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      resolve({
        url: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise<void>((res) => server.close(() => res())),
      });
    });
  });
}

test('extractJwtSessionId decodes session_id safely', () => {
  const jwt = makeFakeJwt('user-1', 'sess-abc-123');
  assert.equal(extractJwtSessionId(jwt), 'sess-abc-123');
  assert.equal(extractJwtSessionId('invalid.token'), null);
});

test('password-first login sends ZERO emails on wrong password and requires 6-digit code before access', async () => {
  const sentEmails: EmailVerificationPayload[] = [];
  let clockMs = Date.now();
  const userJwt = makeFakeJwt('user-1', 'sess-login-1');
  const store = new InMemoryChallengeStore();
  const emailSender: EmailSender = {
    async sendVerificationCode(payload) {
      sentEmails.push(payload);
    },
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/auth',
    createAuthRouter({
      store,
      emailSender,
      emailProviderMode: 'external',
      getEncryptionSecret: () => 'test-secret-key-at-least-32-chars-long!',
      isConfiguredOverride: true,
      isEmailConfiguredOverride: true,
      now: () => new Date(clockMs),
      passwordVerifier: async (email, password) => {
        if (email === 'student@example.com' && password === 'CorrectPass1') {
          return {
            ok: true,
            userId: 'user-1',
            email,
            tokens: {
              accessToken: userJwt,
              refreshToken: 'refresh-1',
              supabaseSessionId: 'sess-login-1',
              displayName: 'Maya',
            },
          };
        }
        return { ok: false, reason: 'invalid_credentials' };
      },
      resolveUserFromToken: async (token) => {
        if (token === userJwt) {
          return {
            userId: 'user-1',
            email: 'student@example.com',
            emailConfirmedAt: new Date(clockMs - 86400_000).toISOString(),
          };
        }
        return null;
      },
    })
  );

  const srv = await startTestServer(app);
  try {
    // 1. Wrong password -> 401 generic message, ZERO emails sent
    const badLogin = await fetch(`${srv.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@example.com', password: 'WrongPassword9' }),
    });
    assert.equal(badLogin.status, 401);
    const badBody = (await badLogin.json()) as { error: string };
    assert.equal(badBody.error, 'Invalid email or password.');
    assert.equal(sentEmails.length, 0);

    // 2. Non-existent email -> same generic message, ZERO emails sent (no enumeration)
    const unknownLogin = await fetch(`${srv.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@example.com', password: 'WrongPassword9' }),
    });
    assert.equal(unknownLogin.status, 401);
    assert.equal(((await unknownLogin.json()) as { error: string }).error, 'Invalid email or password.');
    assert.equal(sentEmails.length, 0);

    // 3. Correct password -> sends real 6-digit code, NEVER returns code or tokens
    const goodLogin = await fetch(`${srv.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@example.com', password: 'CorrectPass1', rememberMe: true }),
    });
    assert.equal(goodLogin.status, 200);
    const challengeBody = (await goodLogin.json()) as Record<string, unknown>;
    assert.ok(challengeBody.challengeId);
    assert.equal(challengeBody.accessToken, undefined);
    assert.equal(challengeBody.code, undefined);
    assert.equal(sentEmails.length, 1);
    const firstCode = sentEmails[0].code;
    assert.match(firstCode, /^\d{6}$/);

    // 4. Direct session-status check BEFORE code verification -> verified: false
    const preCheck = await fetch(`${srv.url}/api/auth/session-status`, {
      headers: { Authorization: `Bearer ${userJwt}` },
    });
    assert.equal(((await preCheck.json()) as { verified: boolean }).verified, false);
    assert.equal(await isSessionVerified(store, 'user-1', 'sess-login-1', new Date(clockMs)), false);

    // 5. Wrong code -> rejected with exact message
    const wrongCode = firstCode === '000000' ? '111111' : '000000';
    const badVerify = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challengeBody.challengeId, code: wrongCode }),
    });
    assert.equal(badVerify.status, 400);
    assert.equal(
      ((await badVerify.json()) as { error: string }).error,
      'Incorrect verification code. Please try again.'
    );

    // 6. Resend before cooldown -> 429
    const earlyResend = await fetch(`${srv.url}/api/auth/resend-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challengeBody.challengeId }),
    });
    assert.equal(earlyResend.status, 429);

    // 7. Resend after 65s -> sends new code, invalidates old code
    clockMs += 65_000;
    const resendOk = await fetch(`${srv.url}/api/auth/resend-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challengeBody.challengeId }),
    });
    assert.equal(resendOk.status, 200);
    const resendBody = (await resendOk.json()) as { challengeId: string };
    assert.equal(sentEmails.length, 2);
    const secondCode = sentEmails[1].code;

    // Old challenge must now fail even with the old accurate code!
    const oldAttempt = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challengeBody.challengeId, code: firstCode }),
    });
    assert.equal(oldAttempt.status, 400);
    assert.equal(
      ((await oldAttempt.json()) as { error: string }).error,
      'Code expired. Please request a new code.'
    );

    // 8. Verify with current valid code -> releases tokens & marks session verified
    const okVerify = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: resendBody.challengeId, code: secondCode }),
    });
    assert.equal(okVerify.status, 200);
    const verifiedTokens = (await okVerify.json()) as { accessToken: string; refreshToken: string };
    assert.equal(verifiedTokens.accessToken, userJwt);

    // 9. Replay of already-used code MUST fail (single-use)
    const replay = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: resendBody.challengeId, code: secondCode }),
    });
    assert.equal(replay.status, 400);

    // 10. Session status now verified: true
    const postCheck = await fetch(`${srv.url}/api/auth/session-status`, {
      headers: { Authorization: `Bearer ${userJwt}` },
    });
    assert.equal(((await postCheck.json()) as { verified: boolean }).verified, true);

    // 11. Logout revokes session server-side immediately
    await fetch(`${srv.url}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userJwt}` },
    });
    const afterLogout = await fetch(`${srv.url}/api/auth/session-status`, {
      headers: { Authorization: `Bearer ${userJwt}` },
    });
    assert.equal(((await afterLogout.json()) as { verified: boolean }).verified, false);
  } finally {
    await srv.close();
  }
});

test('expired login code and stale signup confirmation bypass are rejected', async () => {
  const sentEmails: EmailVerificationPayload[] = [];
  let clockMs = Date.now();
  const staleUserJwt = makeFakeJwt('user-2', 'sess-stale');
  const store = new InMemoryChallengeStore();

  const app = express();
  app.use(express.json());
  app.use(
    '/api/auth',
    createAuthRouter({
      store,
      emailProviderMode: 'external',
      emailSender: {
        async sendVerificationCode(p) {
          sentEmails.push(p);
        },
      },
      getEncryptionSecret: () => 'test-secret-key-at-least-32-chars-long!',
      isConfiguredOverride: true,
      isEmailConfiguredOverride: true,
      now: () => new Date(clockMs),
      passwordVerifier: async (email) => ({
        ok: true,
        userId: 'user-2',
        email,
        tokens: {
          accessToken: staleUserJwt,
          refreshToken: 'r2',
          supabaseSessionId: 'sess-stale',
        },
      }),
      resolveUserFromToken: async () => ({
        userId: 'user-2',
        email: 'old@example.com',
        emailConfirmedAt: new Date(clockMs - 3 * 3600_000).toISOString(), // confirmed 3 hours ago
      }),
    })
  );

  const srv = await startTestServer(app);
  try {
    const loginRes = await fetch(`${srv.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'old@example.com', password: 'Password123' }),
    });
    const { challengeId } = (await loginRes.json()) as { challengeId: string };
    const code = sentEmails[0].code;

    // Advance past 10-minute expiration
    clockMs += 11 * 60_000;
    const expRes = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId, code }),
    });
    assert.equal(expRes.status, 400);
    assert.equal(
      ((await expRes.json()) as { error: string }).error,
      'Code expired. Please request a new code.'
    );

    // Attempt to bypass per-login OTP using complete-signup-verification with old confirmation
    const bypassRes = await fetch(`${srv.url}/api/auth/complete-signup-verification`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${staleUserJwt}` },
      body: JSON.stringify({}),
    });
    assert.equal(bypassRes.status, 403);
  } finally {
    await srv.close();
  }
});

test('migration 005 enforces is_verified_login_session on private tables and locks login_challenges', () => {
  const sql = fs.readFileSync(
    path.resolve(process.cwd(), 'database', 'migrations', '005_password_email_mfa_auth.sql'),
    'utf8'
  );
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.login_challenges/i);
  assert.match(sql, /REVOKE ALL ON public\.login_challenges FROM anon, authenticated/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.is_verified_login_session/i);
  for (const tbl of [
    'profiles',
    'user_skills',
    'user_courses',
    'assessment_sessions',
    'assessment_answers',
    'mission_attempts',
    'code_drafts',
    'feedback',
    'user_achievements',
    'shared_reports',
  ]) {
    assert.ok(sql.includes(`ON public.${tbl}`), `Expected RLS update for public.${tbl}`);
  }
  assert.match(sql, /public\.is_verified_login_session\(\)/);
});

test('unverified accounts receive EMAIL_NOT_CONFIRMED and unconfigured server returns clean message', async () => {
  const sentEmails: EmailVerificationPayload[] = [];
  const store = new InMemoryChallengeStore();

  const appUnverified = express();
  appUnverified.use(express.json());
  appUnverified.use(
    '/api/auth',
    createAuthRouter({
      store,
      emailProviderMode: 'external',
      emailSender: {
        async sendVerificationCode(p) {
          sentEmails.push(p);
        },
      },
      getEncryptionSecret: () => 'test-secret-key-at-least-32-chars-long!',
      isConfiguredOverride: true,
      isEmailConfiguredOverride: true,
      passwordVerifier: async () => ({ ok: false, reason: 'email_not_confirmed' }),
    })
  );

  const srv1 = await startTestServer(appUnverified);
  try {
    const res = await fetch(`${srv1.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'new@example.com', password: 'Password123' }),
    });
    assert.equal(res.status, 403);
    const body = (await res.json()) as { code: string };
    assert.equal(body.code, 'EMAIL_NOT_CONFIRMED');
    assert.equal(sentEmails.length, 0);
  } finally {
    await srv1.close();
  }

  const appUnconfigured = express();
  appUnconfigured.use(express.json());
  appUnconfigured.use(
    '/api/auth',
    createAuthRouter({
      store,
      isConfiguredOverride: false,
      isEmailConfiguredOverride: false,
    })
  );

  const srv2 = await startTestServer(appUnconfigured);
  try {
    const res = await fetch(`${srv2.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@example.com', password: 'Password123' }),
    });
    assert.equal(res.status, 503);
    const body = (await res.json()) as { code: string; error: string };
    assert.equal(body.code, 'SUPABASE_NOT_CONFIGURED');
    assert.equal(body.error, 'Email service is not configured yet. Please contact the administrator.');
    assert.equal(body.error.includes('SUPABASE_SERVICE_ROLE_KEY'), false);
  } finally {
    await srv2.close();
  }
});

test('supabase-native OTP mode sends zero emails on wrong password and verifies after valid password', async () => {
  const triggered: string[] = [];
  const store = new InMemoryChallengeStore();
  const userJwt = makeFakeJwt('user-supa', 'sess-supa-1');
  const verifiedJwt = makeFakeJwt('user-supa', 'sess-supa-2');

  const app = express();
  app.use(express.json());
  app.use(
    '/api/auth',
    createAuthRouter({
      store,
      emailProviderMode: 'supabase',
      isConfiguredOverride: true,
      isEmailConfiguredOverride: true,
      getEncryptionSecret: () => 'test-secret-key-at-least-32-chars-long!',
      passwordVerifier: async (email, password) =>
        email === 'kavi@example.com' && password === 'StrongPass1'
          ? {
              ok: true,
              userId: 'user-supa',
              email,
              tokens: { accessToken: userJwt, refreshToken: 'r1', supabaseSessionId: 'sess-supa-1' },
            }
          : { ok: false, reason: 'invalid_credentials' },
      supabaseOtpSender: async (email) => {
        triggered.push(email);
      },
      supabaseOtpVerifier: async (email, code) =>
        email === 'kavi@example.com' && code === '654321'
          ? {
              ok: true,
              tokens: { accessToken: verifiedJwt, refreshToken: 'r2', supabaseSessionId: 'sess-supa-2' },
            }
          : { ok: false, reason: 'incorrect' },
      resolveUserFromToken: async () => ({
        userId: 'user-supa',
        email: 'kavi@example.com',
        emailConfirmedAt: new Date().toISOString(),
      }),
    })
  );

  const srv = await startTestServer(app);
  try {
    // Wrong password -> 0 OTP sends
    const bad = await fetch(`${srv.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'kavi@example.com', password: 'WrongPassword1' }),
    });
    assert.equal(bad.status, 401);
    assert.equal(triggered.length, 0);

    // Valid password -> triggers Supabase OTP
    const good = await fetch(`${srv.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'kavi@example.com', password: 'StrongPass1' }),
    });
    assert.equal(good.status, 200);
    assert.equal(triggered.length, 1);
    const { challengeId } = (await good.json()) as { challengeId: string };

    // Wrong code -> rejected
    const badCode = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId, code: '111111' }),
    });
    assert.equal(badCode.status, 400);

    // Valid code -> returns verified session tokens & marks verified_login_sessions
    const ok = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId, code: '654321' }),
    });
    assert.equal(ok.status, 200);
    const tok = (await ok.json()) as { accessToken: string };
    assert.equal(tok.accessToken, verifiedJwt);
    assert.equal(await isSessionVerified(store, 'user-supa', 'sess-supa-2'), true);

    // Replay blocked
    const replay = await fetch(`${srv.url}/api/auth/verify-login-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId, code: '654321' }),
    });
    assert.equal(replay.status, 400);
  } finally {
    await srv.close();
  }
});

test('frontend production bundle contains zero server email/auth secrets', () => {
  const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');
  if (!fs.existsSync(assetsDir)) return;
  const combined = fs
    .readdirSync(assetsDir)
    .filter((f) => f.endsWith('.js'))
    .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
    .join('\n');

  for (const forbidden of [
    'SUPABASE_SERVICE_ROLE_KEY',
    'AUTH_CHALLENGE_SECRET',
    'RESEND_API_KEY',
    'BREVO_API_KEY',
    'POSTMARK_SERVER_TOKEN',
  ]) {
    assert.equal(combined.includes(forbidden), false, `Secret identifier leaked in dist: ${forbidden}`);
  }
});
