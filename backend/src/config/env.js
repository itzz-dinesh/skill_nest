import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');

const hasSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
const requestedDriver = (process.env.DATA_DRIVER || 'auto').toLowerCase();
const dataDriver = requestedDriver === 'supabase' && hasSupabase
  ? 'supabase'
  : requestedDriver === 'auto' && hasSupabase
    ? 'supabase'
    : 'local';

export const env = {
  port: Number(process.env.PORT || 4000),
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_STUDIO_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  jwtSecret: process.env.JWT_SECRET || 'skill-nest-local-dev-secret-change-in-production',
  dataDriver,
  storePath: process.env.STORE_PATH || path.join(backendRoot, 'data', 'store.json'),
};

export function setRuntimeGeminiConfig({ apiKey, model }) {
  if (typeof apiKey === 'string') {
    env.geminiApiKey = apiKey.trim();
  }
  if (typeof model === 'string' && model.trim()) {
    env.geminiModel = model.trim();
  }
  if (process.env.NODE_ENV === 'test') return;

  const envPath = path.join(backendRoot, '.env');
  const existingLines = fs.existsSync(envPath)
    ? fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
    : [];

  const nextMap = new Map();
  for (const line of existingLines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const eq = trimmed.indexOf('=');
    nextMap.set(trimmed.slice(0, eq).trim(), trimmed.slice(eq + 1));
  }
  nextMap.set('GEMINI_API_KEY', env.geminiApiKey);
  nextMap.set('GEMINI_MODEL', env.geminiModel);

  const serialized = [...nextMap.entries()].map(([k, v]) => `${k}=${v}`).join('\n') + '\n';
  fs.writeFileSync(envPath, serialized, 'utf8');
}
