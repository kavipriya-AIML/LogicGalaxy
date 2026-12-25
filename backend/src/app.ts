import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { isSupabaseAdminConfigured } from './config.js';
import aiRoutes from './routes/ai.js';
import tutorRoutes from './routes/tutor.js';
import assessmentRoutes from './routes/assessments.js';
import missionRoutes from './routes/missions.js';
import reportRoutes from './routes/reports.js';
import accountRoutes from './routes/account.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import sandboxRoutes from './routes/sandbox.js';

export function createApp() {
  const app = express();
  const sandboxApiEnabled =
    !isSupabaseAdminConfigured || process.env.ENABLE_SANDBOX_API === 'true';

  app.use(helmet());
  app.use(
    cors({
      origin: config.frontendUrl === '*' ? true : config.frontendUrl.split(',').map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  const sensitiveLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please wait a moment and try again.' },
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      supabaseConfigured: isSupabaseAdminConfigured,
      sandboxApiEnabled,
      aiProvider: config.aiProvider,
      timestamp: new Date().toISOString(),
    });
  });

  const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts, please wait a minute and try again.' },
  });

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/ai', sensitiveLimiter, aiRoutes);
  app.use('/api/tutor', sensitiveLimiter, tutorRoutes);
  app.use('/api/assessments', sensitiveLimiter, assessmentRoutes);
  app.use('/api/missions', sensitiveLimiter, missionRoutes);
  app.use('/api/reports', sensitiveLimiter, reportRoutes);
  app.use('/api/account', sensitiveLimiter, accountRoutes);
  app.use('/api/admin', sensitiveLimiter, adminRoutes);

  if (sandboxApiEnabled) {
    app.use('/api/sandbox', sensitiveLimiter, sandboxRoutes);
  }

  return app;
}
