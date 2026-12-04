import crypto from 'crypto';
import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { hashPassword, localStore, signToken, verifyPassword, createNotification } from '../services/dataStore.js';

const router = express.Router();

const ROLE_TO_HUB = {
  student: 'skill',
  job_seeker: 'skill',
  professional: 'skill',
  business_owner: 'business',
  recruiter: 'business',
  admin: 'business',
};

router.post('/register', async (req, res, next) => {
  try {
    const email = sanitizeString(req.body.email, 200).toLowerCase();
    const password = String(req.body.password || '');
    const name = sanitizeString(req.body.name, 120) || email.split('@')[0];
    const role = ROLE_TO_HUB[req.body.role] && req.body.role !== 'admin' ? req.body.role : 'student';
    const birthYear = req.body.birthYear ? Number(req.body.birthYear) : null;
    const currentYear = new Date().getFullYear();
    const isMinor = Boolean(birthYear && currentYear - birthYear < 18);

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    if (env.dataDriver === 'supabase') {
      const sb = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false } });
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) return res.status(400).json({ error: error.message });
      return res.status(201).json({
        user: data.user,
        session: data.session,
        message: data.session ? 'Account created' : 'Check your email to confirm registration.',
      });
    }

    const result = localStore.mutate((db) => {
      if (db.users.some((u) => u.email === email)) {
        return { error: 'An account with this email already exists' };
      }
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const hub = ROLE_TO_HUB[role] || 'skill';
      const [firstName, ...rest] = name.split(' ');
      const lastName = rest.join(' ');

      const user = {
        id,
        email,
        passwordHash: hashPassword(password),
        emailVerified: true,
        isDemo: false,
        createdAt: now,
      };
      const profile = {
        id,
        email,
        name,
        first_name: firstName || name,
        last_name: lastName,
        hub,
        role,
        headline: hub === 'business' ? 'Hiring Manager' : `${role.replace('_', ' ')} on Skill Nest`,
        about: '',
        city: '',
        state: '',
        country: '',
        education: '',
        company: '',
        skills: [],
        soft_skills: [],
        avatar_url: '',
        cover_url: '',
        is_minor: isMinor,
        birth_year: birthYear,
        is_suspended: false,
        profile_visibility: isMinor ? 'connections' : 'public',
        contact_visibility: 'private',
        is_demo: false,
        created_at: now,
        updated_at: now,
      };
      db.users.push(user);
      db.profiles.push(profile);
      if (hub === 'skill') {
        db.student_profiles.push({
          user_id: id,
          college: '',
          department: '',
          degree: '',
          year_of_study: '',
          graduation_year: '',
          status: role === 'job_seeker' ? 'job_seeker' : role === 'professional' ? 'professional' : 'student',
          preferred_field: '',
          work_experience: [],
          internships: [],
          achievements: [],
          languages_known: ['English'],
          contact_phone: '',
          github_url: '',
          portfolio_url: '',
          resume_url: '',
          career_interests: [],
          employment_preferences: isMinor ? ['Internship'] : ['Full-time', 'Internship'],
          updated_at: now,
        });
      } else {
        db.business_profiles.push({
          user_id: id,
          designation: role === 'recruiter' ? 'Recruiter' : 'Business Owner',
          working_field: '',
          company_name: '',
          industry_category: '',
          company_logo_url: '',
          company_cover_url: '',
          company_description: '',
          company_size: '',
          company_website: '',
          business_email: email,
          contact_phone: '',
          hiring_requirements: '',
          required_skills: [],
          company_location: '',
          professional_experience: '',
          verification_status: 'unverified',
          updated_at: now,
        });
      }
      db.user_settings.push({
        user_id: id,
        language: 'en',
        theme: 'light',
        email_notifications: true,
        push_notifications: true,
        profile_visibility: isMinor ? 'connections' : 'public',
        contact_visibility: 'private',
        messaging_permission: 'connections',
        blocked_user_ids: [],
        updated_at: now,
      });
      createNotification(db, {
        userId: id,
        type: 'welcome',
        title: 'Welcome to Skill Nest',
        body: isMinor
          ? 'Your profile uses enhanced under-18 privacy defaults. Complete your skills to begin!'
          : 'Complete your profile to unlock AI matching and networking.',
        link: 'profile',
      });
      const token = signToken({ sub: id, email, role });
      return { token, user: { id, email, role }, profile };
    });

    if (result.error) return res.status(409).json({ error: result.error });
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = sanitizeString(req.body.email, 200).toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    if (env.dataDriver === 'supabase') {
      const sb = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false } });
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return res.status(401).json({ error: error.message });
      return res.json({ token: data.session?.access_token, user: data.user, session: data.session });
    }

    const db = localStore.read();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const profile = db.profiles.find((p) => p.id === user.id);
    if (profile?.is_suspended) {
      return res.status(403).json({ error: 'Account suspended by administrator' });
    }
    const token = signToken({ sub: user.id, email: user.email, role: profile?.role || 'student' });
    return res.json({ token, user: { id: user.id, email: user.email, role: profile?.role }, profile });
  } catch (err) {
    return next(err);
  }
});

