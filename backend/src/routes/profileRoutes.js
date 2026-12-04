import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { localStore } from '../services/dataStore.js';
import { computeProfileCompletion, normalizeSkills } from '../services/matchingService.js';

const router = express.Router();

router.get('/me', requireAuth, (req, res) => {
  const db = localStore.read();
  const profile = db.profiles.find((p) => p.id === req.user.id);
  const studentProfile = db.student_profiles.find((s) => s.user_id === req.user.id) || null;
  const businessProfile = db.business_profiles.find((b) => b.user_id === req.user.id) || null;
  const completion = computeProfileCompletion(profile, studentProfile, businessProfile);
  return res.json({ profile, studentProfile, businessProfile, completion });
});

router.put('/me', requireAuth, (req, res) => {
  const body = req.body || {};
  if (body.name !== undefined && !sanitizeString(body.name, 120)) {
    return res.status(400).json({ error: 'Full name is required' });
  }

  const updated = localStore.mutate((db) => {
    const idx = db.profiles.findIndex((p) => p.id === req.user.id);
    if (idx === -1) return null;
    const prev = db.profiles[idx];
    const now = new Date().toISOString();

    const firstName = body.first_name !== undefined ? sanitizeString(body.first_name, 60) : prev.first_name;
    const lastName = body.last_name !== undefined ? sanitizeString(body.last_name, 60) : prev.last_name;
    const combinedName = sanitizeString(body.name, 120) || `${firstName} ${lastName}`.trim() || prev.name;

    const nextProfile = {
      ...prev,
      name: combinedName,
      first_name: firstName || combinedName.split(' ')[0],
      last_name: lastName,
      hub: body.hub === 'business' || body.hub === 'skill' ? body.hub : prev.hub,
      headline: body.headline !== undefined ? sanitizeString(body.headline, 240) : prev.headline,
      about: body.about !== undefined ? sanitizeString(body.about, 2000) : prev.about,
      city: body.city !== undefined ? sanitizeString(body.city, 100) : prev.city,
      state: body.state !== undefined ? sanitizeString(body.state, 100) : prev.state,
      country: body.country !== undefined ? sanitizeString(body.country, 100) : prev.country,
      education: body.education !== undefined ? sanitizeString(body.education, 200) : prev.education,
      company: body.company !== undefined ? sanitizeString(body.company, 200) : prev.company,
      skills: body.skills !== undefined ? normalizeSkills(body.skills) : prev.skills,
      soft_skills: body.soft_skills !== undefined ? normalizeSkills(body.soft_skills) : prev.soft_skills,
      avatar_url: body.avatar_url !== undefined ? sanitizeString(body.avatar_url, 250000) : prev.avatar_url,
      cover_url: body.cover_url !== undefined ? sanitizeString(body.cover_url, 250000) : prev.cover_url,
      is_minor: body.is_minor !== undefined ? Boolean(body.is_minor) : prev.is_minor,
      profile_visibility: ['public', 'connections', 'private'].includes(body.profile_visibility)
        ? body.profile_visibility
        : prev.profile_visibility,
      contact_visibility: ['public', 'connections', 'private'].includes(body.contact_visibility)
        ? body.contact_visibility
        : prev.contact_visibility,
      updated_at: now,
    };
    db.profiles[idx] = nextProfile;

    let studentProfile = db.student_profiles.find((s) => s.user_id === req.user.id);
    if (body.studentProfile) {
      const sp = body.studentProfile;
      const nextSp = {
        user_id: req.user.id,
        college: sanitizeString(sp.college ?? studentProfile?.college ?? '', 200),
        department: sanitizeString(sp.department ?? studentProfile?.department ?? '', 120),
        degree: sanitizeString(sp.degree ?? studentProfile?.degree ?? '', 120),
        year_of_study: sanitizeString(sp.year_of_study ?? studentProfile?.year_of_study ?? '', 60),
        graduation_year: sanitizeString(sp.graduation_year ?? studentProfile?.graduation_year ?? '', 20),
        status: sanitizeString(sp.status ?? studentProfile?.status ?? 'student', 40),
        preferred_field: sanitizeString(sp.preferred_field ?? studentProfile?.preferred_field ?? '', 120),
        work_experience: Array.isArray(sp.work_experience) ? sp.work_experience : (studentProfile?.work_experience || []),
        internships: Array.isArray(sp.internships) ? sp.internships : (studentProfile?.internships || []),
        achievements: Array.isArray(sp.achievements) ? sp.achievements : normalizeSkills(sp.achievements ?? studentProfile?.achievements ?? []),
        languages_known: Array.isArray(sp.languages_known) ? sp.languages_known : normalizeSkills(sp.languages_known ?? studentProfile?.languages_known ?? ['English']),
        contact_phone: sanitizeString(sp.contact_phone ?? studentProfile?.contact_phone ?? '', 40),
        github_url: sanitizeString(sp.github_url ?? studentProfile?.github_url ?? '', 300),
        portfolio_url: sanitizeString(sp.portfolio_url ?? studentProfile?.portfolio_url ?? '', 300),
        resume_url: sanitizeString(sp.resume_url ?? studentProfile?.resume_url ?? '', 250000),
        career_interests: normalizeSkills(sp.career_interests ?? studentProfile?.career_interests ?? []),
        employment_preferences: Array.isArray(sp.employment_preferences) ? sp.employment_preferences : (studentProfile?.employment_preferences || ['Full-time']),
        updated_at: now,
      };
      const spIdx = db.student_profiles.findIndex((s) => s.user_id === req.user.id);
      if (spIdx === -1) db.student_profiles.push(nextSp);
      else db.student_profiles[spIdx] = nextSp;
      studentProfile = nextSp;
    }

    let businessProfile = db.business_profiles.find((b) => b.user_id === req.user.id);
    if (body.businessProfile) {
      const bp = body.businessProfile;
      const nextBp = {
        user_id: req.user.id,
        designation: sanitizeString(bp.designation ?? businessProfile?.designation ?? '', 120),
        working_field: sanitizeString(bp.working_field ?? businessProfile?.working_field ?? '', 120),
        company_name: sanitizeString(bp.company_name ?? businessProfile?.company_name ?? nextProfile.company, 160),
        industry_category: sanitizeString(bp.industry_category ?? businessProfile?.industry_category ?? '', 120),
        company_logo_url: sanitizeString(bp.company_logo_url ?? businessProfile?.company_logo_url ?? '', 250000),
        company_cover_url: sanitizeString(bp.company_cover_url ?? businessProfile?.company_cover_url ?? '', 250000),
        company_description: sanitizeString(bp.company_description ?? businessProfile?.company_description ?? '', 2000),
        company_size: sanitizeString(bp.company_size ?? businessProfile?.company_size ?? '', 60),
        company_website: sanitizeString(bp.company_website ?? businessProfile?.company_website ?? '', 300),
        business_email: sanitizeString(bp.business_email ?? businessProfile?.business_email ?? nextProfile.email, 200),
        contact_phone: sanitizeString(bp.contact_phone ?? businessProfile?.contact_phone ?? '', 40),
        hiring_requirements: sanitizeString(bp.hiring_requirements ?? businessProfile?.hiring_requirements ?? '', 1500),
        required_skills: normalizeSkills(bp.required_skills ?? businessProfile?.required_skills ?? []),
        company_location: sanitizeString(bp.company_location ?? businessProfile?.company_location ?? '', 160),
        professional_experience: sanitizeString(bp.professional_experience ?? businessProfile?.professional_experience ?? '', 200),
        verification_status: bp.request_verification && businessProfile?.verification_status !== 'verified'
          ? 'pending'
          : (businessProfile?.verification_status || 'unverified'),
        updated_at: now,
      };
      const bpIdx = db.business_profiles.findIndex((b) => b.user_id === req.user.id);
      if (bpIdx === -1) db.business_profiles.push(nextBp);
      else db.business_profiles[bpIdx] = nextBp;
      businessProfile = nextBp;
      if (nextBp.company_name) {
        nextProfile.company = nextBp.company_name;
      }
    }

    return {
      profile: nextProfile,
      studentProfile,
      businessProfile,
      completion: computeProfileCompletion(nextProfile, studentProfile, businessProfile),
    };
  });

  if (!updated) return res.status(404).json({ error: 'Profile not found' });
  return res.json(updated);
});

