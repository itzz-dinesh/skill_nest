import crypto from 'crypto';
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { createNotification, localStore } from '../services/dataStore.js';
import { CAREER_ROLE_CATALOG, computeSkillMatch, normalizeSkills } from '../services/matchingService.js';
import {
  evaluateMockInterviewAnswer,
  generateCareerRecommendations,
  generateMockInterviewQuestions,
  generateResumePolish,
  generateRoadmapPlan,
} from '../services/aiService.js';

const router = express.Router();

// 6.2 & 6.3 Career Assessment + Recommendations
router.get('/assessment', requireAuth, (req, res) => {
  const db = localStore.read();
  const assessment = db.career_assessments.find((a) => a.user_id === req.user.id) || null;
  const recommendations = db.career_recommendations.filter((r) => r.user_id === req.user.id);
  return res.json({ assessment, recommendations });
});

router.post('/assessment', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const dbSnapshot = localStore.read();
    const profile = dbSnapshot.profiles.find((p) => p.id === req.user.id);
    const existingSkills = normalizeSkills(body.existing_skills || profile?.skills || []);

    const assessmentPayload = {
      id: crypto.randomUUID(),
      user_id: req.user.id,
      educational_background: sanitizeString(body.educational_background || profile?.education || '', 500),
      existing_skills: existingSkills,
      personal_interests: normalizeSkills(body.personal_interests || []),
      preferred_industries: normalizeSkills(body.preferred_industries || []),
      career_goals: sanitizeString(body.career_goals || '', 1000),
      experience_level: sanitizeString(body.experience_level || 'beginner', 60),
      learning_preferences: sanitizeString(body.learning_preferences || 'hands-on', 120),
      problem_solving_interests: sanitizeString(body.problem_solving_interests || '', 500),
      updated_at: new Date().toISOString(),
    };

    const aiRecs = await generateCareerRecommendations(assessmentPayload, profile?.skills || [], dbSnapshot.jobs);

    const saved = localStore.mutate((db) => {
      db.career_assessments = db.career_assessments.filter((a) => a.user_id !== req.user.id);
      assessmentPayload.ai_summary = { summary: aiRecs.summary, source: aiRecs.source };
      db.career_assessments.push(assessmentPayload);

      db.career_recommendations = db.career_recommendations.filter((r) => r.user_id !== req.user.id);
      const recs = aiRecs.recommendations.map((r) => ({
        id: crypto.randomUUID(),
        user_id: req.user.id,
        assessment_id: assessmentPayload.id,
        ...r,
        created_at: new Date().toISOString(),
      }));
      db.career_recommendations.push(...recs);
      return { assessment: assessmentPayload, recommendations: recs, summary: aiRecs.summary, source: aiRecs.source };
    });

    return res.json(saved);
  } catch (err) {
    return next(err);
  }
});

