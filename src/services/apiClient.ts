import { supabase } from './supabaseClient';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function apiRequest<T>(
  path: string,
  options: { method?: 'GET' | 'POST' | 'DELETE'; body?: unknown; requireAuth?: boolean } = {}
): Promise<T> {
  const { method = 'GET', body, requireAuth = true } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (requireAuth) {
    const token = await getAccessToken();
    if (!token) {
      throw new ApiError('Authentication session required.', 401, 'AUTH_REQUIRED');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const resp = await fetch(`${API_BASE}${path}`, {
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
