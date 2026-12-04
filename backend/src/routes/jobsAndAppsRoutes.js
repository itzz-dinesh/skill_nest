import crypto from 'crypto';
import express from 'express';
import { requireAuth, requireHub } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { createNotification, localStore } from '../services/dataStore.js';
import { computeSkillMatch, normalizeSkills } from '../services/matchingService.js';

const router = express.Router();

const VALID_EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Internship', 'Freelance', 'Project'];
const VALID_WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
const VALID_APP_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Interview Completed',
  'Selected',
  'Not Selected',
];

router.get('/jobs', requireAuth, (req, res) => {
  const q = sanitizeString(req.query.q || '', 120).toLowerCase();
  const type = sanitizeString(req.query.type || '', 40);
  const workMode = sanitizeString(req.query.workMode || '', 40);
  const mineOnly = req.query.mine === 'true';

  const db = localStore.read();
  const profile = db.profiles.find((p) => p.id === req.user.id);
  const savedJobIds = new Set(db.saved_jobs.filter((s) => s.user_id === req.user.id).map((s) => s.job_id));
  const appliedMap = new Map(db.applications.filter((a) => a.candidate === req.user.id).map((a) => [a.job, a]));

  const jobs = db.jobs
    .filter((j) => (mineOnly ? j.owner === req.user.id : j.status !== 'flagged'))
    .filter((j) => (!mineOnly && profile?.is_minor ? j.age_appropriate_for_minors : true))
    .filter((j) => !type || j.employment_type === type)
    .filter((j) => !workMode || j.work_mode === workMode)
    .filter((j) => {
      if (!q) return true;
      return (
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.company_name.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        (j.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    })
    .map((j) => {
      const match = computeSkillMatch(profile?.skills || [], j.skills, j.preferred_skills);
      const ownerProf = db.profiles.find((p) => p.id === j.owner);
      const bp = db.business_profiles.find((b) => b.user_id === j.owner);
      const appCount = db.applications.filter((a) => a.job === j.id).length;
      return {
        ...j,
        company_name: j.company_name || bp?.company_name || ownerProf?.company || 'Partner Company',
        company_verified: bp?.verification_status === 'verified',
        match,
        saved: savedJobIds.has(j.id),
        myApplication: appliedMap.get(j.id) || null,
        applicantsCount: appCount,
      };
    })
    .sort((a, b) => (b.match.matchPercentage ?? 0) - (a.match.matchPercentage ?? 0));

  return res.json({ jobs });
});

router.post('/jobs', requireAuth, requireHub('business'), (req, res) => {
  const b = req.body || {};
  const title = sanitizeString(b.title, 160);
  const description = sanitizeString(b.description, 4000);
  const skills = normalizeSkills(b.skills);

  if (!title || !description || skills.length === 0) {
    return res.status(400).json({ error: 'Job title, description, and required skills are required' });
  }

  const job = localStore.mutate((db) => {
    const bp = db.business_profiles.find((x) => x.user_id === req.user.id);
    const prof = db.profiles.find((x) => x.id === req.user.id);
    const now = new Date().toISOString();
    const item = {
      id: crypto.randomUUID(),
      owner: req.user.id,
      company_name: sanitizeString(b.company_name || bp?.company_name || prof?.company || 'Skill Nest Employer', 160),
      title,
      description,
      skills,
      preferred_skills: normalizeSkills(b.preferred_skills || []),
      qualification: sanitizeString(b.qualification || '', 240),
      experience_required: sanitizeString(b.experience_required || '0-2 years', 100),
      location: sanitizeString(b.location || 'Remote', 120),
      employment_type: VALID_EMPLOYMENT_TYPES.includes(b.employment_type) ? b.employment_type : 'Full-time',
      work_mode: VALID_WORK_MODES.includes(b.work_mode) ? b.work_mode : 'Remote',
      salary_range: sanitizeString(b.salary_range || '', 120),
      deadline: sanitizeString(b.deadline || '', 40),
      vacancies: Math.max(1, Number(b.vacancies || 1)),
      age_appropriate_for_minors: Boolean(b.age_appropriate_for_minors),
      status: 'open',
      is_demo: false,
      created_at: now,
      updated_at: now,
    };
    db.jobs.unshift(item);

    // Notify matched Skill Hub candidates
    for (const candidate of db.profiles.filter((p) => p.hub === 'skill' && !p.is_suspended)) {
      if (candidate.is_minor && !item.age_appropriate_for_minors) continue;
      const match = computeSkillMatch(candidate.skills, item.skills);
      if ((match.matchPercentage ?? 0) >= 60) {
        createNotification(db, {
          userId: candidate.id,
          type: 'job_match',
          title: `New ${match.matchPercentage}% skill match: ${item.title}`,
          body: `${item.company_name} posted an opportunity matching your skills.`,
          link: 'jobs',
        });
      }
    }
    return item;
  });

  return res.status(201).json({ job });
});

router.put('/jobs/:id', requireAuth, requireHub('business'), (req, res) => {
  const b = req.body || {};
  const updated = localStore.mutate((db) => {
    const idx = db.jobs.findIndex((j) => j.id === req.params.id && (j.owner === req.user.id || req.profile?.role === 'admin'));
    if (idx === -1) return null;
    const prev = db.jobs[idx];
    db.jobs[idx] = {
      ...prev,
      title: sanitizeString(b.title ?? prev.title, 160) || prev.title,
      description: sanitizeString(b.description ?? prev.description, 4000) || prev.description,
      skills: b.skills !== undefined ? normalizeSkills(b.skills) : prev.skills,
      preferred_skills: b.preferred_skills !== undefined ? normalizeSkills(b.preferred_skills) : prev.preferred_skills,
      qualification: b.qualification !== undefined ? sanitizeString(b.qualification, 240) : prev.qualification,
      experience_required: b.experience_required !== undefined ? sanitizeString(b.experience_required, 100) : prev.experience_required,
      location: b.location !== undefined ? sanitizeString(b.location, 120) : prev.location,
      employment_type: VALID_EMPLOYMENT_TYPES.includes(b.employment_type) ? b.employment_type : prev.employment_type,
      work_mode: VALID_WORK_MODES.includes(b.work_mode) ? b.work_mode : prev.work_mode,
      salary_range: b.salary_range !== undefined ? sanitizeString(b.salary_range, 120) : prev.salary_range,
      deadline: b.deadline !== undefined ? sanitizeString(b.deadline, 40) : prev.deadline,
      vacancies: b.vacancies !== undefined ? Math.max(1, Number(b.vacancies)) : prev.vacancies,
      status: ['open', 'closed'].includes(b.status) ? b.status : prev.status,
      updated_at: new Date().toISOString(),
    };
    return db.jobs[idx];
  });
  if (!updated) return res.status(404).json({ error: 'Job not found or unauthorized' });
  return res.json({ job: updated });
});

router.post('/jobs/:id/save', requireAuth, (req, res) => {
  const result = localStore.mutate((db) => {
    const job = db.jobs.find((j) => j.id === req.params.id);
    if (!job) return { error: 'Job not found' };
    const idx = db.saved_jobs.findIndex((s) => s.user_id === req.user.id && s.job_id === job.id);
    if (idx !== -1) {
      db.saved_jobs.splice(idx, 1);
      return { saved: false };
    }
    db.saved_jobs.push({ id: crypto.randomUUID(), user_id: req.user.id, job_id: job.id, created_at: new Date().toISOString() });
    return { saved: true };
  });
  if (result.error) return res.status(404).json({ error: result.error });
  return res.json(result);
});

router.post('/jobs/:id/apply', requireAuth, requireHub('skill'), (req, res) => {
  const coverNote = sanitizeString(req.body?.coverNote || '', 1500);
  const result = localStore.mutate((db) => {
    const job = db.jobs.find((j) => j.id === req.params.id);
    if (!job) return { status: 404, error: 'Job not found' };
    if (job.status !== 'open') return { status: 400, error: 'This job posting is closed' };
    const candidate = db.profiles.find((p) => p.id === req.user.id);
    if (candidate?.is_minor && !job.age_appropriate_for_minors) {
      return { status: 403, error: 'Under-18 accounts can only apply to age-appropriate internships and projects' };
    }
    if (db.applications.some((a) => a.job === job.id && a.candidate === req.user.id)) {
      return { status: 409, error: 'You have already applied to this opportunity' };
    }
    const now = new Date().toISOString();
    const app = {
      id: crypto.randomUUID(),
      job: job.id,
      candidate: req.user.id,
      cover_note: coverNote,
      status: 'Applied',
      created_at: now,
      updated_at: now,
    };
    db.applications.unshift(app);
    createNotification(db, {
      userId: job.owner,
      type: 'new_application',
      title: `New application for ${job.title}`,
      body: `${candidate?.name || 'A candidate'} applied to your posting.`,
      link: 'jobs',
    });
    return { status: 201, application: app };
  });
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.status(201).json({ application: result.application });
});

router.get('/applications', requireAuth, (req, res) => {
  const db = localStore.read();
  const isBusiness = req.profile?.hub === 'business';
  const myJobIds = new Set(db.jobs.filter((j) => j.owner === req.user.id).map((j) => j.id));

  const list = db.applications
    .filter((a) => (isBusiness ? myJobIds.has(a.job) : a.candidate === req.user.id))
    .map((a) => {
      const job = db.jobs.find((j) => j.id === a.job);
      const candidate = db.profiles.find((p) => p.id === a.candidate);
      const match = computeSkillMatch(candidate?.skills || [], job?.skills || []);
      return {
        ...a,
        jobTitle: job?.title || 'Job',
        companyName: job?.company_name || '',
        candidateName: candidate?.name || 'Candidate',
        candidateHeadline: candidate?.headline || '',
        candidateSkills: candidate?.skills || [],
        matchPercentage: match.matchPercentage ?? 0,
      };
    });

  return res.json({ applications: list });
});

router.patch('/applications/:id/status', requireAuth, requireHub('business'), (req, res) => {
  const nextStatus = req.body?.status;
  if (!VALID_APP_STATUSES.includes(nextStatus)) {
    return res.status(400).json({ error: 'Invalid application status' });
  }
  const result = localStore.mutate((db) => {
    const app = db.applications.find((a) => a.id === req.params.id);
    if (!app) return { status: 404, error: 'Application not found' };
    const job = db.jobs.find((j) => j.id === app.job);
    if (!job || (job.owner !== req.user.id && req.profile?.role !== 'admin')) {
      return { status: 403, error: 'Not authorized to update this application' };
    }
    app.status = nextStatus;
    app.updated_at = new Date().toISOString();
    createNotification(db, {
      userId: app.candidate,
      type: 'application_status',
      title: `Application update: ${job.title}`,
      body: `Your application status changed to "${nextStatus}".`,
      link: 'jobs',
    });
    return { status: 200, application: app };
  });
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.json({ application: result.application });
});

export default router;
