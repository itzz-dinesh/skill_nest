# Skill Nest 2.0 System Architecture

## Overview
Skill Nest uses a **Client–Server modular REST architecture**:
- **Frontend (`frontend/`)**: React 19 + Vite + Tailwind CSS v4 + Framer Motion + Lucide React. Organized into `components/`, `pages/`, `services/`, and `utils/`.
- **Backend (`backend/`)**: Node.js + Express.js API with Helmet security headers, CORS allowlisting, rate limiting, JWT authentication, role-based authorization, structured logging, and centralized error handling.
- **Database (`supabase/` & `database/`)**: Relational PostgreSQL schema with UUID primary keys, foreign keys, unique constraints, indexes, and Row Level Security (RLS) policies, plus a local persistent JSON driver (`backend/src/services/dataStore.js`) when Supabase environment variables are absent.

## Two-Way Skill & Talent Matching
`backend/src/services/matchingService.js` performs deterministic skill matching between `profiles.skills` and career/job requirements:
- Computes exact/partial skill overlap, missing skills, and transparent match percentage.
- Explicitly excludes sensitive personal characteristics (religion, gender, caste, disability).
- Enforces under-18 minor privacy defaults and age-appropriate job filtering.

## AI Integration & Resilience
`backend/src/services/aiService.js` wraps Google Gemini (`generateContent` with `AbortSignal.timeout(25000)`, 1 retry on 5xx, and strict JSON validation). When `GEMINI_API_KEY` is unconfigured or unavailable, every endpoint returns a clearly labeled rule-based fallback (`source: 'rule-based-fallback'`).

## Planned Infrastructure Readiness (Not Yet Deployed)
- Horizontal stateless API scaling behind a cloud load balancer (Vercel frontend + Render/Cloud Run backend).
- Redis caching and dedicated object storage CDN when scaling beyond initial Supabase Storage & Postgres limits.