// 6.4 Skill Gap Analysis
router.post('/skill-gap', requireAuth, (req, res) => {
  const { targetRole, jobId } = req.body || {};
  const db = localStore.read();
  const profile = db.profiles.find((p) => p.id === req.user.id);
  const userSkills = profile?.skills || [];

  let label = targetRole || 'Full-Stack Web Developer';
  let required = [];
  let preferred = [];

  if (jobId) {
    const job = db.jobs.find((j) => j.id === jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    label = job.title;
    required = job.skills || [];
    preferred = job.preferred_skills || [];
  } else {
    const role = CAREER_ROLE_CATALOG.find((r) => r.title.toLowerCase() === String(label).toLowerCase()) || CAREER_ROLE_CATALOG[0];
    label = role.title;
    required = role.requiredSkills;
  }

  const analysis = computeSkillMatch(userSkills, required, preferred);
  const suggestedCourses = db.courses.filter((c) =>
    analysis.missingSkills.some((m) => c.skills_covered.some((sc) => sc.includes(m) || m.includes(sc)))
  );

  const roleMeta = CAREER_ROLE_CATALOG.find((r) => r.title === label);
  return res.json({
    target: label,
    existingSkills: analysis.matchedSkills,
    missingSkills: analysis.missingSkills,
    skillsToImprove: analysis.missingSkills.slice(0, 3),
    learningPriorities: analysis.missingSkills.map((skill, idx) => ({ priority: idx + 1, skill })),
    matchPercentage: analysis.matchPercentage ?? 0,
    explanation: analysis.explanation,
    suggestedCourses: suggestedCourses.length > 0 ? suggestedCourses : db.courses.slice(0, 3),
    recommendedProjects: roleMeta?.projects || ['Build a documented portfolio project using ' + required.slice(0, 3).join(', ')],
  });
});

// 6.5 Personalized Learning Roadmap
router.get('/roadmap', requireAuth, (req, res) => {
  const db = localStore.read();
  const roadmaps = db.learning_roadmaps.filter((r) => r.user_id === req.user.id);
  const tasks = db.roadmap_tasks.filter((t) => t.user_id === req.user.id);
  return res.json({ roadmaps, tasks });
});

router.post('/roadmap', requireAuth, async (req, res, next) => {
  try {
    const targetRole = sanitizeString(req.body.targetRole || 'Full-Stack Web Developer', 120);
    const planMode = req.body.planMode === 'semester' ? 'semester' : 'weekly';
    const dbSnapshot = localStore.read();
    const profile = dbSnapshot.profiles.find((p) => p.id === req.user.id);

    const plan = await generateRoadmapPlan({
      targetRole,
      userSkills: profile?.skills || [],
      planMode,
      courses: dbSnapshot.courses,
    });

    const saved = localStore.mutate((db) => {
      const roadmapId = crypto.randomUUID();
      const now = new Date().toISOString();
      const roadmap = {
        id: roadmapId,
        user_id: req.user.id,
        target_role: plan.target_role,
        plan_mode: plan.plan_mode,
        estimated_duration: plan.estimated_duration,
        technologies: plan.technologies,
        recommended_projects: plan.recommended_projects,
        recommended_courses: plan.recommended_courses,
        source: plan.source,
        created_at: now,
        updated_at: now,
      };
      db.learning_roadmaps.unshift(roadmap);
      const tasks = plan.tasks.map((t, i) => ({
        id: crypto.randomUUID(),
        roadmap_id: roadmapId,
        user_id: req.user.id,
        stage: ['Beginner', 'Intermediate', 'Advanced'].includes(t.stage) ? t.stage : 'Beginner',
        period_label: t.period_label || `Step ${i + 1}`,
        title: t.title,
        description: t.description || '',
        done: false,
        sort_order: i,
        created_at: now,
      }));
      db.roadmap_tasks.push(...tasks);
      return { roadmap, tasks };
    });

    return res.status(201).json(saved);
  } catch (err) {
    return next(err);
  }
});

router.patch('/roadmap/tasks/:id', requireAuth, (req, res) => {
  const task = localStore.mutate((db) => {
    const item = db.roadmap_tasks.find((t) => t.id === req.params.id && t.user_id === req.user.id);
    if (!item) return null;
    item.done = Boolean(req.body.done);
    return item;
  });
  if (!task) return res.status(404).json({ error: 'Roadmap task not found' });
  return res.json({ task });
});

// General learning tasks (preserved from starter)
router.get('/learning-tasks', requireAuth, (req, res) => {
  const db = localStore.read();
  return res.json({ tasks: db.learning_tasks.filter((t) => t.owner === req.user.id) });
});

router.post('/learning-tasks', requireAuth, (req, res) => {
  const title = sanitizeString(req.body.title, 300);
  if (!title) return res.status(400).json({ error: 'Task title is required' });
  const task = localStore.mutate((db) => {
    const item = {
      id: crypto.randomUUID(),
      owner: req.user.id,
      title,
      stage: sanitizeString(req.body.stage || 'General', 60),
      done: false,
      created_at: new Date().toISOString(),
    };
    db.learning_tasks.unshift(item);
    return item;
  });
  return res.status(201).json({ task });
});

router.patch('/learning-tasks/:id', requireAuth, (req, res) => {
  const task = localStore.mutate((db) => {
    const item = db.learning_tasks.find((t) => t.id === req.params.id && t.owner === req.user.id);
    if (!item) return null;
    if (req.body.done !== undefined) item.done = Boolean(req.body.done);
    if (req.body.title !== undefined) item.title = sanitizeString(req.body.title, 300) || item.title;
    return item;
  });
  if (!task) return res.status(404).json({ error: 'Learning task not found' });
  return res.json({ task });
});

router.delete('/learning-tasks/:id', requireAuth, (req, res) => {
  const removed = localStore.mutate((db) => {
    const before = db.learning_tasks.length;
    db.learning_tasks = db.learning_tasks.filter((t) => !(t.id === req.params.id && t.owner === req.user.id));
    return db.learning_tasks.length < before;
  });
  if (!removed) return res.status(404).json({ error: 'Learning task not found' });
  return res.json({ deleted: true });
});

// 6.6 Free Course Finder
router.get('/courses', requireAuth, (req, res) => {
  const q = sanitizeString(req.query.q || '', 120).toLowerCase();
  const level = sanitizeString(req.query.level || '', 40);
  const db = localStore.read();
  const savedIds = new Set(db.saved_courses.filter((s) => s.user_id === req.user.id).map((s) => s.course_id));
  const progressMap = new Map(db.course_progress.filter((p) => p.user_id === req.user.id).map((p) => [p.course_id, p]));

  const courses = db.courses
    .filter((c) => !level || c.skill_level.toLowerCase() === level.toLowerCase())
    .filter((c) => !q || c.title.toLowerCase().includes(q) || c.provider.toLowerCase().includes(q) || c.skills_covered.some((s) => s.includes(q)))
    .map((c) => ({
      ...c,
      saved: savedIds.has(c.id),
      progress: progressMap.get(c.id) || null,
    }));
  return res.json({ courses });
});

router.post('/courses/:id/save', requireAuth, (req, res) => {
  const result = localStore.mutate((db) => {
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) return { error: 'Course not found' };
    const existing = db.saved_courses.findIndex((s) => s.user_id === req.user.id && s.course_id === course.id);
    if (existing !== -1) {
      db.saved_courses.splice(existing, 1);
      return { saved: false };
    }
    db.saved_courses.push({ id: crypto.randomUUID(), user_id: req.user.id, course_id: course.id, saved_at: new Date().toISOString() });
    return { saved: true };
  });
  if (result.error) return res.status(404).json({ error: result.error });
  return res.json(result);
});

