import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { getSupabaseAdmin } from '../supabaseAdmin.js';

const router = Router();

const createReportSchema = z.object({
  title: z.string().min(2).max(120).default('LogicGalaxy Skill Evidence Report'),
  snapshot: z.record(z.unknown()),
});

export function sanitizeReportSnapshot(snapshot: Record<string, unknown>): Record<string, unknown> {
  const sanitized = { ...snapshot };
  delete sanitized.email;
  delete sanitized.user_id;
  delete sanitized.userId;
  return sanitized;
}

router.post('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = createReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid report payload.' });
    return;
  }

  const admin = getSupabaseAdmin()!;
  // Strip private identity fields defensively before saving snapshot
  const sanitizedSnapshot = sanitizeReportSnapshot(parsed.data.snapshot);

  const token = crypto.randomBytes(16).toString('hex');
  const { data, error } = await admin
    .from('shared_reports')
    .insert({
      user_id: req.userId!,
      token,
      title: parsed.data.title,
      is_revoked: false,
      snapshot: sanitizedSnapshot,
    })
    .select()
    .single();

  if (error || !data) {
    res.status(500).json({ error: 'Failed to create shared report.' });
    return;
  }
  res.json(data);
});

router.post('/:id/revoke', requireAuth, async (req: AuthenticatedRequest, res) => {
  const admin = getSupabaseAdmin()!;
  const { error } = await admin
    .from('shared_reports')
    .update({ is_revoked: true })
    .eq('id', req.params.id)
    .eq('user_id', req.userId!);

  if (error) {
    res.status(500).json({ error: 'Failed to revoke report.' });
    return;
  }
  res.json({ revoked: true });
});

router.get('/:token', async (req, res) => {
  const admin = getSupabaseAdmin();
  if (!admin) {
    res.status(503).json({ error: 'Database not configured.' });
    return;
  }

  const { data, error } = await admin
    .from('shared_reports')
    .select('title, snapshot, created_at, is_revoked')
    .eq('token', req.params.token)
    .single();

  if (error || !data || data.is_revoked) {
    res.status(404).json({ error: 'Report not found or has been revoked by the student.' });
    return;
  }

  res.json({
    title: data.title,
    snapshot: sanitizeReportSnapshot((data.snapshot ?? {}) as Record<string, unknown>),
    createdAt: data.created_at,
  });
});

export default router;
