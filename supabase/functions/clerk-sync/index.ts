import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createRemoteJWKSet, jwtVerify } from 'https://esm.sh/jose@5';

const CLERK_ISSUER = 'https://emerging-crayfish-2963.clerk.accounts.dev';
const JWKS = createRemoteJWKSet(new URL(`${CLERK_ISSUER}/.well-known/jwks.json`));

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function extractSessionId(token: string): string | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const norm = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { session_id?: string };
    return typeof payload.session_id === 'string' ? payload.session_id : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const authHeader = req.headers.get('authorization') ?? '';
  const clerkToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!clerkToken) return json({ error: 'Missing Clerk authorization token.' }, 401);

  let sub = '';
  let email = '';
  let name = '';
  try {
    const { payload } = await jwtVerify(clerkToken, JWKS, { issuer: CLERK_ISSUER });
    sub = typeof payload.sub === 'string' ? payload.sub : '';
    email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    name = typeof payload.name === 'string' ? payload.name.trim() : '';
  } catch {
    return json({ error: 'Invalid or expired Clerk token.' }, 401);
  }

  if (!sub || !email) {
    return json({ error: 'Clerk token is missing verified email claim.' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  let linkRes = await db.auth.admin.generateLink({ type: 'magiclink', email });
  if (linkRes.error || !linkRes.data?.properties?.hashed_token) {
    await db.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: {
        display_name: name || email.split('@')[0],
        clerk_user_id: sub,
      },
    });
    linkRes = await db.auth.admin.generateLink({ type: 'magiclink', email });
  }

  const hashedToken = linkRes.data?.properties?.hashed_token;
  const userId = linkRes.data?.user?.id;
  if (!hashedToken || !userId) {
    return json({ error: 'Could not prepare Supabase session.' }, 500);
  }

  const verifyResp = await fetch(`${supabaseUrl}/auth/v1/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: anonKey },
    body: JSON.stringify({ token_hash: hashedToken, type: 'magiclink' }),
  });
  const verifyData = (await verifyResp.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_at?: number;
  };
  if (!verifyResp.ok || !verifyData.access_token || !verifyData.refresh_token) {
    return json({ error: 'Could not mint verified Supabase session.' }, 500);
  }

  const sessionId = extractSessionId(verifyData.access_token);
  if (!sessionId) return json({ error: 'Session ID missing.' }, 500);

  await db.rpc('lg_mark_challenge_verified', {
    p_challenge_id: null,
    p_user_id: userId,
    p_session_id: sessionId,
    p_remember_me: true,
  });

  if (name) {
    await db
      .from('profiles')
      .update({ display_name: name.slice(0, 80) })
      .eq('id', userId)
      .or('display_name.is.null,display_name.eq.Explorer');
  }

  return json({
    accessToken: verifyData.access_token,
    refreshToken: verifyData.refresh_token,
    expiresAt: verifyData.expires_at,
    userId,
  });
});
