# Skill Nest 2.0 — AI-Based Career Development & Professional Networking Platform

**Tagline:** Learn Skills. Build Careers. Connect with Opportunities.

Skill Nest bridges students, job seekers, and skilled professionals (**Phase 1: Skill Hub**) with startups, business owners, and recruiters (**Phase 2: Business Hub**) through a transparent deterministic skill-matching engine, Gemini AI guidance, and LinkedIn-inspired professional networking.

## Quick Start (Local Mode — Zero Keys Required)

Skill Nest runs out-of-the-box with a persistent local JSON data store (`backend/data/store.json`) and a clearly labeled rule-based AI fallback, or connects directly to **Supabase PostgreSQL/Auth** and **Google Gemini API** when configured in `.env`.

1. **Backend**
   ```bash
   cd backend
   npm install
   npm start
   ```
   API runs on `http://localhost:4000`.

2. **Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   UI runs on `http://localhost:5173` (Vite proxies `/api` to `http://localhost:4000`).

3. **Connect Live Supabase & Gemini (Optional / Production)**
   - Run `supabase/schema.sql` (or `database/migrations/*.sql` + `database/seed.sql`) in your Supabase SQL Editor.
   - Copy `backend/.env.example` to `backend/.env` and fill `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `GEMINI_API_KEY`.
   - Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` if deploying frontend and backend separately.

## Implemented Features (All 20 Master Prompt Sections)

- **UI/UX**: Warm minimalist palette (`#F8F7F4`, `#FFFFFF`, `#315C4C`, `#A8B9A5`, `#E8DCCB`), 12px uniform corner radius, Light & Dark modes, English & Tamil (`தமிழ்`) localization, Framer Motion animations respecting `prefers-reduced-motion`.
- **Layout**: Sticky top bar (top-left profile dropdown, brand, global search, Skill/Business Hub switcher, notifications, settings), 3-column desktop grid, and fixed 5-tab bottom bar (`Home`, `Message`, `Post`, `Job`, `Connections`).
- **Auth & Roles**: Landing page, Registration with role selection (`Student`, `Job seeker`, `Skilled professional`, `Business owner`, `Recruiter`) + under-18 minor privacy safeguard, Google OAuth entry, Forgot/Reset/Change password, Account deletion.
- **Skill Hub**: Full editable profile + completion %, AI Career Assessment & Recommendations, Skill Gap Analysis, Personalized Weekly/Semester Roadmaps, Verified Free Course Finder (Microsoft Learn, Google, freeCodeCamp, Cisco, NPTEL, SWAYAM), ATS Resume Builder + PDF Print Export, AI Mock Interview (text + Web Speech API voice input), Project Portfolio CRUD, Job/Internship Finder, Learning Progress Tracker, Bilingual English/Tamil AI Career Mentor, AI Career Simulator.
- **Business Hub**: Business profile + verification workflow, Business Dashboard stats, Job Posting CRUD, Fairness-safe AI Talent Matching, Candidate Search, Portfolio Review, Interview Scheduling, 7-stage Recruitment Pipeline, Industry Skill Insights (separating live platform data from external themes).
- **Networking & Moderation**: Social feed (like, comment, save, share, edit/delete, report), messaging with attachments & block/privacy controls, connection requests & AI suggestions, real-time notification polling, Admin Dashboard (user suspension, business verification, job/post moderation, report resolution).

## Testing

```bash
cd backend
npm test
```
