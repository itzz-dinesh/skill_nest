import crypto from 'crypto';
import express from 'express';
import { requireAuth, requireHub } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { createNotification, localStore } from '../services/dataStore.js';
import { computeSkillMatch, normalizeSkills } from '../services/matchingService.js';

const router = express.Router();

// 7.2 Business Dashboard Stats
router.get('/dashboard', requireAuth, requireHub('business'), (req, res) => {
  const db = localStore.read();
  const myJobs = db.jobs.filter((j) => j.owner === req.user.id);
  const myJobIds = new Set(myJobs.map((j) => j.id));
  const myApps = db.applications.filter((a) => myJobIds.has(a.job));
  const shortlisted = db.shortlisted_candidates.filter((s) => s.recruiter_id === req.user.id);
  const upcomingInterviews = db.interviews.filter((i) => i.recruiter_id === req.user.id && ['Scheduled', 'Confirmed', 'Rescheduled'].includes(i.status));
  const selected = myApps.filter((a) => a.status === 'Selected');

  const candidates = db.profiles.filter((p) => p.hub === 'skill' && !p.is_suspended);
  let totalMatchedCandidates = 0;
  for (const job of myJobs.filter((j) => j.status === 'open')) {
    totalMatchedCandidates += candidates.filter((c) => (computeSkillMatch(c.skills, job.skills).matchPercentage ?? 0) >= 50).length;
  }

  const stageCounts = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed', 'Selected', 'Not Selected'].map((stage) => ({
    stage,
    count: myApps.filter((a) => a.status === stage).length,
  }));

  return res.json({
    activeJobsCount: myJobs.filter((j) => j.status === 'open').length,
    totalJobsCount: myJobs.length,
    totalApplicationsCount: myApps.length,
    matchedCandidatesCount: totalMatchedCandidates,
    shortlistedCount: shortlisted.length,
    upcomingInterviewsCount: upcomingInterviews.length,
    selectedCount: selected.length,
    stageCounts,
  });
});