router.post('/google', async (req, res, next) => {
  try {
    if (env.dataDriver === 'supabase') {
      const sb = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false } });
      const { data, error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: env.frontendOrigin },
      });
      if (error) return res.status(400).json({ error: error.message });
      return res.json({ url: data.url });
    }

    // Local development Google sign-in creates or logs into a dedicated local OAuth test profile
    const email = sanitizeString(req.body.email, 200).toLowerCase() || 'google.learner@demo.skillnest.local';
    const name = sanitizeString(req.body.name, 120) || 'Meera Sundar';
    const role = ROLE_TO_HUB[req.body.role] && req.body.role !== 'admin' ? req.body.role : 'student';

    const result = localStore.mutate((db) => {
      let user = db.users.find((u) => u.email === email);
      if (!user) {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const hub = ROLE_TO_HUB[role] || 'skill';
        user = { id, email, passwordHash: hashPassword(crypto.randomBytes(16).toString('hex')), emailVerified: true, isDemo: true, createdAt: now };
        const profile = {
          id,
          email,
          name,
          first_name: name.split(' ')[0] || name,
          last_name: name.split(' ').slice(1).join(' '),
          hub,
          role,
          headline: 'Signed in via Google OAuth (Local Demo)',
          about: '',
          city: 'Chennai',
          state: 'Tamil Nadu',
          country: 'India',
          education: '',
          company: '',
          skills: ['javascript', 'html/css'],
          soft_skills: ['communication'],
          avatar_url: '',
          cover_url: '',
          is_minor: false,
          is_suspended: false,
          profile_visibility: 'public',
          contact_visibility: 'private',
          is_demo: true,
          created_at: now,
          updated_at: now,
        };
        db.users.push(user);
        db.profiles.push(profile);
        db.student_profiles.push({
          user_id: id,
          college: '',
          department: '',
          degree: '',
          year_of_study: '',
          graduation_year: '',
          status: 'student',
          preferred_field: 'Web Development',
          work_experience: [],
          internships: [],
          achievements: [],
          languages_known: ['English', 'Tamil'],
          contact_phone: '',
          github_url: '',
          portfolio_url: '',
          resume_url: '',
          career_interests: ['Web Developer'],
          employment_preferences: ['Internship', 'Full-time'],
          updated_at: now,
        });
        db.user_settings.push({
          user_id: id,
          language: 'en',
          theme: 'light',
          email_notifications: true,
          push_notifications: true,
          profile_visibility: 'public',
          contact_visibility: 'private',
          messaging_permission: 'connections',
          blocked_user_ids: [],
          updated_at: now,
        });
      }
      const profile = db.profiles.find((p) => p.id === user.id);
      const token = signToken({ sub: user.id, email: user.email, role: profile?.role || 'student' });
      return { token, user: { id: user.id, email: user.email, role: profile?.role }, profile };
    });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = sanitizeString(req.body.email, 200).toLowerCase();
    if (!email) return res.status(400).json({ error: 'Email is required' });
    if (env.dataDriver === 'supabase') {
      const sb = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false } });
      await sb.auth.resetPasswordForEmail(email, { redirectTo: env.frontendOrigin });
      return res.json({ message: 'If an account exists, a password reset link has been sent.' });
    }
    const resetCode = localStore.mutate((db) => {
      const user = db.users.find((u) => u.email === email);
      if (!user) return null;
      const code = crypto.randomBytes(3).toString('hex').toUpperCase();
      db.reset_tokens.push({ email, code, expiresAt: Date.now() + 15 * 60 * 1000 });
      return code;
    });
    return res.json({
      message: 'If an account exists, a reset verification code has been prepared.',
      ...(resetCode ? { demoResetCode: resetCode } : {}),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset-password', (req, res) => {
  const email = sanitizeString(req.body.email, 200).toLowerCase();
  const code = sanitizeString(req.body.code, 20).toUpperCase();
  const newPassword = String(req.body.newPassword || '');
  if (!email || !code || newPassword.length < 8) {
    return res.status(400).json({ error: 'Email, reset code, and 8+ character password are required' });
  }
  const ok = localStore.mutate((db) => {
    const entry = db.reset_tokens.find((r) => r.email === email && r.code === code && r.expiresAt > Date.now());
    if (!entry) return false;
    const user = db.users.find((u) => u.email === email);
    if (!user) return false;
    user.passwordHash = hashPassword(newPassword);
    db.reset_tokens = db.reset_tokens.filter((r) => r.email !== email);
    return true;
  });
  if (!ok) return res.status(400).json({ error: 'Invalid or expired reset code' });
  return res.json({ message: 'Password updated successfully. You may now log in.' });
});