router.post('/courses/:id/progress', requireAuth, (req, res) => {
  const status = req.body.status === 'completed' ? 'completed' : 'in_progress';
  const progressPct = status === 'completed' ? 100 : Math.min(99, Math.max(10, Number(req.body.progress_pct || 50)));
  const result = localStore.mutate((db) => {
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) return { error: 'Course not found' };
    const idx = db.course_progress.findIndex((p) => p.user_id === req.user.id && p.course_id === course.id);
    const entry = {
      id: idx === -1 ? crypto.randomUUID() : db.course_progress[idx].id,
      user_id: req.user.id,
      course_id: course.id,
      status,
      progress_pct: progressPct,
      completed_at: status === 'completed' ? new Date().toISOString() : null,
    };
    if (idx === -1) db.course_progress.push(entry);
    else db.course_progress[idx] = entry;

    if (status === 'completed') {
      createNotification(db, {
        userId: req.user.id,
        type: 'course_milestone',
        title: `Course Completed: ${course.title}`,
        body: `Great work finishing ${course.title} (${course.provider}).`,
        link: 'progress',
      });
    }
    return { progress: entry };
  });
  if (result.error) return res.status(404).json({ error: result.error });
  return res.json(result);
});

// 6.9 Project Portfolio & Certifications
router.get('/projects', requireAuth, (req, res) => {
  const db = localStore.read();
  return res.json({ projects: db.projects.filter((p) => p.owner === req.user.id) });
});

router.post('/projects', requireAuth, (req, res) => {
  const title = sanitizeString(req.body.title, 160);
  const description = sanitizeString(req.body.description, 2500);
  if (!title || !description) return res.status(400).json({ error: 'Project title and description are required' });
  const project = localStore.mutate((db) => {
    const item = {
      id: crypto.randomUUID(),
      owner: req.user.id,
      title,
      description,
      technologies: normalizeSkills(req.body.technologies || []),
      image_url: sanitizeString(req.body.image_url || '', 250000),
      github_url: sanitizeString(req.body.github_url || '', 300),
      live_url: sanitizeString(req.body.live_url || '', 300),
      skills_demonstrated: normalizeSkills(req.body.skills_demonstrated || req.body.technologies || []),
      completion_date: sanitizeString(req.body.completion_date || '', 40),
      created_at: new Date().toISOString(),
    };
    db.projects.unshift(item);
    return item;
  });
  return res.status(201).json({ project });
});

