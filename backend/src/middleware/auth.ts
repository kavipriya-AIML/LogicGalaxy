import type { NextFunction, Request, Response } from 'express';
import { getSupabaseAdmin } from '../supabaseAdmin.js';
import {
  extractJwtSessionId,
  isSessionVerified,
  SupabaseChallengeStore,
  type ChallengeStore,
} from '../services/loginChallengeService.js';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string | null;
  sessionId?: string | null;
  isAdmin?: boolean;
}

const defaultStore = new SupabaseChallengeStore();

export function createRequireAuth(store: ChallengeStore = defaultStore) {
  return async function requireAuthHandler(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid Authorization Bearer token.' });
      return;
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Empty access token.' });
      return;
    }

    const admin = getSupabaseAdmin();
    if (!admin) {
      res.status(503).json({
        error: 'Supabase backend credentials are not configured on the server.',
      });
      return;
    }

    try {
      const { data, error } = await admin.auth.getUser(token);
      if (error || !data.user) {
        res.status(401).json({ error: 'Invalid or expired session token.' });
        return;
      }

      const sessionId = extractJwtSessionId(token);
      const verified = await isSessionVerified(store, data.user.id, sessionId);
      if (!verified) {
        res.status(403).json({
          code: 'EMAIL_VERIFICATION_REQUIRED',
          error: 'Complete email verification for this login session before accessing LogicGalaxy.',
        });
        return;
      }

      req.userId = data.user.id;
      req.userEmail = data.user.email ?? null;
      req.sessionId = sessionId;
      next();
    } catch {
      res.status(401).json({ error: 'Token verification failed.' });
    }
  };
}

// Express strictly requires 3 arguments (req, res, next) for normal middleware.
export const requireAuth = createRequireAuth();

export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'Supabase admin client unavailable.' });
    return;
  }

  const { data, error } = await admin
    .from('profiles')
    .select('is_admin')
    .eq('id', req.userId)
    .single();

  if (error || !data || data.is_admin !== true) {
    res.status(403).json({ error: 'Admin privileges required.' });
    return;
  }
  req.isAdmin = true;
  next();
}
