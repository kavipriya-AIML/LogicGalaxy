export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

export function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const vis = local.slice(0, Math.min(2, local.length));
  return `${vis}${"*".repeat(Math.max(2, local.length - vis.length))}@${domain}`;
}

export function jwtSessionId(jwt: string): string | null {
  try {
    const p = jwt.split(".");
    if (p.length !== 3) return null;
    const b64 = p[1].replace(/-/g, "+").replace(/_/g, "/");
    const data = JSON.parse(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)));
    return typeof data.session_id === "string" && data.session_id ? data.session_id : null;
  } catch {
    return null;
  }
}

export function bearer(req: Request): string | null {
  const h = req.headers.get("authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() || null : null;
}

export async function sendOtp(url: string, key: string, email: string) {
  const r = await fetch(`${url}/auth/v1/otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key },
    body: JSON.stringify({ email, create_user: false }),
  });
  if (r.ok) return { ok: true };
  const e = await r.json().catch(() => ({}));
  return { ok: false, error: e.error_description || e.msg || `HTTP ${r.status}` };
}
