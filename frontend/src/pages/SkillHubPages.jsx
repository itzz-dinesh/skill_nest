import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  FolderGit2,
  KeyRound,
  Map,
  Mic,
  Plus,
  Printer,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest, readFileAsDataUrl } from '../services/api.js';
import { Badge, Button, Card, ConfirmDialog, Field, Modal, ProgressBar } from '../components/ui.jsx';

const CAREER_ROLES = [
  'Full-Stack Web Developer',
  'AI Engineer',
  'Data Scientist',
  'Software Developer',
  'Cybersecurity Analyst',
];

export function AssessmentAndRecommendationsPage({ profile, onNavigate, onNotify }) {
  const [assessment, setAssessment] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [form, setForm] = useState({
    educational_background: profile?.education || '',
    existing_skills: (profile?.skills || []).join(', '),
    personal_interests: '',
    preferred_industries: '',
    career_goals: '',
    experience_level: 'beginner',
    learning_preferences: 'hands-on',
    problem_solving_interests: '',
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiRequest('/api/skill-hub/assessment')
      .then((d) => {
        if (d.assessment) {
          setAssessment(d.assessment);
          setForm({
            educational_background: d.assessment.educational_background || '',
            existing_skills: (d.assessment.existing_skills || []).join(', '),
            personal_interests: (d.assessment.personal_interests || []).join(', '),
            preferred_industries: (d.assessment.preferred_industries || []).join(', '),
            career_goals: d.assessment.career_goals || '',
            experience_level: d.assessment.experience_level || 'beginner',
            learning_preferences: d.assessment.learning_preferences || 'hands-on',
            problem_solving_interests: d.assessment.problem_solving_interests || '',
          });
        }
        setRecommendations(d.recommendations || []);
      })
      .catch(() => {});
  }, []);

  async function submitAssessment(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest('/api/skill-hub/assessment', { method: 'POST', body: form });
      setAssessment(res.assessment);
      setRecommendations(res.recommendations || []);
      onNotify(`Career recommendations updated (${res.source}).`);
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h1 className="text-xl font-bold m-0">AI Career Assessment</h1>
            <p className="text-xs text-[var(--sn-muted)] m-0 mt-1">
              Answer these questions to get personalized career recommendations. You can update and regenerate anytime.
            </p>
          </div>
          <Badge tone="primary">{assessment?.ai_summary?.source || 'Interactive'}</Badge>
        </div>

        <form onSubmit={submitAssessment} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Educational Background" required>
              <input className="sn-input" required value={form.educational_background} onChange={(e) => setForm({ ...form, educational_background: e.target.value })} placeholder="e.g., B.Tech CSE 3rd Year" />
            </Field>
            <Field label="Existing Skills (comma separated)" required>
              <input className="sn-input" required value={form.existing_skills} onChange={(e) => setForm({ ...form, existing_skills: e.target.value })} placeholder="python, html/css, javascript" />
            </Field>
            <Field label="Personal Interests">
              <input className="sn-input" value={form.personal_interests} onChange={(e) => setForm({ ...form, personal_interests: e.target.value })} placeholder="UI design, automation, analytics" />
            </Field>
            <Field label="Preferred Industries">
              <input className="sn-input" value={form.preferred_industries} onChange={(e) => setForm({ ...form, preferred_industries: e.target.value })} placeholder="CleanTech, EdTech, SaaS" />
            </Field>
            <Field label="Experience Level">
              <select className="sn-input" value={form.experience_level} onChange={(e) => setForm({ ...form, experience_level: e.target.value })}>
                <option value="beginner">Beginner / Student</option>
                <option value="intermediate">Intermediate / Internship experience</option>
                <option value="advanced">Experienced Professional</option>
              </select>
            </Field>
            <Field label="Learning Preference">
              <select className="sn-input" value={form.learning_preferences} onChange={(e) => setForm({ ...form, learning_preferences: e.target.value })}>
                <option value="hands-on">Hands-on Projects</option>
                <option value="structured">Structured Courses</option>
                <option value="mentorship">Guided Mentorship</option>
              </select>
            </Field>
          </div>
          <Field label="Problem-Solving Interests">
            <input className="sn-input" value={form.problem_solving_interests} onChange={(e) => setForm({ ...form, problem_solving_interests: e.target.value })} placeholder="Building accessible tools, analyzing trends, securing systems" />
          </Field>
          <Field label="Career Goals" required>
            <textarea className="sn-input min-h-[75px]" required value={form.career_goals} onChange={(e) => setForm({ ...form, career_goals: e.target.value })} placeholder="Describe what kind of career impact you want over the next 1-2 years" />
          </Field>
          <Button type="submit" disabled={busy}>{busy ? 'Analyzing...' : assessment ? 'Update & Regenerate Recommendations' : 'Analyze & Recommend Careers'}</Button>
        </form>
      </Card>

      {recommendations.length > 0 && (
        <Card>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-semibold m-0">AI Career Recommendations</h2>
            <span className="text-xs text-[var(--sn-muted)]">Educational guidance — not guaranteed employment outcomes</span>
          </div>
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.id || rec.career_title} className="p-4 rounded-[12px] border border-[var(--sn-border)] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold m-0">{rec.career_title}</h3>
                  <div className="flex items-center gap-2">
                    <Badge tone="primary">{rec.match_score}% alignment</Badge>
                    <Badge tone="neutral">{rec.estimated_duration}</Badge>
                  </div>
                </div>
                <p className="text-sm text-[var(--sn-muted)] m-0">{rec.description}</p>
                <p className="text-xs bg-[var(--sn-bg)] p-2.5 rounded-[12px] m-0">{rec.suitability_explanation}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div><strong>Your matching skills:</strong> {(rec.existing_skills || []).join(', ') || 'Starting fresh'}</div>
                  <div><strong>Skills to learn:</strong> {(rec.learning_requirements || []).join(', ') || 'All core skills covered'}</div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button size="sm" onClick={() => onNavigate('roadmap', { role: rec.career_title })}>Generate Roadmap</Button>
                  <Button size="sm" variant="secondary" onClick={() => onNavigate('skill-gap', { role: rec.career_title })}>View Skill Gap</Button>
                  <Button size="sm" variant="outline" onClick={() => onNavigate('job')}>
                    View Opportunities ({rec.matching_job_count ?? 0})
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export function SkillGapPage({ jobs, initialRole, onNavigate, onNotify }) {
  const [mode, setMode] = useState('role');
  const [targetRole, setTargetRole] = useState(initialRole || CAREER_ROLES[0]);
  const [jobId, setJobId] = useState(jobs?.[0]?.id || '');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function runAnalysis(e) {
    if (e) e.preventDefault();
    setBusy(true);
    try {
      const body = mode === 'job' && jobId ? { jobId } : { targetRole };
      const res = await apiRequest('/api/skill-hub/skill-gap', { method: 'POST', body });
      setResult(res);
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    runAnalysis();
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-1">AI Skill Gap Analysis</h1>
        <p className="text-xs text-[var(--sn-muted)] mb-4">Transparent deterministic comparison between your profile skills and career or job requirements.</p>
        <form onSubmit={runAnalysis} className="grid grid-cols-1 sm:grid-cols-[150px_1fr_auto] gap-2.5 items-end">
          <Field label="Compare With">
            <select className="sn-input" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="role">Career Role</option>
              <option value="job">Posted Job</option>
            </select>
          </Field>
          {mode === 'role' ? (
            <Field label="Target Career Role">
              <select className="sn-input" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
                {CAREER_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
          ) : (
            <Field label="Skill Nest Job Posting">
              <select className="sn-input" value={jobId} onChange={(e) => setJobId(e.target.value)}>
                {(jobs || []).map((j) => <option key={j.id} value={j.id}>{j.title} ({j.company_name})</option>)}
              </select>
            </Field>
          )}
          <Button type="submit" disabled={busy}>{busy ? 'Analyzing...' : 'Analyze Gap'}</Button>
        </form>
      </Card>

      {result && (
        <Card>
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold m-0 mb-2">Readiness for {result.target}</h2>
              <ProgressBar value={result.matchPercentage} label="Deterministic Skill Match" sublabel={`${result.matchPercentage}%`} />
              <p className="text-xs text-[var(--sn-muted)] mt-2 mb-0">{result.explanation}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
                <h3 className="text-xs font-semibold uppercase text-[var(--sn-muted)] m-0 mb-2">Existing Matching Skills</h3>
                <div className="flex flex-wrap gap-1.5">
                  {result.existingSkills.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
                  {result.existingSkills.length === 0 && <span className="text-xs text-[var(--sn-muted)]">None matched yet</span>}
                </div>
              </div>
              <div className="p-3 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
                <h3 className="text-xs font-semibold uppercase text-[var(--sn-muted)] m-0 mb-2">Missing / Priority Skills</h3>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.map((s) => <Badge key={s} tone="danger">{s}</Badge>)}
                  {result.missingSkills.length === 0 && <span className="text-xs text-[var(--sn-primary)]">All required skills covered!</span>}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold m-0 mb-2">Suggested Free Courses & Projects</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.suggestedCourses.map((c) => (
                  <div key={c.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] text-xs">
                    <div className="font-semibold">{c.title}</div>
                    <div className="text-[var(--sn-muted)]">{c.provider} · {c.duration}</div>
                    <a href={c.url} target="_blank" rel="noreferrer" className="text-[var(--sn-primary)] inline-flex items-center gap-1 mt-1 hover:underline">
                      Open Course <ExternalLink size={11} />
                    </a>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => onNavigate('roadmap', { role: targetRole })}>Build Learning Roadmap</Button>
                <Button size="sm" variant="secondary" onClick={() => onNavigate('courses')}>Browse All Free Courses</Button>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export function RoadmapAndProgressPage({ initialRole, onNotify }) {
  const [roadmaps, setRoadmaps] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [learningTasks, setLearningTasks] = useState([]);
  const [progress, setProgress] = useState(null);
  const [targetRole, setTargetRole] = useState(initialRole || CAREER_ROLES[0]);
  const [planMode, setPlanMode] = useState('weekly');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadAll() {
    try {
      const [rm, lt, pr] = await Promise.all([
        apiRequest('/api/skill-hub/roadmap'),
        apiRequest('/api/skill-hub/learning-tasks'),
        apiRequest('/api/skill-hub/progress'),
      ]);
      setRoadmaps(rm.roadmaps || []);
      setTasks(rm.tasks || []);
      setLearningTasks(lt.tasks || []);
      setProgress(pr);
    } catch {}
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function generateRoadmap(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiRequest('/api/skill-hub/roadmap', { method: 'POST', body: { targetRole, planMode } });
      onNotify(`Personalized ${planMode} roadmap generated for ${targetRole}.`);
      await loadAll();
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function toggleRoadmapTask(id, done) {
    await apiRequest(`/api/skill-hub/roadmap/tasks/${id}`, { method: 'PATCH', body: { done } });
    await loadAll();
  }

  async function addLearningTask(e) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await apiRequest('/api/skill-hub/learning-tasks', { method: 'POST', body: { title: newTaskTitle } });
    setNewTaskTitle('');
    await loadAll();
  }

  async function toggleLearningTask(id, done) {
    await apiRequest(`/api/skill-hub/learning-tasks/${id}`, { method: 'PATCH', body: { done } });
    await loadAll();
  }

  async function deleteLearningTask(id) {
    await apiRequest(`/api/skill-hub/learning-tasks/${id}`, { method: 'DELETE' });
    await loadAll();
  }

  const activeRoadmap = roadmaps[0];
  const activeTasks = activeRoadmap ? tasks.filter((t) => t.roadmap_id === activeRoadmap.id) : [];

  return (
    <div className="space-y-4">
      {progress && (
        <Card>
          <h2 className="text-base font-semibold m-0 mb-3">Learning Progress Tracker</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="p-3 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
              <div className="text-xl font-bold text-[var(--sn-primary)]">{progress.completedCoursesCount}</div>
              <div className="text-xs text-[var(--sn-muted)]">Courses Completed</div>
            </div>
            <div className="p-3 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
              <div className="text-xl font-bold text-[var(--sn-primary)]">{progress.acquiredSkills.length}</div>
              <div className="text-xs text-[var(--sn-muted)]">Acquired Skills</div>
            </div>
            <div className="p-3 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
              <div className="text-xl font-bold text-[var(--sn-primary)]">{progress.completedProjectsCount}</div>
              <div className="text-xs text-[var(--sn-muted)]">Portfolio Projects</div>
            </div>
            <div className="p-3 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
              <div className="text-xl font-bold text-[var(--sn-primary)]">{progress.certificationsCount}</div>
              <div className="text-xs text-[var(--sn-muted)]">Certifications</div>
            </div>
          </div>
          <div className="space-y-2.5">
            <ProgressBar value={progress.roadmapCompletionPct} label="Roadmap Completion" />
            <ProgressBar value={progress.overallTaskPct} label="Overall Learning Tasks" />
          </div>
        </Card>
      )}

      <Card>
        <h1 className="text-xl font-bold m-0 mb-1">Personalized Learning Roadmap</h1>
        <p className="text-xs text-[var(--sn-muted)] mb-4">Generate beginner-to-advanced weekly or semester-wise roadmaps tailored to your current skills.</p>
        <form onSubmit={generateRoadmap} className="grid grid-cols-1 sm:grid-cols-[1fr_170px_auto] gap-2.5 items-end">
          <Field label="Target Career Role">
            <select className="sn-input" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
              {CAREER_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Plan Structure">
            <select className="sn-input" value={planMode} onChange={(e) => setPlanMode(e.target.value)}>
              <option value="weekly">Weekly Plan</option>
              <option value="semester">Semester Plan</option>
            </select>
          </Field>
          <Button type="submit" disabled={busy}><Map size={15} /> {busy ? 'Generating...' : 'Generate Roadmap'}</Button>
        </form>
      </Card>

      {activeRoadmap && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-semibold m-0">{activeRoadmap.target_role} ({activeRoadmap.plan_mode})</h2>
              <div className="text-xs text-[var(--sn-muted)]">Duration: {activeRoadmap.estimated_duration} · Source: {activeRoadmap.source}</div>
            </div>
            <div className="flex flex-wrap gap-1">
              {(activeRoadmap.technologies || []).map((t) => <Badge key={t}>{t}</Badge>)}
            </div>
          </div>
          <div className="space-y-2">
            {activeTasks.map((t) => (
              <label key={t.id} className="flex items-start gap-3 p-3 rounded-[12px] border border-[var(--sn-border)] cursor-pointer hover:bg-black/5">
                <input type="checkbox" checked={t.done} onChange={(e) => toggleRoadmapTask(t.id, e.target.checked)} className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge tone={t.stage === 'Beginner' ? 'sage' : t.stage === 'Intermediate' ? 'neutral' : 'primary'}>{t.stage}</Badge>
                    <span className="text-xs font-semibold text-[var(--sn-muted)]">{t.period_label}</span>
                  </div>
                  <div className={`text-sm font-medium mt-1 ${t.done ? 'line-through text-[var(--sn-muted)]' : ''}`}>{t.title}</div>
                  {t.description && <div className="text-xs text-[var(--sn-muted)]">{t.description}</div>}
                </div>
              </label>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">Personal Learning Checklist</h2>
        <form onSubmit={addLearningTask} className="flex gap-2 mb-3">
          <input className="sn-input" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="Add a custom study goal or task..." />
          <Button type="submit"><Plus size={15} /> Add</Button>
        </form>
        <div className="space-y-2">
          {learningTasks.map((lt) => (
            <div key={lt.id} className="flex items-center justify-between gap-2 p-2.5 rounded-[12px] border border-[var(--sn-border)]">
              <label className="flex items-center gap-2.5 cursor-pointer flex-1 text-sm">
                <input type="checkbox" checked={lt.done} onChange={(e) => toggleLearningTask(lt.id, e.target.checked)} />
                <span className={lt.done ? 'line-through text-[var(--sn-muted)]' : ''}>{lt.title}</span>
              </label>
              <button type="button" onClick={() => deleteLearningTask(lt.id)} aria-label="Delete task" className="p-1.5 text-[var(--sn-muted)] hover:text-red-600 cursor-pointer">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function CoursesPage({ onNotify }) {
  const [courses, setCourses] = useState([]);
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('');

  async function loadCourses() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (level) params.set('level', level);
    const data = await apiRequest(`/api/skill-hub/courses?${params.toString()}`);
    setCourses(data.courses || []);
  }

  useEffect(() => {
    loadCourses();
  }, [q, level]);

  async function toggleSave(id) {
    const res = await apiRequest(`/api/skill-hub/courses/${id}/save`, { method: 'POST' });
    onNotify(res.saved ? 'Course saved to your library.' : 'Removed from saved courses.');
    loadCourses();
  }

  async function markComplete(id) {
    await apiRequest(`/api/skill-hub/courses/${id}/progress`, { method: 'POST', body: { status: 'completed', progress_pct: 100 } });
    onNotify('Course marked as completed!');
    loadCourses();
  }

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-1">Free Course Finder</h1>
        <p className="text-xs text-[var(--sn-muted)] mb-3">
          Verified educational courses from Microsoft Learn, Google Developers, freeCodeCamp, Cisco Networking Academy, NPTEL, and SWAYAM.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-2.5">
          <input className="sn-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by topic, skill, or provider..." />
          <select className="sn-input" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
          </select>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {courses.map((c) => (
          <Card key={c.id} hover>
            <div className="flex items-start justify-between gap-2 mb-2">
              <Badge tone="primary">{c.provider}</Badge>
              <Badge tone="neutral">{c.skill_level}</Badge>
            </div>
            <h3 className="text-base font-semibold m-0 mb-1">{c.title}</h3>
            <p className="text-xs text-[var(--sn-muted)] m-0 mb-2">Duration: {c.duration}</p>
            <p className="text-xs bg-[var(--sn-bg)] p-2 rounded-[12px] mb-3">{c.certificate_info}</p>
            <div className="flex flex-wrap gap-1 mb-3">
              {c.skills_covered.map((s) => <Badge key={s}>{s}</Badge>)}
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="sn-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[var(--sn-primary)] text-white"
              >
                <BookOpen size={13} /> Open Course <ExternalLink size={12} />
              </a>
              <Button size="sm" variant="secondary" onClick={() => toggleSave(c.id)}>
                {c.saved ? 'Saved' : 'Save'}
              </Button>
              <Button
                size="sm"
                variant={c.progress?.status === 'completed' ? 'primary' : 'outline'}
                onClick={() => markComplete(c.id)}
              >
                <CheckCircle2 size={13} /> {c.progress?.status === 'completed' ? 'Completed' : 'Mark Completed'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ResumeBuilderPage({ profile, studentProfile, projects, certifications, onNotify }) {
  const [template, setTemplate] = useState('classic');
  const [targetRole, setTargetRole] = useState(studentProfile?.preferred_field || 'Full-Stack Web Developer');
  const [objective, setObjective] = useState(
    `Motivated ${studentProfile?.degree || 'student'} skilled in ${(profile?.skills || []).slice(0, 5).join(', ') || 'software development'}, seeking opportunities in ${studentProfile?.preferred_field || 'technology'}.`
  );
  const [experienceText, setExperienceText] = useState(
    (studentProfile?.internships || []).map((i) => `${i.role} at ${i.org} (${i.duration}): ${i.summary}`).join('\n')
  );
  const [busy, setBusy] = useState(false);

  async function polishObjective() {
    setBusy(true);
    try {
      const res = await apiRequest('/api/skill-hub/resumes/polish', { method: 'POST', body: { targetRole } });
      setObjective(res.objective);
      onNotify(`Career objective polished (${res.source}). Only your real profile facts are used.`);
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function saveResume() {
    try {
      await apiRequest('/api/skill-hub/resumes', {
        method: 'POST',
        body: {
          title: `${profile?.name || 'SkillNest'} - ${targetRole}`,
          template,
          content: { targetRole, objective, experienceText },
        },
      });
      onNotify('Resume saved to your Skill Nest account.');
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-4">
      <Card className="no-print">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h1 className="text-xl font-bold m-0">AI Resume Builder</h1>
            <p className="text-xs text-[var(--sn-muted)] m-0">ATS-friendly resume generated strictly from your verified Skill Nest profile, projects, and certifications.</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={saveResume}><FileText size={14} /> Save</Button>
            <Button size="sm" onClick={() => window.print()}><Printer size={14} /> Export PDF</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <Field label="Target Role">
            <input className="sn-input" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} />
          </Field>
          <Field label="ATS Template">
            <select className="sn-input" value={template} onChange={(e) => setTemplate(e.target.value)}>
              <option value="classic">Classic Clean ATS</option>
              <option value="modern">Modern Warm Accent</option>
              <option value="academic">Academic Compact</option>
            </select>
          </Field>
        </div>

        <Field label="Career Objective">
          <textarea className="sn-input min-h-[75px]" value={objective} onChange={(e) => setObjective(e.target.value)} />
        </Field>
        <div className="mt-2 mb-3">
          <Button size="sm" variant="outline" disabled={busy} onClick={polishObjective}>
            <Sparkles size={14} /> {busy ? 'Polishing...' : 'AI Polish Objective (Facts Only)'}
          </Button>
        </div>
        <Field label="Internships & Experience">
          <textarea className="sn-input min-h-[75px]" value={experienceText} onChange={(e) => setExperienceText(e.target.value)} placeholder="Role at Company (Dates): Impact summary" />
        </Field>
      </Card>

      {/* Live ATS Preview / Printable Sheet */}
      <div className={`sn-card p-6 sm:p-8 print-resume bg-white text-[#2C221E] ${template === 'modern' ? 'border-t-4 border-t-[#B45309]' : ''}`}>
        <div className="border-b border-[#EDE5DC] pb-3 mb-4">
          <h2 className="text-2xl font-bold m-0">{profile?.name}</h2>
          <div className="text-sm text-[#B45309] font-medium">{targetRole}</div>
          <div className="text-xs text-[#786B63] mt-1">
            {[profile?.city, profile?.state, profile?.country].filter(Boolean).join(', ')} · {profile?.email}
            {studentProfile?.github_url ? ` · ${studentProfile.github_url}` : ''}
          </div>
        </div>

        <div className="space-y-4 text-sm">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] m-0 mb-1">Career Objective</h3>
            <p className="m-0 leading-relaxed">{objective}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] m-0 mb-1">Education</h3>
            <p className="m-0">
              {studentProfile?.degree} {studentProfile?.department ? `in ${studentProfile.department}` : ''} — {studentProfile?.college || profile?.education || 'Update education in Profile'}
              {studentProfile?.graduation_year ? ` (Class of ${studentProfile.graduation_year})` : ''}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] m-0 mb-1">Technical Skills</h3>
            <p className="m-0">{(profile?.skills || []).join(' · ') || 'Add skills in Profile'}</p>
          </div>

          {experienceText.trim() && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] m-0 mb-1">Experience & Internships</h3>
              <p className="m-0 whitespace-pre-wrap">{experienceText}</p>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] m-0 mb-1">Projects</h3>
            {projects.length === 0 ? (
              <p className="text-xs text-[#786B63] m-0">Add projects in the Portfolio module to populate this section.</p>
            ) : (
              <ul className="list-disc pl-4 space-y-1.5 m-0">
                {projects.map((p) => (
                  <li key={p.id}>
                    <strong>{p.title}</strong> ({(p.technologies || []).join(', ')}): {p.description}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {certifications.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#B45309] m-0 mb-1">Certifications</h3>
              <ul className="list-disc pl-4 space-y-1 m-0">
                {certifications.map((c) => <li key={c.id}>{c.title} — {c.issuer}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function MockInterviewPage({ onNotify }) {
  const [targetRole, setTargetRole] = useState(CAREER_ROLES[0]);
  const [questionType, setQuestionType] = useState('Technical');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [activeSession, setActiveSession] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);

  async function loadHistory() {
    const d = await apiRequest('/api/skill-hub/mock-interviews');
    setHistory(d.interviews || []);
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function startInterview(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest('/api/skill-hub/mock-interviews/start', {
        method: 'POST',
        body: { targetRole, questionType, difficulty },
      });
      setActiveSession(res.interview);
      setAnswers(res.interview.questions.map(() => ''));
      loadHistory();
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  function dictateAnswer(index) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      onNotify('Voice dictation is not supported in this browser; please type your answer.', 'error');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAnswers((prev) => prev.map((a, i) => (i === index ? `${a} ${transcript}`.trim() : a)));
    };
    rec.start();
    onNotify('Listening for your answer...');
  }

  async function submitAnswers(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest(`/api/skill-hub/mock-interviews/${activeSession.id}/submit`, {
        method: 'POST',
        body: { answers },
      });
      setActiveSession(res.interview);
      loadHistory();
      onNotify('Mock interview evaluated!');
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-1">AI Mock Interview</h1>
        <p className="text-xs text-[var(--sn-muted)] mb-4">Practice Technical, HR, and Behavioral interviews with voice or text answers and structured feedback.</p>
        <form onSubmit={startInterview} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
          <Field label="Target Role">
            <select className="sn-input" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
              {CAREER_ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Question Type">
            <select className="sn-input" value={questionType} onChange={(e) => setQuestionType(e.target.value)}>
              <option value="Technical">Technical</option>
              <option value="HR">HR</option>
              <option value="Behavioral">Behavioral</option>
            </select>
          </Field>
          <Field label="Difficulty">
            <select className="sn-input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </Field>
          <Button type="submit" disabled={busy}>{busy ? 'Starting...' : 'Start Interview'}</Button>
        </form>
      </Card>

      {activeSession && (
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold m-0">{activeSession.target_role} — {activeSession.question_type} ({activeSession.difficulty})</h2>
            <Badge tone="neutral">{activeSession.source}</Badge>
          </div>
          <form onSubmit={submitAnswers} className="space-y-4">
            {activeSession.questions.map((q, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Q{idx + 1}. {q}</span>
                  <Button type="button" size="sm" variant="outline" onClick={() => dictateAnswer(idx)}>
                    <Mic size={13} /> Voice Input
                  </Button>
                </div>
                <textarea
                  className="sn-input min-h-[80px]"
                  required
                  value={answers[idx] || ''}
                  onChange={(e) => setAnswers((prev) => prev.map((a, i) => (i === idx ? e.target.value : a)))}
                  placeholder="Type or dictate your response..."
                />
              </div>
            ))}
            <Button type="submit" disabled={busy}>{busy ? 'Evaluating...' : 'Submit for AI Feedback'}</Button>
          </form>

          {activeSession.feedback && (
            <div className="mt-4 p-4 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)] space-y-2">
              <div className="flex flex-wrap gap-2">
                <Badge tone="primary">Relevance: {activeSession.feedback.relevance_score}%</Badge>
                <Badge tone="primary">Clarity: {activeSession.feedback.clarity_score}%</Badge>
                <Badge tone="primary">Accuracy: {activeSession.feedback.accuracy_score}%</Badge>
              </div>
              <p className="text-sm m-0">{activeSession.feedback.feedback_text}</p>
              <ul className="text-xs text-[var(--sn-muted)] list-disc pl-4 m-0">
                {(activeSession.feedback.improvements || []).map((imp, i) => <li key={i}>{imp}</li>)}
              </ul>
            </div>
          )}
        </Card>
      )}

      {history.length > 0 && (
        <Card>
          <h2 className="text-base font-semibold m-0 mb-3">Interview History</h2>
          <div className="space-y-2">
            {history.map((item) => (
              <div key={item.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex items-center justify-between gap-2 text-sm">
                <div>
                  <div className="font-medium">{item.target_role} · {item.question_type} ({item.difficulty})</div>
                  <div className="text-xs text-[var(--sn-muted)]">{new Date(item.created_at).toLocaleDateString()}</div>
                </div>
                <Button size="sm" variant="secondary" onClick={() => { setActiveSession(item); setAnswers(item.answers || []); }}>
                  Review
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export function PortfolioPage({ onRefresh, onNotify }) {
  const [projects, setProjects] = useState([]);
  const [certs, setCerts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', technologies: '', github_url: '', live_url: '', completion_date: '', image_url: '' });
  const [certForm, setCertForm] = useState({ title: '', issuer: '', issue_date: '', credential_url: '' });

  async function loadPortfolio() {
    const [p, c] = await Promise.all([apiRequest('/api/skill-hub/projects'), apiRequest('/api/skill-hub/certifications')]);
    setProjects(p.projects || []);
    setCerts(c.certifications || []);
  }

  useEffect(() => {
    loadPortfolio();
  }, []);

  async function saveProject(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await apiRequest(`/api/skill-hub/projects/${editingId}`, { method: 'PUT', body: form });
        onNotify('Project updated.');
      } else {
        await apiRequest('/api/skill-hub/projects', { method: 'POST', body: form });
        onNotify('Project added to portfolio.');
      }
      setEditingId(null);
      setForm({ title: '', description: '', technologies: '', github_url: '', live_url: '', completion_date: '', image_url: '' });
      await loadPortfolio();
      onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    await apiRequest(`/api/skill-hub/projects/${deleteId}`, { method: 'DELETE' });
    setDeleteId(null);
    onNotify('Project deleted.');
    await loadPortfolio();
    onRefresh();
  }

  async function addCert(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/skill-hub/certifications', { method: 'POST', body: certForm });
      setCertForm({ title: '', issuer: '', issue_date: '', credential_url: '' });
      onNotify('Certification added.');
      await loadPortfolio();
      onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-1">Project Portfolio</h1>
        <p className="text-xs text-[var(--sn-muted)] mb-4">Showcase real projects with technologies, GitHub repositories, live demos, and screenshots.</p>
        <form onSubmit={saveProject} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Project Title" required><input className="sn-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Technologies (comma separated)" required><input className="sn-input" required value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} placeholder="react, node.js, postgresql" /></Field>
            <Field label="GitHub Repository URL"><input className="sn-input" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} /></Field>
            <Field label="Live Website URL"><input className="sn-input" value={form.live_url} onChange={(e) => setForm({ ...form, live_url: e.target.value })} /></Field>
            <Field label="Completion Date"><input className="sn-input" value={form.completion_date} onChange={(e) => setForm({ ...form, completion_date: e.target.value })} placeholder="e.g., 2026-11" /></Field>
            <Field label="Project Image (optional, max 150KB)">
              <input
                type="file"
                accept="image/*"
                className="sn-input text-xs"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setForm({ ...form, image_url: await readFileAsDataUrl(f, 150) });
                }}
              />
            </Field>
          </div>
          <Field label="Description" required>
            <textarea className="sn-input min-h-[80px]" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="flex gap-2">
            <Button type="submit">{editingId ? 'Update Project' : 'Add Project'}</Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm({ title: '', description: '', technologies: '', github_url: '', live_url: '', completion_date: '', image_url: '' }); }}>
                Cancel Edit
              </Button>
            )}
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {projects.map((p) => (
          <Card key={p.id}>
            {p.image_url && <img src={p.image_url} alt={p.title} className="w-full h-44 object-cover rounded-[12px] mb-3 border border-[var(--sn-border)]" />}
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold m-0">{p.title}</h3>
                {p.completion_date && <span className="text-xs text-[var(--sn-muted)]">Completed {p.completion_date}</span>}
              </div>
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditingId(p.id);
                    setForm({
                      title: p.title,
                      description: p.description,
                      technologies: (p.technologies || []).join(', '),
                      github_url: p.github_url || '',
                      live_url: p.live_url || '',
                      completion_date: p.completion_date || '',
                      image_url: p.image_url || '',
                    });
                  }}
                >
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleteId(p.id)}>Delete</Button>
              </div>
            </div>
            <p className="text-sm text-[var(--sn-muted)] my-2">{p.description}</p>
            <div className="flex flex-wrap gap-1 mb-2">{(p.technologies || []).map((t) => <Badge key={t}>{t}</Badge>)}</div>
            <div className="flex gap-4 text-xs">
              {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="text-[var(--sn-primary)] hover:underline">GitHub Repo</a>}
              {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="text-[var(--sn-primary)] hover:underline">Live Demo</a>}
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">Certifications</h2>
        <form onSubmit={addCert} className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-3 items-end">
          <Field label="Title" required><input className="sn-input" required value={certForm.title} onChange={(e) => setCertForm({ ...certForm, title: e.target.value })} /></Field>
          <Field label="Issuer" required><input className="sn-input" required value={certForm.issuer} onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })} /></Field>
          <Field label="Date"><input className="sn-input" value={certForm.issue_date} onChange={(e) => setCertForm({ ...certForm, issue_date: e.target.value })} placeholder="2026-10" /></Field>
          <Button type="submit"><Award size={14} /> Add Cert</Button>
        </form>
        <div className="space-y-2">
          {certs.map((c) => (
            <div key={c.id} className="text-sm p-2.5 rounded-[12px] border border-[var(--sn-border)] flex justify-between">
              <span><strong>{c.title}</strong> — {c.issuer}</span>
              <span className="text-xs text-[var(--sn-muted)]">{c.issue_date}</span>
            </div>
          ))}
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Project"
        message="Are you sure you want to delete this project from your portfolio?"
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

export function MentorPage({ language, onNotify }) {
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [chatLang, setChatLang] = useState(language || 'en');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiConfig, setAiConfig] = useState({ configured: false, model: 'gemini-2.5-flash', maskedKey: '' });
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [modelInput, setModelInput] = useState('gemini-2.5-flash');
  const [savingKey, setSavingKey] = useState(false);

  async function loadHistory() {
    const [d, cfg] = await Promise.all([
      apiRequest('/api/ai/mentor/history'),
      apiRequest('/api/ai/config').catch(() => ({ configured: false, model: 'gemini-2.5-flash' })),
    ]);
    setSessions(d.sessions || []);
    setAiConfig(cfg);
    if (cfg?.model) setModelInput(cfg.model);
    if (!activeId && d.sessions?.length > 0) setActiveId(d.sessions[0].id);
  }

  useEffect(() => {
    loadHistory();
  }, []);

  const activeSession = sessions.find((s) => s.id === activeId);

  async function sendMessage(e) {
    e.preventDefault();
    if (!input.trim()) return;
    setBusy(true);
    try {
      const res = await apiRequest('/api/ai/mentor', {
        method: 'POST',
        body: { message: input, language: chatLang, sessionId: activeId },
      });
      setActiveId(res.session.id);
      setInput('');
      await loadHistory();
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function deleteSession(id) {
    await apiRequest(`/api/ai/mentor/history/${id}`, { method: 'DELETE' });
    if (activeId === id) setActiveId(null);
    loadHistory();
  }

  async function saveAiStudioKey(e) {
    e.preventDefault();
    setSavingKey(true);
    try {
      const res = await apiRequest('/api/ai/config', {
        method: 'POST',
        body: { apiKey: apiKeyInput, model: modelInput },
      });
      setAiConfig({ configured: res.configured, model: res.model, maskedKey: res.maskedKey });
      setApiKeyInput('');
      setKeyModalOpen(false);
      onNotify(res.message || 'Google AI Studio key connected!');
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setSavingKey(false);
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-4">
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold m-0">Conversations</h2>
          <Button size="sm" variant="secondary" onClick={() => setActiveId(null)}>+ New</Button>
        </div>
        <div className="space-y-1.5">
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveId(s.id)}
                className={`flex-1 text-left px-2.5 py-2 rounded-[12px] text-xs cursor-pointer truncate ${
                  activeId === s.id ? 'bg-[var(--sn-primary)] text-white' : 'hover:bg-black/5'
                }`}
              >
                {s.session_title}
              </button>
              <button
                type="button"
                aria-label="Delete chat"
                onClick={() => deleteSession(s.id)}
                className="p-1.5 text-[var(--sn-muted)] hover:text-red-600 cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          {sessions.length === 0 && <p className="text-xs text-[var(--sn-muted)]">Start your first career mentor chat.</p>}
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--sn-border)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold m-0 flex items-center gap-2"><Sparkles size={18} className="text-[var(--sn-primary)]" /> AI Career Mentor</h1>
              <Badge tone={aiConfig.configured ? 'primary' : 'neutral'}>
                {aiConfig.configured ? `Google AI Studio (${aiConfig.model})` : 'Rule-Based Fallback'}
              </Badge>
            </div>
            <p className="text-xs text-[var(--sn-muted)] m-0 mt-0.5">Ask any career, coding, interview, or roadmap question in English or Tamil (தமிழ்)</p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant={aiConfig.configured ? 'outline' : 'secondary'} onClick={() => setKeyModalOpen(true)}>
              <KeyRound size={13} /> {aiConfig.configured ? `Key (${aiConfig.maskedKey})` : 'Connect Google AI Studio Key'}
            </Button>
            <select className="sn-input w-auto text-xs" value={chatLang} onChange={(e) => setChatLang(e.target.value)}>
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 min-h-[260px] max-h-[420px] overflow-y-auto mb-3 pr-1">
          {!activeSession ? (
            <div className="text-xs text-[var(--sn-muted)] py-10 text-center">
              Ask any question — e.g., &ldquo;How do I build an Android or React portfolio project?&rdquo; or &ldquo;Compare AI Engineer vs Data Scientist.&rdquo;
            </div>
          ) : (
            activeSession.messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-[12px] text-sm whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[var(--sn-primary)] text-white ml-8'
                    : 'bg-[var(--sn-bg)] border border-[var(--sn-border)] mr-8'
                }`}
              >
                {m.text}
                {m.source && <div className="text-[10px] opacity-70 mt-1">Source: {m.source}</div>}
              </div>
            ))
          )}
        </div>

        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            className="sn-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={chatLang === 'ta' ? 'உங்கள் கேள்வியை உள்ளிடவும்...' : 'Ask your question...'}
          />
          <Button type="submit" disabled={busy}><Send size={15} /> {busy ? '...' : 'Send'}</Button>
        </form>
      </Card>

      <Modal open={keyModalOpen} onClose={() => setKeyModalOpen(false)} title="Connect Google AI Studio (Gemini) API Key">
        <form onSubmit={saveAiStudioKey} className="space-y-3">
          <p className="text-xs text-[var(--sn-muted)] m-0">
            Create a Gemini API key in{' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-[var(--sn-primary)] underline">
              Google AI Studio
            </a>{' '}
            (note: Gemini API keys come from Google AI Studio, not Android Studio). Your key is verified and stored strictly on the backend server in <code>backend/.env</code> — never exposed to the browser.
          </p>
          <Field label="Google AI Studio API Key" required>
            <input
              type="password"
              className="sn-input"
              required
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIza..."
            />
          </Field>
          <Field label="Gemini Model">
            <select className="sn-input" value={modelInput} onChange={(e) => setModelInput(e.target.value)}>
              <option value="gemini-2.5-flash">gemini-2.5-flash</option>
              <option value="gemini-2.0-flash">gemini-2.0-flash</option>
            </select>
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setKeyModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={savingKey}>{savingKey ? 'Verifying...' : 'Verify & Save to Backend'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function CareerSimulatorPage({ onNavigate, onNotify }) {
  const [comparisons, setComparisons] = useState([]);

  useEffect(() => {
    apiRequest('/api/skill-hub/career-simulator', { method: 'POST', body: { roles: CAREER_ROLES } })
      .then((d) => setComparisons(d.comparisons || []))
      .catch((err) => onNotify(err.message, 'error'));
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-1 flex items-center gap-2"><Compass size={19} className="text-[var(--sn-primary)]" /> AI Career Simulator</h1>
        <p className="text-xs text-[var(--sn-muted)] m-0">Compare multiple career tracks against your current skills, preparation duration, and live Skill Nest openings.</p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {comparisons.map((c) => (
          <Card key={c.title} hover>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="text-base font-semibold m-0">{c.title}</h2>
              <Badge tone="primary">{c.matchPercentage}% match</Badge>
            </div>
            <p className="text-xs text-[var(--sn-muted)] mb-3">{c.description}</p>
            <ProgressBar value={c.matchPercentage} label="Current Readiness" />
            <div className="text-xs space-y-1.5 mt-3">
              <div><strong>Matched:</strong> {c.matchedSkills.join(', ') || 'None yet'}</div>
              <div><strong>Missing:</strong> {c.missingSkills.join(', ') || 'All covered'}</div>
              <div><strong>Prep Duration:</strong> {c.estimatedDuration}</div>
              <div><strong>Recommended Projects:</strong> {c.recommendedProjects.join('; ')}</div>
              <div><strong>Open Skill Nest Jobs:</strong> {c.openOpportunitiesCount}</div>
            </div>
            <div className="mt-3">
              <Button size="sm" className="w-full" onClick={() => onNavigate('roadmap', { role: c.title })}>
                Select Path & Generate Roadmap
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
