import express from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { createNotification, localStore } from '../services/dataStore.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', (_req, res) => {
  const db = localStore.read();
  return res.json({
    analytics: {
      totalUsers: db.profiles.length,
      skillHubUsers: db.profiles.filter((p) => p.hub === 'skill').length,
      businessHubUsers: db.profiles.filter((p) => p.hub === 'business').length,
      minorAccounts: db.profiles.filter((p) => p.is_minor).length,
      openJobs: db.jobs.filter((j) => j.status === 'open').length,
      flaggedJobs: db.jobs.filter((j) => j.status === 'flagged').length,
      totalApplications: db.applications.length,
      totalPosts: db.posts.length,
      openReports: db.reports.filter((r) => r.status === 'open').length,
      pendingVerifications: db.business_profiles.filter((b) => b.verification_status === 'pending').length,
    },
    users: db.profiles.map((p) => {
      const bp = db.business_profiles.find((b) => b.user_id === p.id);
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        role: p.role,
        hub: p.hub,
        is_minor: p.is_minor,
        is_suspended: p.is_suspended,
        is_demo: p.is_demo,
        verification_status: bp?.verification_status || null,
        company_name: bp?.company_name || p.company,
      };
    }),
    jobs: db.jobs,
    posts: db.posts,
    reports: db.reports,
  });
});

router.patch('/users/:id/suspend', (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Cannot suspend your own admin account' });
  const suspend = Boolean(req.body?.suspend);
  const profile = localStore.mutate((db) => {
    const p = db.profiles.find((x) => x.id === req.params.id);
    if (!p) return null;
    p.is_suspended = suspend;
    p.updated_at = new Date().toISOString();
    return p;
  });
  if (!profile) return res.status(404).json({ error: 'User not found' });
  return res.json({ profile });
});

router.patch('/businesses/:userId/verify', (req, res) => {
  const status = ['verified', 'rejected', 'pending', 'unverified'].includes(req.body?.status) ? req.body.status : null;
  if (!status) return res.status(400).json({ error: 'Invalid verification status' });
  const bp = localStore.mutate((db) => {
    const item = db.business_profiles.find((b) => b.user_id === req.params.userId);
    if (!item) return null;
    item.verification_status = status;
    item.updated_at = new Date().toISOString();
    createNotification(db, {
      userId: req.params.userId,
      type: 'verification',
      title: `Business Verification: ${status}`,
      body: `Your business verification status was updated to "${status}".`,
      link: 'profile',
    });
    return item;
  });
  if (!bp) return res.status(404).json({ error: 'Business profile not found' });
  return res.json({ businessProfile: bp });
});

router.patch('/jobs/:id/moderate', (req, res) => {
  const status = ['open', 'closed', 'flagged'].includes(req.body?.status) ? req.body.status : null;
  if (!status) return res.status(400).json({ error: 'Status must be open, closed, or flagged' });
  const job = localStore.mutate((db) => {
    const item = db.jobs.find((j) => j.id === req.params.id);
    if (!item) return null;
    item.status = status;
    item.updated_at = new Date().toISOString();
    return item;
  });
  if (!job) return res.status(404).json({ error: 'Job not found' });
  return res.json({ job });
});

router.patch('/posts/:id/moderate', (req, res) => {
  const flagged = Boolean(req.body?.is_flagged);
  const post = localStore.mutate((db) => {
    const item = db.posts.find((p) => p.id === req.params.id);
    if (!item) return null;
    item.is_flagged = flagged;
    return item;
  });
  if (!post) return res.status(404).json({ error: 'Post not found' });
  return res.json({ post });
});

router.patch('/reports/:id', (req, res) => {
  const status = ['open', 'reviewed', 'resolved', 'dismissed'].includes(req.body?.status) ? req.body.status : 'resolved';
  const report = localStore.mutate((db) => {
    const item = db.reports.find((r) => r.id === req.params.id);
    if (!item) return null;
    item.status = status;
    item.admin_notes = sanitizeString(req.body?.admin_notes || '', 500);
    return item;
  });
  if (!report) return res.status(404).json({ error: 'Report not found' });
  return res.json({ report });
});

export default router;