router.post('/switch-hub', requireAuth, (req, res) => {
  const targetHub = req.body.hub;
  if (!['skill', 'business'].includes(targetHub)) {
    return res.status(400).json({ error: 'Hub must be skill or business' });
  }
  const result = localStore.mutate((db) => {
    const profile = db.profiles.find((p) => p.id === req.user.id);
    if (!profile) return null;
    if (profile.is_minor && targetHub === 'business') {
      return { error: 'Business Hub is restricted to verified adult accounts (18+)' };
    }
    profile.hub = targetHub;
    profile.updated_at = new Date().toISOString();
    if (targetHub === 'business' && !db.business_profiles.some((b) => b.user_id === req.user.id)) {
      db.business_profiles.push({
        user_id: req.user.id,
        designation: 'Hiring Lead',
        working_field: '',
        company_name: profile.company || '',
        industry_category: '',
        company_logo_url: '',
        company_cover_url: '',
        company_description: '',
        company_size: '',
        company_website: '',
        business_email: profile.email,
        contact_phone: '',
        hiring_requirements: '',
        required_skills: [],
        company_location: profile.city || '',
        professional_experience: '',
        verification_status: 'unverified',
        updated_at: new Date().toISOString(),
      });
    }
    if (targetHub === 'skill' && !db.student_profiles.some((s) => s.user_id === req.user.id)) {
      db.student_profiles.push({
        user_id: req.user.id,
        college: '',
        department: '',
        degree: '',
        year_of_study: '',
        graduation_year: '',
        status: 'professional',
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
        employment_preferences: ['Full-time'],
        updated_at: new Date().toISOString(),
      });
    }
    return { profile };
  });

  if (!result) return res.status(404).json({ error: 'Profile not found' });
  if (result.error) return res.status(403).json({ error: result.error });
  return res.json(result);
});

