import crypto from 'crypto';
import express from 'express';
import { env, setRuntimeGeminiConfig } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { localStore } from '../services/dataStore.js';
import { generateLegacyAiTask, generateMentorReply, verifyGeminiApiKey } from '../services/aiService.js';

const router = express.Router();

const LEGACY_TASKS = [
  'Career assessment',
  'Career roadmap',
  'Skill gap analysis',
  'Resume assistance',
  'Mock interview',
  'Career mentor',
  'Career simulator',
];

// Server-side Google AI Studio / Gemini key status & configuration (key never sent back to frontend)
router.get('/config', requireAuth, (_req, res) => {
  const key = env.geminiApiKey || '';
  return res.json({
    configured: Boolean(key),
    model: env.geminiModel,
    maskedKey: key ? `${key.slice(0, 4)}...${key.slice(-4)}` : '',
  });
});

router.post('/config', requireAuth, async (req, res) => {
  if (env.dataDriver !== 'local' && req.profile?.role !== 'admin') {
    return res.status(403).json({ error: 'Only administrators can update server AI configuration in production mode' });
  }
  const apiKey = sanitizeString(req.body?.apiKey || '', 300);
  const model = sanitizeString(req.body?.model || env.geminiModel || 'gemini-2.5-flash', 100);
  const skipVerify = Boolean(req.body?.skipVerify);

  if (!apiKey) {
    return res.status(400).json({ error: 'Google AI Studio API key is required' });
  }
  if (!skipVerify) {
    const check = await verifyGeminiApiKey(apiKey, model);
    if (!check.ok) {
      return res.status(400).json({ error: `Key verification failed: ${check.error}` });
    }
  }

  setRuntimeGeminiConfig({ apiKey, model });
  return res.json({
    configured: true,
    model: env.geminiModel,
    maskedKey: `${apiKey.slice(0, 4)}...${apiKey.slice(-4)}`,
    message: 'Google AI Studio API key verified and saved to backend configuration.',
  });
});

// Preserved starter endpoint /api/ai
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const task = req.body?.task;
    const input = sanitizeString(req.body?.input, 4000);
    if (!LEGACY_TASKS.includes(task) || !input) {
      return res.status(400).json({ error: 'Invalid task or empty input' });
    }
    const result = await generateLegacyAiTask({ task, input });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

// 6.12 Bilingual AI Career Mentor with Persistent History
router.get('/mentor/history', requireAuth, (req, res) => {
  const db = localStore.read();
  const sessions = db.ai_chat_history.filter((c) => c.user_id === req.user.id);
  return res.json({ sessions });
});

router.post('/mentor', requireAuth, async (req, res, next) => {
  try {
    const message = sanitizeString(req.body?.message, 2000);
    const language = req.body?.language === 'ta' ? 'ta' : 'en';
    const sessionId = req.body?.sessionId || null;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const dbSnap = localStore.read();
    const existing = sessionId ? dbSnap.ai_chat_history.find((c) => c.id === sessionId && c.user_id === req.user.id) : null;
    const reply = await generateMentorReply({
      message,
      language,
      profile: req.profile,
      history: existing?.messages || [],
    });

    const session = localStore.mutate((db) => {
      const now = new Date().toISOString();
      let target = sessionId ? db.ai_chat_history.find((c) => c.id === sessionId && c.user_id === req.user.id) : null;
      if (!target) {
        target = {
          id: crypto.randomUUID(),
          user_id: req.user.id,
          session_title: message.slice(0, 48),
          language,
          messages: [],
          created_at: now,
          updated_at: now,
        };
        db.ai_chat_history.unshift(target);
      }
      target.language = language;
      target.updated_at = now;
      target.messages.push(
        { id: crypto.randomUUID(), role: 'user', text: message, ts: now },
        { id: crypto.randomUUID(), role: 'assistant', text: reply.text, source: reply.source, ts: now }
      );
      return target;
    });

    return res.json({ session, reply });
  } catch (err) {
    return next(err);
  }
});

router.delete('/mentor/history/:id', requireAuth, (req, res) => {
  const removed = localStore.mutate((db) => {
    const before = db.ai_chat_history.length;
    db.ai_chat_history = db.ai_chat_history.filter((c) => !(c.id === req.params.id && c.user_id === req.user.id));
    return db.ai_chat_history.length < before;
  });
  if (!removed) return res.status(404).json({ error: 'Chat session not found' });
  return res.json({ deleted: true });
});

export default router;
