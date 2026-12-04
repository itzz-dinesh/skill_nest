# Skill Nest 2.0 REST API Documentation

Base URL: `http://localhost:4000`

All `/api/*` endpoints (except `/api/auth/register`, `/api/auth/login`, `/api/auth/google`, `/api/auth/forgot-password`, `/api/auth/reset-password`, and `/api/capabilities`) require `Authorization: Bearer <token>`.

## Health & Capabilities
- `GET /health` — Service health, active `dataDriver` (`local` | `supabase`), and `aiMode` (`gemini` | `rule-based-fallback`).
- `GET /api/capabilities` — Feature availability flags for frontend boot.

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register with `name`, `email`, `password`, `role`, optional `birthYear`.
- `POST /api/auth/login` — Authenticate and receive JWT session token.
- `POST /api/auth/google` — Initiate Google OAuth (Supabase) or local demo OAuth.
- `POST /api/auth/forgot-password` & `POST /api/auth/reset-password` — Password recovery flow.
- `POST /api/auth/change-password` — Update password for authenticated user.
- `GET /api/auth/me` — Current user, profile, student/business sub-profile, and settings.
- `DELETE /api/auth/account` — Permanently remove account.

## Profiles & Settings (`/api/profiles`)
- `GET /api/profiles/me` & `PUT /api/profiles/me` — Read/update profile, student/business details, and completion score.
- `POST /api/profiles/switch-hub` — Switch active hub (`skill` | `business`; blocked for under-18 accounts switching to business).
- `GET /api/profiles/public/:id` — Respects `profile_visibility` and `contact_visibility` privacy controls.
- `GET /api/profiles/search` — Search public profiles.
- `GET /api/profiles/settings` & `PUT /api/profiles/settings` — Language (`en`/`ta`), theme (`light`/`dark`), visibility, messaging permissions.

## Skill Hub (`/api/skill-hub`)
- `GET /api/skill-hub/assessment` & `POST /api/skill-hub/assessment` — Save assessment & generate career recommendations.
- `POST /api/skill-hub/skill-gap` — Compare user skills against target role or `jobId`.
- `GET /api/skill-hub/roadmap`, `POST /api/skill-hub/roadmap`, `PATCH /api/skill-hub/roadmap/tasks/:id`.
- `GET/POST/PATCH/DELETE /api/skill-hub/learning-tasks`.
- `GET /api/skill-hub/courses`, `POST /api/skill-hub/courses/:id/save`, `POST /api/skill-hub/courses/:id/progress`.
- `GET/POST/PUT/DELETE /api/skill-hub/projects`, `GET/POST /api/skill-hub/certifications`.
- `GET/POST /api/skill-hub/resumes`, `POST /api/skill-hub/resumes/polish`.
- `GET /api/skill-hub/mock-interviews`, `POST /api/skill-hub/mock-interviews/start`, `POST /api/skill-hub/mock-interviews/:id/submit`.
- `POST /api/skill-hub/career-simulator`, `GET /api/skill-hub/progress`.

## Business Hub (`/api/business`)
- `GET /api/business/dashboard` — Recruitment statistics and pipeline counts.
- `GET /api/business/candidates/match/:jobId` — Deterministic skill matching (bias-free).
- `GET /api/business/candidates/search` — Filter candidates by keyword, skill, location.
- `POST /api/business/shortlist` — Toggle candidate shortlist.
- `GET /api/business/interviews`, `POST /api/business/interviews`, `PATCH /api/business/interviews/:id`.
- `GET /api/business/insights` — Platform skill demand vs supply & external reference themes.

## Jobs, Applications, Networking & AI
- `GET /api/jobs`, `POST /api/jobs`, `PUT /api/jobs/:id`, `POST /api/jobs/:id/save`, `POST /api/jobs/:id/apply`.
- `GET /api/applications`, `PATCH /api/applications/:id/status`.
- `GET/POST/PUT/DELETE /api/posts`, `POST /api/posts/:id/like`, `POST /api/posts/:id/save`, `POST /api/posts/:id/comments`.
- `GET /api/connections`, `GET /api/connections/suggestions`, `POST /api/connections/request`, `POST /api/connections/:id/respond`, `DELETE /api/connections/:id`.
- `GET /api/messages/conversations`, `GET /api/messages/conversations/:id`, `POST /api/messages/send`.
- `GET /api/notifications`, `POST /api/notifications/:id/read`, `POST /api/notifications/read-all`.
- `POST /api/users/:id/block`, `POST /api/reports`.
- `POST /api/ai`, `GET /api/ai/mentor/history`, `POST /api/ai/mentor`, `DELETE /api/ai/mentor/history/:id`.
- `GET /api/admin/overview`, `PATCH /api/admin/users/:id/suspend`, `PATCH /api/admin/businesses/:userId/verify`, `PATCH /api/admin/jobs/:id/moderate`, `PATCH /api/admin/posts/:id/moderate`, `PATCH /api/admin/reports/:id`.