router.get('/public/:id', requireAuth, (req, res) => {
  const db = localStore.read();
  const target = db.profiles.find((p) => p.id === req.params.id);
  if (!target || target.is_suspended) return res.status(404).json({ error: 'Profile not found' });

  const isOwn = target.id === req.user.id;
  const isConnected = db.connections.some(
    (c) =>
      c.status === 'accepted' &&
      ((c.requester_id === req.user.id && c.addressee_id === target.id) ||
        (c.addressee_id === req.user.id && c.requester_id === target.id))
  );

  if (!isOwn && target.profile_visibility === 'private') {
    return res.status(403).json({ error: 'This profile is private' });
  }
  if (!isOwn && target.profile_visibility === 'connections' && !isConnected && req.profile?.role !== 'admin') {
    return res.status(403).json({ error: 'Profile visible to connections only' });
  }

  const canSeeContact =
    isOwn ||
    (!target.is_minor &&
      (target.contact_visibility === 'public' || (target.contact_visibility === 'connections' && isConnected)));

  const studentProfile = db.student_profiles.find((s) => s.user_id === target.id);
  const businessProfile = db.business_profiles.find((b) => b.user_id === target.id);
  const projects = db.projects.filter((p) => p.owner === target.id);
  const certifications = db.certifications.filter((c) => c.user_id === target.id);

  return res.json({
    profile: {
      ...target,
      email: canSeeContact ? target.email : undefined,
    },
    studentProfile: studentProfile
      ? {
          ...studentProfile,
          contact_phone: canSeeContact ? studentProfile.contact_phone : undefined,
        }
      : null,
    businessProfile,
    projects,
    certifications,
    isConnected,
  });
});

router.get('/search', requireAuth, (req, res) => {
  const q = sanitizeString(req.query.q || '', 120).toLowerCase();
  const hub = req.query.hub;
  const db = localStore.read();
  const list = db.profiles
    .filter((p) => !p.is_suspended && p.profile_visibility !== 'private')
    .filter((p) => !hub || p.hub === hub)
    .filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.headline.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        (p.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    })
    .map((p) => ({
      id: p.id,
      name: p.name,
      headline: p.headline,
      hub: p.hub,
      role: p.role,
      city: p.city,
      company: p.company,
      skills: p.skills,
      avatar_url: p.avatar_url,
      is_demo: p.is_demo,
    }));
  return res.json({ profiles: list });
});

router.get('/settings', requireAuth, (req, res) => {
  const db = localStore.read();
  const settings = db.user_settings.find((s) => s.user_id === req.user.id);
  return res.json({ settings });
});

router.put('/settings', requireAuth, (req, res) => {
  const body = req.body || {};
  const settings = localStore.mutate((db) => {
    let idx = db.user_settings.findIndex((s) => s.user_id === req.user.id);
    const prev = idx === -1 ? { user_id: req.user.id } : db.user_settings[idx];
    const next = {
      ...prev,
      language: body.language === 'ta' ? 'ta' : body.language === 'en' ? 'en' : (prev.language || 'en'),
      theme: body.theme === 'dark' ? 'dark' : body.theme === 'light' ? 'light' : (prev.theme || 'light'),
      email_notifications: body.email_notifications ?? prev.email_notifications ?? true,
      push_notifications: body.push_notifications ?? prev.push_notifications ?? true,
      profile_visibility: ['public', 'connections', 'private'].includes(body.profile_visibility)
        ? body.profile_visibility
        : (prev.profile_visibility || 'public'),
      contact_visibility: ['public', 'connections', 'private'].includes(body.contact_visibility)
        ? body.contact_visibility
        : (prev.contact_visibility || 'private'),
      messaging_permission: ['everyone', 'connections'].includes(body.messaging_permission)
        ? body.messaging_permission
        : (prev.messaging_permission || 'connections'),
      blocked_user_ids: Array.isArray(body.blocked_user_ids) ? body.blocked_user_ids : (prev.blocked_user_ids || []),
      updated_at: new Date().toISOString(),
    };
    if (idx === -1) db.user_settings.push(next);
    else db.user_settings[idx] = next;

    const prof = db.profiles.find((p) => p.id === req.user.id);
    if (prof) {
      prof.profile_visibility = next.profile_visibility;
      prof.contact_visibility = next.contact_visibility;
    }
    return next;
  });
  return res.json({ settings });
});

export default router;