// 7.4 AI Talent Matching for a specific job (fairness-safe, never uses sensitive personal traits)
router.get('/candidates/match/:jobId', requireAuth, requireHub('business'), (req, res) => {
  const db = localStore.read();
  const job = db.jobs.find((j) => j.id === req.params.jobId && j.owner === req.user.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  const shortlistedSet = new Set(
    db.shortlisted_candidates
      .filter((s) => s.recruiter_id === req.user.id && s.job_id === job.id)
      .map((s) => s.candidate_id)
  );

  const candidates = db.profiles
    .filter((p) => p.hub === 'skill' && !p.is_suspended && p.profile_visibility !== 'private')
    .filter((p) => !p.is_minor || job.age_appropriate_for_minors)
    .map((p) => {
      const sp = db.student_profiles.find((s) => s.user_id === p.id);
      const projects = db.projects.filter((pr) => pr.owner === p.id);
      const certs = db.certifications.filter((c) => c.user_id === p.id);
      const match = computeSkillMatch(p.skills, job.skills, job.preferred_skills);

      return {
        candidateId: p.id,
        name: p.name,
        headline: p.headline,
        city: p.city,
        education: p.education,
        skills: p.skills,
        projectsCount: projects.length,
        projects: projects.slice(0, 3),
        certifications: certs,
        experienceSummary: sp?.internships?.length ? `${sp.internships.length} internship(s)` : (sp?.status || 'Learner'),
        matchPercentage: match.matchPercentage ?? 0,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        explanation: match.explanation,
        shortlisted: shortlistedSet.has(p.id),
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  return res.json({ job, candidates });
});

// 7.5 Candidate Search
router.get('/candidates/search', requireAuth, requireHub('business'), (req, res) => {
  const q = sanitizeString(req.query.q || '', 120).toLowerCase();
  const skillFilter = sanitizeString(req.query.skill || '', 80).toLowerCase();
  const locationFilter = sanitizeString(req.query.location || '', 80).toLowerCase();
  const db = localStore.read();

  const savedSet = new Set(
    db.shortlisted_candidates.filter((s) => s.recruiter_id === req.user.id).map((s) => s.candidate_id)
  );

  const candidates = db.profiles
    .filter((p) => p.hub === 'skill' && !p.is_suspended && p.profile_visibility !== 'private')
    .filter((p) => {
      if (q && !(p.name.toLowerCase().includes(q) || p.headline.toLowerCase().includes(q) || p.education.toLowerCase().includes(q))) {
        return false;
      }
      if (skillFilter && !(p.skills || []).some((s) => s.toLowerCase().includes(skillFilter))) {
        return false;
      }
      if (locationFilter && !`${p.city} ${p.state} ${p.country}`.toLowerCase().includes(locationFilter)) {
        return false;
      }
      return true;
    })
    .map((p) => {
      const sp = db.student_profiles.find((s) => s.user_id === p.id);
      const projects = db.projects.filter((pr) => pr.owner === p.id);
      const certs = db.certifications.filter((c) => c.user_id === p.id);
      return {
        id: p.id,
        name: p.name,
        headline: p.headline,
        city: p.city,
        education: p.education,
        skills: p.skills,
        github_url: p.is_minor ? '' : sp?.github_url || '',
        portfolio_url: p.is_minor ? '' : sp?.portfolio_url || '',
        projects,
        certifications: certs,
        saved: savedSet.has(p.id),
      };
    });

  return res.json({ candidates });
});

// 7.6 Shortlist / Save Candidate
router.post('/shortlist', requireAuth, requireHub('business'), (req, res) => {
  const candidateId = req.body.candidateId;
  const jobId = req.body.jobId || null;
  if (!candidateId) return res.status(400).json({ error: 'candidateId is required' });

  const result = localStore.mutate((db) => {
    const idx = db.shortlisted_candidates.findIndex(
      (s) => s.recruiter_id === req.user.id && s.candidate_id === candidateId && (s.job_id || null) === jobId
    );
    if (idx !== -1) {
      db.shortlisted_candidates.splice(idx, 1);
      return { shortlisted: false };
    }
    const entry = {
      id: crypto.randomUUID(),
      recruiter_id: req.user.id,
      job_id: jobId,
      candidate_id: candidateId,
      notes: sanitizeString(req.body.notes || '', 500),
      created_at: new Date().toISOString(),
    };
    db.shortlisted_candidates.push(entry);
    return { shortlisted: true, entry };
  });
  return res.json(result);
});

// 7.7 Interview Scheduling (recruiter & candidate views)
router.get('/interviews', requireAuth, (req, res) => {
  const db = localStore.read();
  const interviews = db.interviews
    .filter((i) => i.recruiter_id === req.user.id || i.candidate_id === req.user.id)
    .map((i) => {
      const job = db.jobs.find((j) => j.id === i.job_id);
      const candidate = db.profiles.find((p) => p.id === i.candidate_id);
      const recruiter = db.profiles.find((p) => p.id === i.recruiter_id);
      return {
        ...i,
        jobTitle: job?.title || 'Role',
        companyName: job?.company_name || recruiter?.company || '',
        candidateName: candidate?.name || 'Candidate',
        recruiterName: recruiter?.name || 'Recruiter',
      };
    });
  return res.json({ interviews });
});

router.post('/interviews', requireAuth, requireHub('business'), (req, res) => {
  const { jobId, candidateId, interviewDate, interviewTime, interviewType, meetingLinkOrLocation, instructions } = req.body || {};
  if (!jobId || !candidateId || !interviewDate || !interviewTime) {
    return res.status(400).json({ error: 'Job, candidate, date, and time are required' });
  }
  const result = localStore.mutate((db) => {
    const job = db.jobs.find((j) => j.id === jobId && j.owner === req.user.id);
    if (!job) return { error: 'Job not found or unauthorized' };
    const interview = {
      id: crypto.randomUUID(),
      job_id: jobId,
      recruiter_id: req.user.id,
      candidate_id: candidateId,
      interview_date: sanitizeString(interviewDate, 40),
      interview_time: sanitizeString(interviewTime, 40),
      interview_type: ['Video', 'On-site', 'Phone'].includes(interviewType) ? interviewType : 'Video',
      meeting_link_or_location: sanitizeString(meetingLinkOrLocation || '', 300),
      instructions: sanitizeString(instructions || '', 1000),
      status: 'Scheduled',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.interviews.unshift(interview);
    const app = db.applications.find((a) => a.job === jobId && a.candidate === candidateId);
    if (app) {
      app.status = 'Interview Scheduled';
      app.updated_at = new Date().toISOString();
    }
    createNotification(db, {
      userId: candidateId,
      type: 'interview_scheduled',
      title: `Interview Scheduled: ${job.title}`,
      body: `${interview.interview_type} interview on ${interview.interview_date} at ${interview.interview_time}.`,
      link: 'jobs',
    });
    return { interview };
  });
  if (result.error) return res.status(404).json({ error: result.error });
  return res.status(201).json(result);
});

router.patch('/interviews/:id', requireAuth, (req, res) => {
  const result = localStore.mutate((db) => {
    const interview = db.interviews.find(
      (i) => i.id === req.params.id && (i.recruiter_id === req.user.id || i.candidate_id === req.user.id)
    );
    if (!interview) return { error: 'Interview not found' };
    if (req.body.interviewDate) interview.interview_date = sanitizeString(req.body.interviewDate, 40);
    if (req.body.interviewTime) interview.interview_time = sanitizeString(req.body.interviewTime, 40);
    if (req.body.status && ['Scheduled', 'Confirmed', 'Rescheduled', 'Cancelled', 'Completed'].includes(req.body.status)) {
      interview.status = req.body.status;
    }
    interview.updated_at = new Date().toISOString();
    const notifyTarget = req.user.id === interview.recruiter_id ? interview.candidate_id : interview.recruiter_id;
    createNotification(db, {
      userId: notifyTarget,
      type: 'interview_update',
      title: `Interview ${interview.status}`,
      body: `Updated schedule: ${interview.interview_date} at ${interview.interview_time}.`,
      link: 'jobs',
    });
    return { interview };
  });
  if (result.error) return res.status(404).json({ error: result.error });
  return res.json(result);
});

// 7.9 Industry Skill Insights (explicitly distinguishes Skill Nest platform data from external benchmarks)
router.get('/insights', requireAuth, (_req, res) => {
  const db = localStore.read();
  const skillCounts = new Map();
  const roleCounts = new Map();
  for (const job of db.jobs.filter((j) => j.status === 'open')) {
    roleCounts.set(job.title, (roleCounts.get(job.title) || 0) + 1);
    for (const skill of normalizeSkills(job.skills)) {
      skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1);
    }
  }
  const talentSupply = new Map();
  for (const prof of db.profiles.filter((p) => p.hub === 'skill' && !p.is_suspended)) {
    for (const skill of normalizeSkills(prof.skills)) {
      talentSupply.set(skill, (talentSupply.get(skill) || 0) + 1);
    }
  }

  const platformTopSkills = [...skillCounts.entries()]
    .map(([skill, demand]) => ({ skill, demand, supply: talentSupply.get(skill) || 0 }))
    .sort((a, b) => b.demand - a.demand);

  const platformTopRoles = [...roleCounts.entries()]
    .map(([role, openings]) => ({ role, openings }))
    .sort((a, b) => b.openings - a.openings);

  return res.json({
    internalPlatformData: {
      label: 'Live Skill Nest Platform Data',
      openJobsCount: db.jobs.filter((j) => j.status === 'open').length,
      totalApplications: db.applications.length,
      topSkills: platformTopSkills,
      topRoles: platformTopRoles,
    },
    externalReferenceBenchmarks: {
      label: 'General Industry Reference Themes (External Educational Context)',
      note: 'Curated general skill trends for curriculum planning — distinct from live Skill Nest platform job counts.',
      themes: ['AI & Prompt Engineering', 'Full-Stack TypeScript / React', 'Cloud & DevSecOps', 'SQL & Data Literacy'],
    },
  });
});

export default router;
