# Skill Nest 2.0 Deployment Guide

## 1. Database Setup (Supabase)
1. Create a new Supabase project.
2. Open the SQL Editor and execute `supabase/schema.sql`.
3. Execute `database/seed.sql` to populate the verified free course catalog and skill taxonomy.
4. Enable Email/Password and Google OAuth in **Authentication → Providers**.

## 2. Backend Deployment (Render / Railway / Fly.io)
1. Deploy the `backend/` directory with `npm install` and `npm start`.
2. Set environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `FRONTEND_ORIGIN=https://your-frontend.vercel.app`
   - `JWT_SECRET=<strong-random-secret>`

## 3. Frontend Deployment (Vercel)
1. Connect the `frontend/` root directory in Vercel.
2. Build command: `npm run build`, Output directory: `dist`.
3. Set environment variables:
   - `VITE_API_URL=https://your-backend-api.onrender.com`
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` (if using direct Supabase client features).