router.put('/projects/:id', requireAuth, (req, res) => {
  const project = localStore.mutate((db) => {
    const idx = db.projects.findIndex((p) => p.id === req.params.id && p.owner === req.user.id);
    if (idx === -1) return null;
    const prev = db.projects[idx];
    db.projects[idx] = {
      ...prev,
      title: sanitizeString(req.body.title ?? prev.title, 160) || prev.title,
      description: sanitizeString(req.body.description ?? prev.description, 2500) || prev.description,
      technologies: req.body.technologies !== undefined ? normalizeSkills(req.body.technologies) : prev.technologies,
      image_url: req.body.image_url !== undefined ? sanitizeString(req.body.image_url, 250000) : prev.image_url,
      github_url: req.body.github_url !== undefined ? sanitizeString(req.body.github_url, 300) : prev.github_url,
      live_url: req.body.live_url !== undefined ? sanitizeString(req.body.live_url, 300) : prev.live_url,
      skills_demonstrated: req.body.skills_demonstrated !== undefined ? normalizeSkills(req.body.skills_demonstrated) : prev.skills_demonstrated,
      completion_date: req.body.completion_date !== undefined ? sanitizeString(req.body.completion_date, 40) : prev.completion_date,
    };
    return db.projects[idx];
  });
  if (!project) return res.status(404).json({ error: 'Project not found' });
  return res.json({ project });
});

router.delete('/projects/:id', requireAuth, (req, res) => {
  const deleted = localStore.mutate((db) => {
    const before = db.projects.length;
    db.projects = db.projects.filter((p) => !(p.id === req.params.id && p.owner === req.user.id));
    return db.projects.length < before;
  });
  if (!deleted) return res.status(404).json({ error: 'Project not found' });
  return res.json({ deleted: true });
});

router.get('/certifications', requireAuth, (req, res) => {
  const db = localStore.read();
  return res.json({ certifications: db.certifications.filter((c) => c.user_id === req.user.id) });
});

router.post('/certifications', requireAuth, (req, res) => {
  const title = sanitizeString(req.body.title, 160);
  const issuer = sanitizeString(req.body.issuer, 160);
  if (!title || !issuer) return res.status(400).json({ error: 'Certification title and issuer are required' });
  const cert = localStore.mutate((db) => {
    const item = {
      id: crypto.randomUUID(),
      user_id: req.user.id,
      title,
      issuer,
      issue_date: sanitizeString(req.body.issue_date || '', 40),
      credential_url: sanitizeString(req.body.credential_url || '', 300),
    };
    db.certifications.unshift(item);
    return item;
  });
  return res.status(201).json({ certification: cert });
});

// 6.7 AI Resume Builder
router.get('/resumes', requireAuth, (req, res) => {
  const db = localStore.read();
  return res.json({ resumes: db.resumes.filter((r) => r.user_id === req.user.id) });
});

router.post('/resumes', requireAuth, (req, res) => {
  const body = req.body || {};
  const resume = localStore.mutate((db) => {
    const item = {
      id: body.id || crypto.randomUUID(),
      user_id: req.user.id,
      title: sanitizeString(body.title || 'My Resume', 120),
      template: ['classic', 'modern', 'academic'].includes(body.template) ? body.template : 'classic',
      content: body.content || {},
      updated_at: new Date().toISOString(),
    };
    const idx = db.resumes.findIndex((r) => r.id === item.id && r.user_id === req.user.id);
    if (idx === -1) db.resumes.unshift(item);
    else db.resumes[idx] = item;
    return item;
  });
  return res.json({ resume });
});

