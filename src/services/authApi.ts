import { supabase } from './supabaseClient';
import { ApiError } from './apiClient';

const AUTH_FUNCTION_URL = (import.meta.env.VITE_AUTH_FUNCTION_URL as string | undefined)?.replace(/\/+$/, '');
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api';
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export async function authApiRequest<T>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; requireAuth?: boolean } = {}
): Promise<T> {
  const { method = 'GET', body, requireAuth = false } = options;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (AUTH_FUNCTION_URL && SUPABASE_ANON_KEY) {
    headers.apikey = SUPABASE_ANON_KEY;
  }

  if (requireAuth && supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) {
      throw new ApiError('Authentication session required.', 401, 'AUTH_REQUIRED');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const targetUrl = AUTH_FUNCTION_URL
    ? `${AUTH_FUNCTION_URL}${normalized}`
    : `${API_BASE}/auth${normalized}`;

  const resp = await fetch(targetUrl, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = (await resp.json().catch(() => ({}))) as { error?: string; code?: string };
  if (!resp.ok) {
    throw new ApiError(
      data.error || `Request failed (${resp.status})`,
      resp.status,
      data.code
    );
  }
  return data as T;
}
