import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';
import { getSupabaseAdmin } from '../supabaseAdmin.js';

export interface TutorAuthRequest extends Request {
  userId?: string;
  userEmail?: string | null;
}

function isLoopbackIp(rawIp: string | undefined): boolean {
  if (!rawIp) return false;
  const ip = rawIp.trim();
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}

/**
 * Verifies learner identity for AI Tutor endpoints without requiring
 * SUPABASE_SERVICE_ROLE_KEY during local development:
 * - If Authorization Bearer token is present:
 *   1. Uses Supabase admin client when configured.
 *   2. Otherwise verifies the JWT directly against Supabase /auth/v1/user using anon key.
 * - If no Bearer token is present:
 *   Allows strictly loopback requests when NODE_ENV !== 'production' (for Local Sandbox Mode).
 *   Rejects all non-loopback or production unauthenticated requests with HTTP 401.
 */
export async function requireTutorAuth(
  req: TutorAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Empty access token.' });
      return;
    }

    const admin = getSupabaseAdmin();
    if (admin) {
      try {
        const { data, error } = await admin.auth.getUser(token);
        if (error || !data.user) {
          res.status(401).json({ error: 'Invalid or expired session token.' });
          return;
        }
        req.userId = data.user.id;
        req.userEmail = data.user.email ?? null;
        next();
        return;
      } catch {
        res.status(401).json({ error: 'Token verification failed.' });
        return;
      }
    }

    if (config.supabaseUrl && config.supabaseAnonKey) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const cleanUrl = config.supabaseUrl.replace(/\/+$/, '');
        const resp = await fetch(`${cleanUrl}/auth/v1/user`, {
          method: 'GET',
          headers: {
            apikey: config.supabaseAnonKey,
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });
        if (!resp.ok) {
          res.status(401).json({ error: 'Invalid or expired session token.' });
          return;
        }
        const user = (await resp.json()) as { id?: string; email?: string | null };
        if (!user?.id) {
          res.status(401).json({ error: 'Token verification returned no user identity.' });
          return;
        }
        req.userId = user.id;
        req.userEmail = user.email ?? null;
        next();
        return;
      } catch {
        res.status(401).json({ error: 'Could not verify authentication token.' });
        return;
      } finally {
        clearTimeout(timeout);
      }
    }

    res.status(503).json({ error: 'Authentication service is not configured on the backend.' });
    return;
  }

  const remoteIp = req.socket?.remoteAddress ?? req.ip;
  if (process.env.NODE_ENV !== 'production' && isLoopbackIp(remoteIp)) {
    req.userId = `local-sandbox:${remoteIp ?? '127.0.0.1'}`;
    req.userEmail = null;
    next();
    return;
  }

  res.status(401).json({ error: 'Authentication required to use the AI Tutor.' });
}