router.post('/resumes/polish', requireAuth, async (req, res, next) => {
  try {
    const db = localStore.read();
    const profile = db.profiles.find((p) => p.id === req.user.id);
    const studentProfile = db.student_profiles.find((s) => s.user_id === req.user.id);
    const result = await generateResumePolish({
      profile,
      studentProfile,
      targetRole: sanitizeString(req.body.targetRole || '', 120),
    });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

// 6.8 AI Mock Interview
router.get('/mock-interviews', requireAuth, (req, res) => {
  const db = localStore.read();
  return res.json({ interviews: db.mock_interviews.filter((m) => m.user_id === req.user.id) });
});

router.post('/mock-interviews/start', requireAuth, async (req, res, next) => {
  try {
    const targetRole = sanitizeString(req.body.targetRole || 'Software Developer', 120);
    const questionType = ['Technical', 'HR', 'Behavioral'].includes(req.body.questionType) ? req.body.questionType : 'Technical';
    const difficulty = ['Beginner', 'Intermediate', 'Advanced'].includes(req.body.difficulty) ? req.body.difficulty : 'Intermediate';
    const generated = await generateMockInterviewQuestions({ targetRole, questionType, difficulty });
    const session = localStore.mutate((db) => {
      const item = {
        id: crypto.randomUUID(),
        user_id: req.user.id,
        target_role: targetRole,
        question_type: questionType,
        difficulty,
        questions: generated.questions,
        answers: [],
        feedback: null,
        source: generated.source,
        created_at: new Date().toISOString(),
      };
      db.mock_interviews.unshift(item);
      return item;
    });
    return res.status(201).json({ interview: session });
  } catch (err) {
    return next(err);
  }
});

router.post('/mock-interviews/:id/submit', requireAuth, async (req, res, next) => {
  try {
    const answers = Array.isArray(req.body.answers) ? req.body.answers.map((a) => sanitizeString(String(a), 3000)) : [];
    const db = localStore.read();
    const existing = db.mock_interviews.find((m) => m.id === req.params.id && m.user_id === req.user.id);
    if (!existing) return res.status(404).json({ error: 'Mock interview session not found' });

    const feedback = await evaluateMockInterviewAnswer({
      targetRole: existing.target_role,
      questionType: existing.question_type,
      questions: existing.questions,
      answers,
    });

    const updated = localStore.mutate((store) => {
      const item = store.mock_interviews.find((m) => m.id === req.params.id && m.user_id === req.user.id);
      item.answers = answers;
      item.feedback = feedback;
      return item;
    });
    return res.json({ interview: updated });
  } catch (err) {
    return next(err);
  }
});

// 6.13 AI Career Simulator
router.post('/career-simulator', requireAuth, (req, res) => {
  const db = localStore.read();
  const profile = db.profiles.find((p) => p.id === req.user.id);
  const selectedRoles = Array.isArray(req.body.roles) && req.body.roles.length > 0
    ? req.body.roles
    : CAREER_ROLE_CATALOG.map((r) => r.title);

  const comparisons = CAREER_ROLE_CATALOG
    .filter((r) => selectedRoles.some((sr) => sr.toLowerCase() === r.title.toLowerCase()))
    .map((role) => {
      const match = computeSkillMatch(profile?.skills || [], role.requiredSkills);
      const matchingJobs = db.jobs.filter(
        (j) =>
          j.status === 'open' &&
          j.skills.some((s) => role.requiredSkills.includes(String(s).toLowerCase()))
      );
      return {
        title: role.title,
        description: role.description,
        requiredSkills: role.requiredSkills,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        matchPercentage: match.matchPercentage ?? 0,
        estimatedDuration: role.duration,
        recommendedProjects: role.projects,
        openOpportunitiesCount: matchingJobs.length,
      };
    });
  return res.json({ comparisons });
});

// 6.11 Learning Progress Overview
router.get('/progress', requireAuth, (req, res) => {
  const db = localStore.read();
  const profile = db.profiles.find((p) => p.id === req.user.id);
  const completedCourses = db.course_progress.filter((c) => c.user_id === req.user.id && c.status === 'completed');
  const learningTasks = db.learning_tasks.filter((t) => t.owner === req.user.id);
  const roadmapTasks = db.roadmap_tasks.filter((t) => t.user_id === req.user.id);
  const allTasks = [...learningTasks, ...roadmapTasks];
  const completedTasksCount = allTasks.filter((t) => t.done).length;
  const projects = db.projects.filter((p) => p.owner === req.user.id);
  const certifications = db.certifications.filter((c) => c.user_id === req.user.id);

  return res.json({
    acquiredSkills: profile?.skills || [],
    completedCoursesCount: completedCourses.length,
    pendingTasksCount: allTasks.length - completedTasksCount,
    completedTasksCount,
    totalTasksCount: allTasks.length,
    roadmapCompletionPct: roadmapTasks.length > 0 ? Math.round((roadmapTasks.filter((t) => t.done).length / roadmapTasks.length) * 100) : 0,
    overallTaskPct: allTasks.length > 0 ? Math.round((completedTasksCount / allTasks.length) * 100) : 0,
    completedProjectsCount: projects.length,
    certificationsCount: certifications.length,
  });
});

export default router;
