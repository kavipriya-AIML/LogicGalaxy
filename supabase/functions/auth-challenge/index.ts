import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.46.1";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const CHALLENGE_TTL_SECONDS = 600; // 10 minutes
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;
const MAX_RESENDS_PER_HOUR = 5;
const SUPABASE_OTP_MARKER = "SUPABASE_OTP";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json",
    },
  });
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${"*".repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

function extractJwtSessionId(jwt: string): string | null {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { session_id?: unknown };
    return typeof payload.session_id === "string" && payload.session_id.length > 0
      ? payload.session_id
      : null;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

function getRouteSuffix(urlStr: string): string {
  const url = new URL(urlStr);
  const parts = url.pathname.split("/").filter(Boolean);
  const fnIdx = parts.indexOf("auth-challenge");
  if (fnIdx >= 0) {
    return "/" + parts.slice(fnIdx + 1).join("/");
  }
  return url.pathname;
}

async function triggerSupabaseOtpEmail(
  supabaseUrl: string,
  anonKey: string,
  email: string
): Promise<{ ok: boolean; error?: string }> {
  const resp = await fetch(`${supabaseUrl}/auth/v1/otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: anonKey,
    },
    body: JSON.stringify({
      email,
      create_user: false,
    }),
  });
  if (!resp.ok) {
    const errBody = (await resp.json().catch(() => ({}))) as {
      msg?: string;
      error_description?: string;
    };
    return {
      ok: false,
      error: errBody.error_description || errBody.msg || `Could not send verification email (HTTP ${resp.status}).`,
    };
  }
  return { ok: true };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const supabaseUrl = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

  const route = getRouteSuffix(req.url);

  if (route === "/config-status" && req.method === "GET") {
    return jsonResponse({
      supabaseConfigured: Boolean(supabaseUrl && anonKey && serviceRoleKey),
      emailDeliveryConfigured: Boolean(supabaseUrl && anonKey && serviceRoleKey),
      emailProvider: "supabase",
    });
  }

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse(
      {
        code: "SUPABASE_NOT_CONFIGURED",
        error: "Email service is not configured yet. Please contact the administrator.",
      },
      503
    );
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    // STEP 1: Password-first sign-in. Send OTP ONLY AFTER password validation succeeds!
    if (route === "/login" && req.method === "POST") {
      const body = (await req.json().catch(() => ({}))) as {
        email?: string;
        password?: string;
        rememberMe?: boolean;
      };
      const email = String(body.email ?? "").trim().toLowerCase();
      const password = String(body.password ?? "");
      const rememberMe = Boolean(body.rememberMe);

      if (!email || !password) {
        return jsonResponse({ error: "Please enter a valid email address and password." }, 400);
      }

      // Validate password against Supabase Auth
      const pwResp = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: anonKey,
        },
        body: JSON.stringify({ email, password }),
      });

      const pwData = (await pwResp.json().catch(() => ({}))) as {
        access_token?: string;
        error_code?: string;
        error_description?: string;
        msg?: string;
        user?: { id?: string; email?: string; email_confirmed_at?: string | null };
      };

      if (!pwResp.ok) {
        const msg = `${pwData.error_code ?? ""} ${pwData.error_description ?? ""} ${pwData.msg ?? ""}`.toLowerCase();
        if (msg.includes("email_not_confirmed") || msg.includes("email not confirmed")) {
          return jsonResponse(
            {
              code: "EMAIL_NOT_CONFIRMED",
              error: "Please verify your email address before signing in.",
            },
            403
          );
        }
        if (pwResp.status === 400 || pwResp.status === 401) {
          return jsonResponse({ error: "Invalid email or password." }, 401);
        }
        return jsonResponse(
          { error: "Authentication service is temporarily unavailable. Please try again." },
          503
        );
      }

      if (!pwData.user?.id || !pwData.user.email_confirmed_at) {
        return jsonResponse(
          {
            code: "EMAIL_NOT_CONFIRMED",
            error: "Please verify your email address before signing in.",
          },
          403
        );
      }

      const userId = pwData.user.id;
      const now = new Date();
      const nowIso = now.toISOString();
      const oneHourAgo = new Date(now.getTime() - 3600_000).toISOString();

      const { count } = await admin
        .from("login_challenges")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .gte("created_at", oneHourAgo);

      if ((count ?? 0) >= MAX_RESENDS_PER_HOUR) {
        return jsonResponse(
          {
            code: "RATE_LIMITED",
            error: "Too many verification codes requested. Please wait before trying again.",
          },
          429
        );
      }

      // Invalidate any prior unconsumed challenges for this user
      await admin
        .from("login_challenges")
        .update({ invalidated_at: nowIso })
        .eq("user_id", userId)
        .is("consumed_at", null)
        .is("invalidated_at", null);

      const { data: challengeRow, error: insErr } = await admin
        .from("login_challenges")
        .insert({
          user_id: userId,
          email: pwData.user.email ?? email,
          code_hash: SUPABASE_OTP_MARKER,
          code_salt: "supabase-auth",
          encrypted_session: "supabase-otp-reissue",
          remember_me: rememberMe,
          attempts: 0,
          max_attempts: MAX_ATTEMPTS,
          resend_count: 0,
          last_sent_at: nowIso,
          expires_at: new Date(now.getTime() + CHALLENGE_TTL_SECONDS * 1000).toISOString(),
        })
        .select("id")
        .single();

      if (insErr || !challengeRow) {
        return jsonResponse({ error: "Could not start verification challenge." }, 500);
      }

      const sent = await triggerSupabaseOtpEmail(supabaseUrl, anonKey, pwData.user.email ?? email);
      if (!sent.ok) {
        await admin
          .from("login_challenges")
          .update({ invalidated_at: new Date().toISOString() })
          .eq("id", challengeRow.id);
        return jsonResponse(
          { error: sent.error ?? "Could not send verification email right now. Please try again." },
          503
        );
      }

      return jsonResponse({
        challengeId: challengeRow.id,
        maskedEmail: maskEmail(pwData.user.email ?? email),
        expiresInSeconds: CHALLENGE_TTL_SECONDS,
        resendCooldownSeconds: RESEND_COOLDOWN_SECONDS,
      });
    }

    // STEP 2: Verify the real 6-digit email code & mark this specific session_id verified
    if (route === "/verify-login-code" && req.method === "POST") {
      const body = (await req.json().catch(() => ({}))) as {
        challengeId?: string;
        code?: string;
      };
      const challengeId = String(body.challengeId ?? "").trim();
      const code = String(body.code ?? "").trim();

      if (!challengeId || !/^\d{6}$/.test(code)) {
        return jsonResponse({ error: "Incorrect verification code. Please try again." }, 400);
      }

      const { data: ch, error: chErr } = await admin
        .from("login_challenges")
        .select("*")
        .eq("id", challengeId)
        .single();

      if (chErr || !ch || ch.consumed_at || ch.invalidated_at) {
        return jsonResponse({ error: "Code expired. Please request a new code." }, 400);
      }

      const now = new Date();
      if (new Date(ch.expires_at as string).getTime() <= now.getTime()) {
        await admin
          .from("login_challenges")
          .update({ invalidated_at: now.toISOString() })
          .eq("id", challengeId);
        return jsonResponse({ error: "Code expired. Please request a new code." }, 400);
      }

      if (Number(ch.attempts ?? 0) >= Number(ch.max_attempts ?? MAX_ATTEMPTS)) {
        await admin
          .from("login_challenges")
          .update({ invalidated_at: now.toISOString() })
          .eq("id", challengeId);
        return jsonResponse(
          { error: "Too many incorrect attempts. Please sign in again to request a new code." },
          429
        );
      }

      const verifyResp = await fetch(`${supabaseUrl}/auth/v1/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: anonKey,
        },
        body: JSON.stringify({
          email: ch.email,
          token: code,
          type: "email",
        }),
      });

      const verifyData = (await verifyResp.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        expires_at?: number;
        error_description?: string;
        msg?: string;
      };

      if (!verifyResp.ok || !verifyData.access_token || !verifyData.refresh_token) {
        const nextAttempts = Number(ch.attempts ?? 0) + 1;
        await admin
          .from("login_challenges")
          .update({
            attempts: nextAttempts,
            invalidated_at:
              nextAttempts >= Number(ch.max_attempts ?? MAX_ATTEMPTS)
                ? now.toISOString()
                : null,
          })
          .eq("id", challengeId);
        const text = `${verifyData.error_description ?? ""} ${verifyData.msg ?? ""}`.toLowerCase();
        return jsonResponse(
          {
            error: text.includes("expired")
              ? "Code expired. Please request a new code."
              : "Incorrect verification code. Please try again.",
          },
          400
        );
      }

      const sessionId = extractJwtSessionId(verifyData.access_token);
      if (!sessionId) {
        return jsonResponse({ error: "Could not verify login session." }, 500);
      }

      const nowIso = now.toISOString();
      await admin
        .from("login_challenges")
        .update({ consumed_at: nowIso })
        .eq("id", challengeId);

      const durationMs = ch.remember_me ? 30 * 86400_000 : 24 * 3600_000;
      await admin.from("verified_login_sessions").upsert(
        {
          user_id: ch.user_id,
          supabase_session_id: sessionId,
          verification_method: "password_email_otp",
          verified_at: nowIso,
          expires_at: new Date(now.getTime() + durationMs).toISOString(),
          revoked_at: null,
        },
        { onConflict: "user_id,supabase_session_id" }
      );

      return jsonResponse({
        accessToken: verifyData.access_token,
        refreshToken: verifyData.refresh_token,
        expiresAt: verifyData.expires_at,
        rememberMe: Boolean(ch.remember_me),
      });
    }

    // RESEND login code with 60s cooldown & old challenge invalidation
    if (route === "/resend-login-code" && req.method === "POST") {
      const body = (await req.json().catch(() => ({}))) as { challengeId?: string };
      const challengeId = String(body.challengeId ?? "").trim();
      if (!challengeId) {
        return jsonResponse({ error: "Invalid verification session." }, 400);
      }

      const { data: existing } = await admin
        .from("login_challenges")
        .select("*")
        .eq("id", challengeId)
        .single();

      if (!existing || existing.consumed_at) {
        return jsonResponse(
          { error: "This verification session is no longer active. Please sign in again." },
          400
        );
      }

      const now = new Date();
      const elapsedSec = (now.getTime() - new Date(existing.last_sent_at as string).getTime()) / 1000;
      if (elapsedSec < RESEND_COOLDOWN_SECONDS) {
        const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - elapsedSec);
        return jsonResponse({ error: `Please wait ${wait}s before requesting another code.` }, 429);
      }

      const nowIso = now.toISOString();
      await admin
        .from("login_challenges")
        .update({ invalidated_at: nowIso })
        .eq("user_id", existing.user_id)
        .is("consumed_at", null)
        .is("invalidated_at", null);

      const { data: fresh, error: freshErr } = await admin
        .from("login_challenges")
        .insert({
          user_id: existing.user_id,
          email: existing.email,
          code_hash: SUPABASE_OTP_MARKER,
          code_salt: "supabase-auth",
          encrypted_session: "supabase-otp-reissue",
          remember_me: Boolean(existing.remember_me),
          attempts: 0,
          max_attempts: MAX_ATTEMPTS,
          resend_count: Number(existing.resend_count ?? 0) + 1,
          last_sent_at: nowIso,
          expires_at: new Date(now.getTime() + CHALLENGE_TTL_SECONDS * 1000).toISOString(),
        })
        .select("id")
        .single();

      if (freshErr || !fresh) {
        return jsonResponse({ error: "Could not resend verification code." }, 500);
      }

      const sent = await triggerSupabaseOtpEmail(supabaseUrl, anonKey, existing.email as string);
      if (!sent.ok) {
        await admin
          .from("login_challenges")
          .update({ invalidated_at: new Date().toISOString() })
          .eq("id", fresh.id);
        return jsonResponse({ error: sent.error ?? "Could not resend verification code." }, 503);
      }

      return jsonResponse({
        challengeId: fresh.id,
        maskedEmail: maskEmail(existing.email as string),
        expiresInSeconds: CHALLENGE_TTL_SECONDS,
        resendCooldownSeconds: RESEND_COOLDOWN_SECONDS,
      });
    }

    // Complete freshly confirmed signup session
    if (route === "/complete-signup-verification" && req.method === "POST") {
      const token = extractBearer(req);
      if (!token) return jsonResponse({ error: "Missing Authorization Bearer token." }, 401);

      const body = (await req.json().catch(() => ({}))) as {
        displayName?: string;
        rememberMe?: boolean;
      };

      const { data, error } = await admin.auth.getUser(token);
      if (error || !data.user) {
        return jsonResponse({ error: "Invalid or expired session token." }, 401);
      }
      if (!data.user.email_confirmed_at) {
        return jsonResponse(
          { code: "EMAIL_NOT_CONFIRMED", error: "Email address has not been confirmed yet." },
          403
        );
      }

      const now = new Date();
      const confirmedAgeMs = now.getTime() - new Date(data.user.email_confirmed_at).getTime();
      if (confirmedAgeMs > 15 * 60_000) {
        return jsonResponse(
          {
            code: "LOGIN_VERIFICATION_REQUIRED",
            error: "Please sign in with your password to receive a login verification code.",
          },
          403
        );
      }

      const sessionId = extractJwtSessionId(token);
      if (!sessionId) {
        return jsonResponse({ error: "Session ID claim missing from access token." }, 400);
      }

      const durationMs = body.rememberMe ? 30 * 86400_000 : 24 * 3600_000;
      await admin.from("verified_login_sessions").upsert(
        {
          user_id: data.user.id,
          supabase_session_id: sessionId,
          verification_method: "signup_email_confirmation",
          verified_at: now.toISOString(),
          expires_at: new Date(now.getTime() + durationMs).toISOString(),
          revoked_at: null,
        },
        { onConflict: "user_id,supabase_session_id" }
      );

      if (body.displayName && body.displayName.trim()) {
        await admin
          .from("profiles")
          .update({ display_name: body.displayName.trim().slice(0, 80) })
          .eq("id", data.user.id);
      }

      return jsonResponse({ verified: true, userId: data.user.id });
    }

    // Check whether active Bearer session has completed verification
    if (route === "/session-status" && req.method === "GET") {
      const token = extractBearer(req);
      if (!token) return jsonResponse({ verified: false, error: "Missing token." }, 401);

      const { data, error } = await admin.auth.getUser(token);
      if (error || !data.user) {
        return jsonResponse({ verified: false, error: "Invalid or expired session token." }, 401);
      }
      const sessionId = extractJwtSessionId(token);
      if (!sessionId) {
        return jsonResponse({ verified: false, userId: data.user.id });
      }

      const { data: verifiedRow } = await admin
        .from("verified_login_sessions")
        .select("expires_at, revoked_at")
        .eq("user_id", data.user.id)
        .eq("supabase_session_id", sessionId)
        .single();

      const verified = Boolean(
        verifiedRow &&
          !verifiedRow.revoked_at &&
          new Date(verifiedRow.expires_at as string).getTime() > Date.now()
      );

      return jsonResponse({
        verified,
        userId: data.user.id,
        emailConfirmed: Boolean(data.user.email_confirmed_at),
      });
    }

    // Logout: revoke active verified session row server-side
    if (route === "/logout" && req.method === "POST") {
      const token = extractBearer(req);
      if (token) {
        const { data } = await admin.auth.getUser(token);
        const sessionId = extractJwtSessionId(token);
        if (data.user && sessionId) {
          await admin
            .from("verified_login_sessions")
            .update({ revoked_at: new Date().toISOString() })
            .eq("user_id", data.user.id)
            .eq("supabase_session_id", sessionId);
        }
      }
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ error: "Not found" }, 404);
  } catch (err) {
    console.error("[auth-challenge] Unexpected error:", err instanceof Error ? err.message : "error");
    return jsonResponse({ error: "Authentication service error. Please try again." }, 500);
  }
});
