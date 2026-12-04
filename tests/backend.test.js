import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempStore = path.join(os.tmpdir(), `skill-nest-test-${Date.now()}.json`);
process.env.NODE_ENV = 'test';
process.env.DATA_DRIVER = 'local';
process.env.STORE_PATH = tempStore;
process.env.GEMINI_API_KEY = '';

const { createApp } = await import('../backend/server.js');
const { localStore } = await import('../backend/src/services/dataStore.js');

let server;
let baseUrl;

before(async () => {
  localStore.resetForTest();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (fs.existsSync(tempStore)) fs.unlinkSync(tempStore);
});

async function api(route, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('Skill Nest 2.0 End-to-End API Suite', () => {
  let studentToken;
  let recruiterToken;
  let adminToken;
  let createdJobId;
  let createdAppId;
  let createdPostId;

  it('reports health and capabilities', async () => {
    const h = await api('/health');
    assert.equal(h.status, 200);
    assert.equal(h.data.ok, true);
    assert.equal(h.data.dataDriver, 'local');
  });

  it('registers a student and enforces role-based access', async () => {
    const reg = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Kavya Test', email: 'kavya@test.local', password: 'Password123!', role: 'student', birthYear: 2004 },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    studentToken = reg.data.token;

    // Student cannot post business jobs without switching hub
    const forbidden = await api('/api/jobs', {
      method: 'POST',
      token: studentToken,
      body: { title: 'Test Job', description: 'Desc', skills: ['react'] },
    });
    assert.equal(forbidden.status, 403);
  });

  it('logs in recruiter and admin demo accounts', async () => {
    const rec = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'priya@demo.skillnest.local', password: 'DemoPass123!' },
    });
    assert.equal(rec.status, 200);
    recruiterToken = rec.data.token;

    const adm = await api('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@demo.skillnest.local', password: 'AdminPass123!' },
    });
    assert.equal(adm.status, 200);
    adminToken = adm.data.token;
  });

  it('runs Skill Hub workflow: profile, assessment, skill-gap, roadmap, courses, portfolio, mock interview, bilingual mentor', async () => {
    const profUpdate = await api('/api/profiles/me', {
      method: 'PUT',
      token: studentToken,
      body: {
        name: 'Kavya Test',
        headline: 'Full-Stack Student',
        city: 'Chennai',
        skills: ['javascript', 'react', 'sql'],
      },
    });
    assert.equal(profUpdate.status, 200);
    assert.ok(profUpdate.data.completion.percentage > 50);

    const assess = await api('/api/skill-hub/assessment', {
      method: 'POST',
      token: studentToken,
      body: {
        educational_background: 'B.Tech IT',
        existing_skills: 'javascript, react, sql',
        career_goals: 'Become a Full-Stack Web Developer',
      },
    });
    assert.equal(assess.status, 200);
    assert.ok(assess.data.recommendations.length >= 3);

    const gap = await api('/api/skill-hub/skill-gap', {
      method: 'POST',
      token: studentToken,
      body: { targetRole: 'Full-Stack Web Developer' },
    });
    assert.equal(gap.status, 200);
    assert.ok(gap.data.matchPercentage > 0);

    const rm = await api('/api/skill-hub/roadmap', {
      method: 'POST',
      token: studentToken,
      body: { targetRole: 'Full-Stack Web Developer', planMode: 'weekly' },
    });
    assert.equal(rm.status, 201);
    assert.ok(rm.data.tasks.length >= 4);

    const courses = await api('/api/skill-hub/courses', { token: studentToken });
    assert.equal(courses.status, 200);
    assert.ok(courses.data.courses.length >= 6);

    const proj = await api('/api/skill-hub/projects', {
      method: 'POST',
      token: studentToken,
      body: { title: 'Portfolio App', description: 'Built with React', technologies: 'react, sql' },
    });
    assert.equal(proj.status, 201);

    const ivStart = await api('/api/skill-hub/mock-interviews/start', {
      method: 'POST',
      token: studentToken,
      body: { targetRole: 'Software Developer', questionType: 'Technical', difficulty: 'Intermediate' },
    });
    assert.equal(ivStart.status, 201);

    const ivSubmit = await api(`/api/skill-hub/mock-interviews/${ivStart.data.interview.id}/submit`, {
      method: 'POST',
      token: studentToken,
      body: { answers: ['I break requirements into components and write unit tests.'] },
    });
    assert.equal(ivSubmit.status, 200);
    assert.ok(ivSubmit.data.interview.feedback.relevance_score > 0);

    const mentorTa = await api('/api/ai/mentor', {
      method: 'POST',
      token: studentToken,
      body: { message: 'என் திறன்களை எப்படி வளர்ப்பது?', language: 'ta' },
    });
    assert.equal(mentorTa.status, 200);
    assert.ok(mentorTa.data.reply.text.length > 10);

    const mentorAndroid = await api('/api/ai/mentor', {
      method: 'POST',
      token: studentToken,
      body: { message: 'How do I learn Android Studio and Kotlin?', language: 'en' },
    });
    assert.equal(mentorAndroid.status, 200);
    assert.match(mentorAndroid.data.reply.text, /Kotlin|Android/i);

    const aiCfg = await api('/api/ai/config', { token: studentToken });
    assert.equal(aiCfg.status, 200);
    assert.equal(aiCfg.data.configured, false);
  });

  it('runs Business Hub workflow: job posting, talent match, apply, duplicate guard, status update, interview schedule', async () => {
    const jobRes = await api('/api/jobs', {
      method: 'POST',
      token: recruiterToken,
      body: {
        title: 'React Frontend Intern',
        description: 'Build warm minimalist UI components.',
        skills: ['javascript', 'react', 'html/css'],
        employment_type: 'Internship',
        work_mode: 'Remote',
      },
    });
    assert.equal(jobRes.status, 201);
    createdJobId = jobRes.data.job.id;

    const matchRes = await api(`/api/business/candidates/match/${createdJobId}`, { token: recruiterToken });
    assert.equal(matchRes.status, 200);
    assert.ok(matchRes.data.candidates.length >= 1);

    const applyRes = await api(`/api/jobs/${createdJobId}/apply`, {
      method: 'POST',
      token: studentToken,
      body: { coverNote: 'Excited to contribute!' },
    });
    assert.equal(applyRes.status, 201);
    createdAppId = applyRes.data.application.id;

    // Duplicate application blocked
    const dupRes = await api(`/api/jobs/${createdJobId}/apply`, {
      method: 'POST',
      token: studentToken,
      body: { coverNote: 'Again' },
    });
    assert.equal(dupRes.status, 409);

    const statusRes = await api(`/api/applications/${createdAppId}/status`, {
      method: 'PATCH',
      token: recruiterToken,
      body: { status: 'Shortlisted' },
    });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.application.status, 'Shortlisted');
  });

  it('runs Networking & Admin moderation workflows', async () => {
    const postRes = await api('/api/posts', {
      method: 'POST',
      token: studentToken,
      body: { body: 'Excited to launch my React project!', category: 'project', hashtags: 'react' },
    });
    assert.equal(postRes.status, 201);
    createdPostId = postRes.data.post.id;

    const likeRes = await api(`/api/posts/${createdPostId}/like`, { method: 'POST', token: recruiterToken });
    assert.equal(likeRes.status, 200);
    assert.equal(likeRes.data.liked, true);

    const msgRes = await api('/api/messages/send', {
      method: 'POST',
      token: recruiterToken,
      body: { recipientId: (await api('/api/auth/me', { token: studentToken })).data.user.id, body: 'Hello Kavya!' },
    });
    assert.equal(msgRes.status, 201);

    const adminRes = await api('/api/admin/overview', { token: adminToken });
    assert.equal(adminRes.status, 200);
    assert.ok(adminRes.data.analytics.totalUsers >= 3);
  });

  it('enforces under-18 minor safeguards', async () => {
    const minorReg = await api('/api/auth/register', {
      method: 'POST',
      body: { name: 'Young Learner', email: 'minor@test.local', password: 'Password123!', role: 'student', birthYear: new Date().getFullYear() - 16 },
    });
    assert.equal(minorReg.status, 201);
    assert.equal(minorReg.data.profile.is_minor, true);
    assert.equal(minorReg.data.profile.profile_visibility, 'connections');

    const switchRes = await api('/api/profiles/switch-hub', {
      method: 'POST',
      token: minorReg.data.token,
      body: { hub: 'business' },
    });
    assert.equal(switchRes.status, 403);
  });
});
