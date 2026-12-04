import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { pathToFileURL } from 'url';
import { env } from './src/config/env.js';
import { logInfo, requestLogger } from './src/config/logger.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';
import authRoutes from './src/routes/authRoutes.js';
import profileRoutes from './src/routes/profileRoutes.js';
import skillHubRoutes from './src/routes/skillHubRoutes.js';
import businessHubRoutes from './src/routes/businessHubRoutes.js';
import jobsAndAppsRoutes from './src/routes/jobsAndAppsRoutes.js';
import networkingRoutes from './src/routes/networkingRoutes.js';
import aiRoutes from './src/routes/aiRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: env.frontendOrigin.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: process.env.NODE_ENV === 'test' ? 1000 : 180,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );
  app.use(requestLogger);

  app.get('/', (_req, res) => {
    res.redirect(env.frontendOrigin.split(',')[0].trim());
  });

  app.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'skill-nest-api',
      dataDriver: env.dataDriver,
      aiMode: env.geminiApiKey ? 'gemini' : 'rule-based-fallback',
    });
  });

  app.get('/api/capabilities', (_req, res) => {
    res.json({
      dataDriver: env.dataDriver,
      supabaseEnabled: env.dataDriver === 'supabase',
      geminiEnabled: Boolean(env.geminiApiKey),
      demoAccountsAvailable: env.dataDriver === 'local',
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profiles', profileRoutes);
  app.use('/api/skill-hub', skillHubRoutes);
  app.use('/api/business', businessHubRoutes);
  app.use('/api', jobsAndAppsRoutes);
  app.use('/api', networkingRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

const app = createApp();

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(env.port, () => {
    logInfo('Skill Nest API ready', {
      port: env.port,
      dataDriver: env.dataDriver,
      aiMode: env.geminiApiKey ? 'gemini' : 'rule-based-fallback',
    });
  });
}

export default app;
