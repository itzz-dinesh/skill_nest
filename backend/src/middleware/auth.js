import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { localStore, verifyToken } from '../services/dataStore.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (env.dataDriver === 'supabase') {
      const sb = createClient(env.supabaseUrl, env.supabaseAnonKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false },
      });
      const { data, error } = await sb.auth.getUser(token);
      if (error || !data?.user) {
        return res.status(401).json({ error: 'Invalid or expired session' });
      }
      req.db = sb;
      req.user = { id: data.user.id, email: data.user.email, role: 'student' };
      const { data: prof } = await sb.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
      if (prof?.is_suspended) {
        return res.status(403).json({ error: 'Account suspended by administrator' });
      }
      req.profile = prof || null;
      return next();
    }

    const decoded = verifyToken(token);
    if (!decoded?.sub) {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }
    const db = localStore.read();
    const user = db.users.find((u) => u.id === decoded.sub);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    const profile = db.profiles.find((p) => p.id === decoded.sub);
    if (profile?.is_suspended) {
      return res.status(403).json({ error: 'Account is currently suspended' });
    }
    req.user = { id: user.id, email: user.email, role: profile?.role || 'student' };
    req.profile = profile || null;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireAdmin(req, res, next) {
  if (!req.profile || req.profile.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required' });
  }
  return next();
}

export function requireHub(hub) {
  return (req, res, next) => {
    if (!req.profile || (req.profile.hub !== hub && req.profile.role !== 'admin')) {
      return res.status(403).json({ error: `Switch to ${hub} hub to perform this action` });
    }
    return next();
  };
}
