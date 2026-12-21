import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { getSupabaseAdmin } from '../supabaseAdmin.js';

const router = Router();

// Permanently delete the authenticated student's account and all cascading records
router.delete('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  const admin = getSupabaseAdmin()!;
  const { error } = await admin.auth.admin.deleteUser(req.userId!);
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json({ deleted: true });
});

export default router;