router.post('/change-password', requireAuth, (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  const result = localStore.mutate((db) => {
    const user = db.users.find((u) => u.id === req.user.id);
    if (!user) return { error: 'User not found' };
    if (currentPassword && !verifyPassword(currentPassword, user.passwordHash)) {
      return { error: 'Current password is incorrect' };
    }
    user.passwordHash = hashPassword(newPassword);
    return { ok: true };
  });
  if (result.error) return res.status(400).json({ error: result.error });
  return res.json({ message: 'Password changed successfully' });
});

router.get('/me', requireAuth, (req, res) => {
  const db = localStore.read();
  const profile = db.profiles.find((p) => p.id === req.user.id) || req.profile;
  const studentProfile = db.student_profiles.find((s) => s.user_id === req.user.id) || null;
  const businessProfile = db.business_profiles.find((b) => b.user_id === req.user.id) || null;
  const settings = db.user_settings.find((s) => s.user_id === req.user.id) || null;
  return res.json({ user: req.user, profile, studentProfile, businessProfile, settings });
});

router.delete('/account', requireAuth, (req, res) => {
  const uid = req.user.id;
  localStore.mutate((db) => {
    db.users = db.users.filter((u) => u.id !== uid);
    db.profiles = db.profiles.filter((p) => p.id !== uid);
    db.student_profiles = db.student_profiles.filter((s) => s.user_id !== uid);
    db.business_profiles = db.business_profiles.filter((b) => b.user_id !== uid);
    db.posts = db.posts.filter((p) => p.owner !== uid);
    db.jobs = db.jobs.filter((j) => j.owner !== uid);
    db.applications = db.applications.filter((a) => a.candidate !== uid);
    db.connections = db.connections.filter((c) => c.requester_id !== uid && c.addressee_id !== uid);
    db.notifications = db.notifications.filter((n) => n.user_id !== uid);
    db.user_settings = db.user_settings.filter((s) => s.user_id !== uid);
  });
  return res.json({ message: 'Account deleted permanently' });
});

export default router;
