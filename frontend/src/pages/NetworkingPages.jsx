import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  BriefcaseBusiness,
  CheckCircle2,
  Flag,
  Heart,
  ImagePlus,
  MessageCircle,
  Paperclip,
  Send,
  Share2,
  ShieldAlert,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { apiRequest, readFileAsDataUrl } from '../services/api.js';
import { Badge, Button, Card, ConfirmDialog, Field, Modal } from '../components/ui.jsx';

export function HomeFeedPage({ profile, searchQuery, onNavigate, onNotify }) {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [commentText, setCommentText] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState('');
  const [publicModal, setPublicModal] = useState(null);
  const isBusiness = profile?.hub === 'business';

  async function loadPosts() {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (category) params.set('category', category);
    if (savedOnly) params.set('saved', 'true');
    const d = await apiRequest(`/api/posts?${params.toString()}`);
    setPosts(d.posts || []);
  }

  useEffect(() => {
    loadPosts();
  }, [searchQuery, category, savedOnly]);

  async function toggleLike(id) {
    await apiRequest(`/api/posts/${id}/like`, { method: 'POST' });
    loadPosts();
  }

  async function toggleSave(id) {
    const res = await apiRequest(`/api/posts/${id}/save`, { method: 'POST' });
    onNotify(res.saved ? 'Post saved.' : 'Post unsaved.');
    loadPosts();
  }

  async function addComment(e, id) {
    e.preventDefault();
    const text = (commentText[id] || '').trim();
    if (!text) return;
    await apiRequest(`/api/posts/${id}/comments`, { method: 'POST', body: { body: text } });
    setCommentText((p) => ({ ...p, [id]: '' }));
    loadPosts();
  }

  async function saveEdit(id) {
    await apiRequest(`/api/posts/${id}`, { method: 'PUT', body: { body: editBody } });
    setEditingId(null);
    onNotify('Post updated.');
    loadPosts();
  }

  async function deletePost(id) {
    await apiRequest(`/api/posts/${id}`, { method: 'DELETE' });
    onNotify('Post deleted.');
    loadPosts();
  }

  async function reportPost(id) {
    await apiRequest('/api/reports', { method: 'POST', body: { targetType: 'post', targetId: id, reason: 'Inappropriate or spam content' } });
    onNotify('Post reported to moderators.');
  }

  async function viewAuthor(userId) {
    try {
      const d = await apiRequest(`/api/profiles/public/${userId}`);
      setPublicModal(d);
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge tone="primary">{isBusiness ? 'BUSINESS HUB' : 'SKILL HUB'}</Badge>
            <h1 className="text-xl font-bold m-0 mt-1.5">
              {isBusiness ? 'Discover verified talent & share company updates' : 'Build your future, one skill at a time'}
            </h1>
            <p className="text-xs text-[var(--sn-muted)] m-0 mt-1">
              {isBusiness
                ? 'Post opportunities, inspect deterministic candidate skill matches, and manage interviews.'
                : 'Complete your AI career assessment, build projects, and apply with transparent skill matching.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => onNavigate(isBusiness ? 'talent-match' : 'assessment')}>
              {isBusiness ? 'AI Talent Match' : 'AI Career Assessment'}
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('post')}>Create Post</Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <select className="sn-input w-auto text-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option value="update">Updates</option>
          <option value="project">Project Showcases</option>
          <option value="achievement">Achievements</option>
          <option value="course">Course Milestones</option>
          <option value="job">Job Announcements</option>
        </select>
        <Button size="sm" variant={savedOnly ? 'primary' : 'outline'} onClick={() => setSavedOnly((s) => !s)}>
          <Bookmark size={13} /> {savedOnly ? 'Showing Saved' : 'Saved Posts'}
        </Button>
      </div>

      {posts.length === 0 ? (
        <Card><p className="text-sm text-[var(--sn-muted)] m-0">No posts match your current filter. Share an update in the Post tab!</p></Card>
      ) : (
        posts.map((p) => (
          <Card key={p.id}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <button type="button" onClick={() => viewAuthor(p.author.id)} className="text-left cursor-pointer hover:underline">
                <div className="font-semibold text-sm">{p.author.name}</div>
                <div className="text-xs text-[var(--sn-muted)]">{p.author.headline}</div>
              </button>
              <div className="flex items-center gap-1.5">
                <Badge tone="neutral">{p.category}</Badge>
                {p.is_demo && <Badge tone="sage">Demo</Badge>}
              </div>
            </div>

            {editingId === p.id ? (
              <div className="space-y-2 my-2">
                <textarea className="sn-input min-h-[80px]" value={editBody} onChange={(e) => setEditBody(e.target.value)} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => saveEdit(p.id)}>Save</Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <p className="text-sm whitespace-pre-wrap my-2">{p.body}</p>
            )}

            {p.image_url && <img src={p.image_url} alt="Post attachment" className="w-full max-h-72 object-cover rounded-[12px] my-2 border border-[var(--sn-border)]" />}
            {p.hashtags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {p.hashtags.map((h) => <Badge key={h}>#{h}</Badge>)}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--sn-border)]">
              <Button size="sm" variant={p.likedByMe ? 'primary' : 'ghost'} onClick={() => toggleLike(p.id)}>
                <Heart size={14} /> {p.likesCount}
              </Button>
              <Button size="sm" variant={p.savedByMe ? 'secondary' : 'ghost'} onClick={() => toggleSave(p.id)}>
                <Bookmark size={14} /> {p.savedByMe ? 'Saved' : 'Save'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard?.writeText(`${p.author.name}: ${p.body}`).catch(() => {});
                  onNotify('Post snippet copied to clipboard.');
                }}
              >
                <Share2 size={14} /> Share
              </Button>
              {p.owner === profile?.id ? (
                <>
                  <Button size="sm" variant="ghost" onClick={() => { setEditingId(p.id); setEditBody(p.body); }}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => deletePost(p.id)}><Trash2 size={13} /> Delete</Button>
                </>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => reportPost(p.id)}><Flag size={13} /> Report</Button>
              )}
            </div>

            <div className="mt-3 space-y-2">
              {(p.comments || []).map((c) => (
                <div key={c.id} className="text-xs p-2 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
                  <strong>{c.authorName}:</strong> {c.body}
                </div>
              ))}
              <form onSubmit={(e) => addComment(e, p.id)} className="flex gap-2">
                <input
                  className="sn-input py-1.5 text-xs"
                  placeholder="Write a comment..."
                  value={commentText[p.id] || ''}
                  onChange={(e) => setCommentText((prev) => ({ ...prev, [p.id]: e.target.value }))}
                />
                <Button size="sm" type="submit">Comment</Button>
              </form>
            </div>
          </Card>
        ))
      )}

      <Modal open={Boolean(publicModal)} onClose={() => setPublicModal(null)} title={publicModal?.profile?.name || 'Profile'}>
        {publicModal && (
          <div className="space-y-2 text-sm">
            <div className="text-[var(--sn-muted)]">{publicModal.profile.headline}</div>
            <div><strong>Hub:</strong> {publicModal.profile.hub} · {publicModal.profile.city}</div>
            <div><strong>Skills:</strong> {(publicModal.profile.skills || []).join(', ') || '—'}</div>
            <div><strong>Projects:</strong> {publicModal.projects?.length || 0}</div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function PostPage({ onPosted, onNotify }) {
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('update');
  const [hashtags, setHashtags] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiRequest('/api/posts', { method: 'POST', body: { body, category, hashtags, image_url: imageUrl } });
      setBody('');
      setHashtags('');
      setImageUrl('');
      onNotify('Post published to feed!');
      onPosted();
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h1 className="text-xl font-bold m-0 mb-1">Create a Professional Post</h1>
      <p className="text-xs text-[var(--sn-muted)] mb-4">Share career achievements, project demos, course milestones, or job updates.</p>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Post Category">
          <select className="sn-input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="update">Career / Business Update</option>
            <option value="project">Project Announcement</option>
            <option value="achievement">Achievement</option>
            <option value="course">Course Completion</option>
            <option value="job">Job Announcement</option>
            <option value="article">Article / Insight</option>
          </select>
        </Field>
        <Field label="Post Content" required>
          <textarea className="sn-input min-h-[120px]" required maxLength={4000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="What did you build, learn, or launch today?" />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Hashtags (space or comma separated)">
            <input className="sn-input" value={hashtags} onChange={(e) => setHashtags(e.target.value)} placeholder="react python career" />
          </Field>
          <Field label="Attach Image (optional, max 150KB)">
            <label className="sn-input flex items-center gap-2 cursor-pointer text-xs text-[var(--sn-muted)]">
              <ImagePlus size={14} /> <span>{imageUrl ? 'Image attached' : 'Choose Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setImageUrl(await readFileAsDataUrl(f, 150));
                }}
              />
            </label>
          </Field>
        </div>
        <Button type="submit" disabled={busy}>{busy ? 'Publishing...' : 'Publish Post'}</Button>
      </form>
    </Card>
  );
}

export function JobsPage({ profile, searchQuery, onNavigate, onRefresh, onNotify }) {
  const isBusiness = profile?.hub === 'business';
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('');
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [jobForm, setJobForm] = useState({
    title: '',
    company_name: profile?.company || '',
    description: '',
    skills: '',
    preferred_skills: '',
    qualification: '',
    experience_required: '0-2 years',
    location: 'Remote',
    employment_type: 'Full-time',
    work_mode: 'Remote',
    salary_range: '',
    deadline: '',
    vacancies: 1,
    age_appropriate_for_minors: false,
  });

  async function loadAll() {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (typeFilter) params.set('type', typeFilter);
    if (workModeFilter) params.set('workMode', workModeFilter);
    if (isBusiness) params.set('mine', 'true');
    const [jRes, aRes] = await Promise.all([
      apiRequest(`/api/jobs?${params.toString()}`),
      apiRequest('/api/applications'),
    ]);
    setJobs(jRes.jobs || []);
    setApps(aRes.applications || []);
  }

  useEffect(() => {
    loadAll();
  }, [searchQuery, typeFilter, workModeFilter, isBusiness]);

  async function createJob(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/jobs', { method: 'POST', body: jobForm });
      setJobForm({ ...jobForm, title: '', description: '', skills: '', preferred_skills: '' });
      onNotify('Job posting published and matched candidates notified!');
      await loadAll();
      onRefresh();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function toggleJobStatus(job) {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    await apiRequest(`/api/jobs/${job.id}`, { method: 'PUT', body: { status: nextStatus } });
    onNotify(`Job marked as ${nextStatus}.`);
    loadAll();
  }

  async function submitApplication(e) {
    e.preventDefault();
    try {
      await apiRequest(`/api/jobs/${applyModalJob.id}/apply`, { method: 'POST', body: { coverNote } });
      setApplyModalJob(null);
      setCoverNote('');
      onNotify('Application submitted!');
      loadAll();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function toggleSaveJob(id) {
    const res = await apiRequest(`/api/jobs/${id}/save`, { method: 'POST' });
    onNotify(res.saved ? 'Job saved.' : 'Removed from saved jobs.');
    loadAll();
  }

  async function updateAppStatus(appId, status) {
    await apiRequest(`/api/applications/${appId}/status`, { method: 'PATCH', body: { status } });
    onNotify(`Application status updated to ${status}.`);
    loadAll();
  }

  return (
    <div className="space-y-4">
      {isBusiness ? (
        <Card>
          <h1 className="text-xl font-bold m-0 mb-1">Publish Opportunity</h1>
          <p className="text-xs text-[var(--sn-muted)] mb-4">Create full-time jobs, internships, or project-based opportunities.</p>
          <form onSubmit={createJob} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Job Title" required><input className="sn-input" required value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} /></Field>
              <Field label="Company Name"><input className="sn-input" value={jobForm.company_name} onChange={(e) => setJobForm({ ...jobForm, company_name: e.target.value })} /></Field>
              <Field label="Required Skills (comma separated)" required><input className="sn-input" required value={jobForm.skills} onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })} placeholder="react, node.js, sql" /></Field>
              <Field label="Preferred Skills"><input className="sn-input" value={jobForm.preferred_skills} onChange={(e) => setJobForm({ ...jobForm, preferred_skills: e.target.value })} /></Field>
              <Field label="Employment Type">
                <select className="sn-input" value={jobForm.employment_type} onChange={(e) => setJobForm({ ...jobForm, employment_type: e.target.value })}>
                  {['Full-time', 'Part-time', 'Internship', 'Freelance', 'Project'].map((x) => <option key={x}>{x}</option>)}
                </select>
              </Field>
              <Field label="Work Mode">
                <select className="sn-input" value={jobForm.work_mode} onChange={(e) => setJobForm({ ...jobForm, work_mode: e.target.value })}>
                  {['Remote', 'Hybrid', 'On-site'].map((x) => <option key={x}>{x}</option>)}
                </select>
              </Field>
              <Field label="Location"><input className="sn-input" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} /></Field>
              <Field label="Salary / Stipend (optional)"><input className="sn-input" value={jobForm.salary_range} onChange={(e) => setJobForm({ ...jobForm, salary_range: e.target.value })} /></Field>
            </div>
            <Field label="Job Description" required>
              <textarea className="sn-input min-h-[85px]" required value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} />
            </Field>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={jobForm.age_appropriate_for_minors} onChange={(e) => setJobForm({ ...jobForm, age_appropriate_for_minors: e.target.checked })} />
              <span>Age-appropriate supervised learning internship / project (eligible for under-18 learners)</span>
            </label>
            <Button type="submit"><BriefcaseBusiness size={15} /> Publish Posting</Button>
          </form>
        </Card>
      ) : (
        <Card>
          <h1 className="text-xl font-bold m-0 mb-1">Job & Internship Finder</h1>
          <p className="text-xs text-[var(--sn-muted)] mb-3">Ranked by deterministic skill match with transparent missing-skill breakdowns.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select className="sn-input text-xs" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">All Employment Types</option>
              {['Full-time', 'Part-time', 'Internship', 'Freelance', 'Project'].map((x) => <option key={x}>{x}</option>)}
            </select>
            <select className="sn-input text-xs" value={workModeFilter} onChange={(e) => setWorkModeFilter(e.target.value)}>
              <option value="">All Work Modes</option>
              {['Remote', 'Hybrid', 'On-site'].map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {jobs.map((j) => (
          <Card key={j.id} hover>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold m-0">{j.title}</h2>
                  {j.company_verified && <Badge tone="primary"><CheckCircle2 size={12} /> Verified</Badge>}
                  <Badge tone={j.status === 'open' ? 'sage' : 'danger'}>{j.status}</Badge>
                </div>
                <div className="text-xs text-[var(--sn-muted)] mt-0.5">
                  {j.company_name} · {j.employment_type} · {j.work_mode} · {j.location} {j.salary_range ? `· ${j.salary_range}` : ''}
                </div>
              </div>
              {!isBusiness && j.match?.matchPercentage !== null && (
                <Badge tone="primary">{j.match.matchPercentage}% skill match</Badge>
              )}
            </div>

            <p className="text-sm text-[var(--sn-muted)] my-2">{j.description}</p>
            <div className="flex flex-wrap gap-1 mb-2">
              {(j.skills || []).map((s) => <Badge key={s}>{s}</Badge>)}
            </div>
            {!isBusiness && j.match && (
              <p className="text-xs text-[var(--sn-muted)] mb-3">{j.match.explanation}</p>
            )}

            <div className="flex flex-wrap gap-2">
              {isBusiness ? (
                <>
                  <Button size="sm" variant="secondary" onClick={() => toggleJobStatus(j)}>
                    {j.status === 'open' ? 'Close Posting' : 'Reopen Posting'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => onNavigate('talent-match')}>
                    View Matched Candidates ({j.applicantsCount} applicants)
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="sm"
                    disabled={Boolean(j.myApplication) || j.status !== 'open'}
                    onClick={() => setApplyModalJob(j)}
                  >
                    {j.myApplication ? `Applied (${j.myApplication.status})` : 'Apply Now'}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => toggleSaveJob(j.id)}>
                    {j.saved ? 'Saved' : 'Save Job'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => onNavigate('skill-gap')}>
                    Check Skill Gap
                  </Button>
                </>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Applications / Recruitment Pipeline */}
      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">
          {isBusiness ? 'Recruitment Pipeline (Applicants)' : 'My Applications'}
        </h2>
        {apps.length === 0 ? (
          <p className="text-sm text-[var(--sn-muted)] m-0">No applications yet.</p>
        ) : (
          <div className="space-y-2.5">
            {apps.map((a) => (
              <div key={a.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">
                    {isBusiness ? `${a.candidateName} → ${a.jobTitle}` : `${a.jobTitle} (${a.companyName})`}
                  </div>
                  <div className="text-xs text-[var(--sn-muted)]">
                    Status: <strong>{a.status}</strong> · Match: {a.matchPercentage}%
                  </div>
                </div>
                {isBusiness && (
                  <select className="sn-input w-auto text-xs" value={a.status} onChange={(e) => updateAppStatus(a.id, e.target.value)}>
                    {['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed', 'Selected', 'Not Selected'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={Boolean(applyModalJob)} onClose={() => setApplyModalJob(null)} title={`Apply to ${applyModalJob?.title || ''}`}>
        <form onSubmit={submitApplication} className="space-y-3">
          <Field label="Optional Cover Note">
            <textarea className="sn-input min-h-[90px]" value={coverNote} onChange={(e) => setCoverNote(e.target.value)} placeholder="Highlight relevant projects or coursework..." />
          </Field>
          <Button type="submit" className="w-full">Submit Application</Button>
        </form>
      </Modal>
    </div>
  );
}

export function MessagesPage({ profile, initialPeerId, onNotify }) {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState({ url: '', name: '' });
  const [search, setSearch] = useState('');
  const [newRecipientId, setNewRecipientId] = useState(initialPeerId || '');
  const [peers, setPeers] = useState([]);

  async function loadConversations() {
    const [cRes, pRes] = await Promise.all([
      apiRequest('/api/messages/conversations'),
      apiRequest('/api/profiles/search'),
    ]);
    setConversations(cRes.conversations || []);
    setPeers((pRes.profiles || []).filter((p) => p.id !== profile?.id));
    if (!activeConvId && !initialPeerId && cRes.conversations?.length > 0) {
      setActiveConvId(cRes.conversations[0].id);
    }
  }

  async function loadMessages(cid) {
    if (!cid) return;
    const d = await apiRequest(`/api/messages/conversations/${cid}`);
    setMessages(d.messages || []);
  }

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (activeConvId) loadMessages(activeConvId);
    const timer = setInterval(() => {
      if (activeConvId) loadMessages(activeConvId);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeConvId]);

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const effectiveRecipientId = activeConv?.peer?.id || newRecipientId;

  async function sendMessage(e) {
    e.preventDefault();
    if (!effectiveRecipientId) {
      onNotify('Select a conversation or recipient first.', 'error');
      return;
    }
    try {
      const res = await apiRequest('/api/messages/send', {
        method: 'POST',
        body: {
          recipientId: effectiveRecipientId,
          body: text,
          attachment_url: attachment.url,
          attachment_name: attachment.name,
        },
      });
      setText('');
      setAttachment({ url: '', name: '' });
      setActiveConvId(res.conversation.id);
      await loadConversations();
      await loadMessages(res.conversation.id);
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function blockPeer() {
    if (!effectiveRecipientId) return;
    await apiRequest(`/api/users/${effectiveRecipientId}/block`, { method: 'POST' });
    onNotify('User blocked.');
    setActiveConvId(null);
    loadConversations();
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4">
      <Card>
        <h1 className="text-base font-bold m-0 mb-2">Messages</h1>
        <input className="sn-input text-xs mb-2" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations..." />
        <select
          className="sn-input text-xs mb-3"
          value={newRecipientId}
          onChange={(e) => {
            setNewRecipientId(e.target.value);
            const existing = conversations.find((c) => c.peer.id === e.target.value);
            setActiveConvId(existing ? existing.id : null);
          }}
        >
          <option value="">+ Start new chat with...</option>
          {peers.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.hub})</option>)}
        </select>

        <div className="space-y-1.5">
          {conversations
            .filter((c) => !search || c.peer.name.toLowerCase().includes(search.toLowerCase()))
            .map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveConvId(c.id)}
                className={`w-full text-left p-2.5 rounded-[12px] text-xs cursor-pointer flex items-center justify-between ${
                  activeConvId === c.id ? 'bg-[var(--sn-primary)] text-white' : 'hover:bg-black/5'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{c.peer.name}</div>
                  <div className="opacity-75 truncate">{c.lastMessage?.body || 'Attachment'}</div>
                </div>
                {c.unreadCount > 0 && <Badge tone="primary">{c.unreadCount}</Badge>}
              </button>
            ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--sn-border)]">
          <div>
            <div className="font-semibold text-sm">{activeConv?.peer?.name || peers.find((p) => p.id === effectiveRecipientId)?.name || 'Select a conversation'}</div>
            <div className="text-xs text-[var(--sn-muted)]">{activeConv?.peer?.headline || ''}</div>
          </div>
          {effectiveRecipientId && (
            <Button size="sm" variant="outline" onClick={blockPeer}><ShieldAlert size={13} /> Block</Button>
          )}
        </div>

        <div className="space-y-2.5 min-h-[260px] max-h-[380px] overflow-y-auto mb-3 pr-1">
          {messages.map((m) => {
            const mine = m.sender_id === profile?.id;
            return (
              <div key={m.id} className={`p-2.5 rounded-[12px] text-sm max-w-[82%] ${mine ? 'ml-auto bg-[var(--sn-primary)] text-white' : 'bg-[var(--sn-bg)] border border-[var(--sn-border)]'}`}>
                {m.body && <p className="m-0">{m.body}</p>}
                {m.attachment_url && (
                  <a href={m.attachment_url} download={m.attachment_name || 'attachment'} className="text-xs underline block mt-1">
                    Attachment: {m.attachment_name || 'File'}
                  </a>
                )}
                <div className="text-[10px] opacity-70 mt-1">{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {mine ? (m.is_read ? '· Read' : '· Sent') : ''}</div>
              </div>
            );
          })}
          {messages.length === 0 && <p className="text-xs text-[var(--sn-muted)] text-center py-12">Send a message to start collaborating.</p>}
        </div>

        <form onSubmit={sendMessage} className="flex flex-wrap gap-2">
          <input className="sn-input flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message..." />
          <label className="sn-btn px-3 py-2 border border-[var(--sn-border)] cursor-pointer inline-flex items-center gap-1 text-xs">
            <Paperclip size={14} />
            <input
              type="file"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setAttachment({ url: await readFileAsDataUrl(f, 150), name: f.name });
              }}
            />
          </label>
          <Button type="submit"><Send size={14} /> Send</Button>
        </form>
      </Card>
    </div>
  );
}

export function ConnectionsPage({ onMessageUser, onNotify }) {
  const [connections, setConnections] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [query, setQuery] = useState('');
  const [removeId, setRemoveId] = useState(null);

  async function loadAll() {
    const [cRes, sRes] = await Promise.all([
      apiRequest('/api/connections'),
      apiRequest('/api/connections/suggestions'),
    ]);
    setConnections(cRes.connections || []);
    setSuggestions(sRes.suggestions || []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function searchPeople(e) {
    e.preventDefault();
    const d = await apiRequest(`/api/profiles/search?q=${encodeURIComponent(query)}`);
    setSearchResults(d.profiles || []);
  }

  async function sendRequest(userId) {
    try {
      await apiRequest('/api/connections/request', { method: 'POST', body: { userId } });
      onNotify('Connection request sent!');
      loadAll();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function respond(id, decision) {
    await apiRequest(`/api/connections/${id}/respond`, { method: 'POST', body: { decision } });
    onNotify(`Connection ${decision}.`);
    loadAll();
  }

  async function confirmRemove() {
    if (!removeId) return;
    await apiRequest(`/api/connections/${removeId}`, { method: 'DELETE' });
    setRemoveId(null);
    onNotify('Connection removed.');
    loadAll();
  }

  const incoming = connections.filter((c) => c.status === 'pending' && c.direction === 'incoming');
  const accepted = connections.filter((c) => c.status === 'accepted');

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-2">Professional Connections</h1>
        <form onSubmit={searchPeople} className="flex gap-2">
          <input className="sn-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search students, professionals, or recruiters by name or skill..." />
          <Button type="submit">Search</Button>
        </form>
        {searchResults.length > 0 && (
          <div className="mt-3 space-y-2">
            {searchResults.map((p) => (
              <div key={p.id} className="p-2.5 rounded-[12px] border border-[var(--sn-border)] flex items-center justify-between gap-2 text-sm">
                <div>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-[var(--sn-muted)]">{p.headline}</div>
                </div>
                <Button size="sm" onClick={() => sendRequest(p.id)}><UserPlus size={13} /> Connect</Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {incoming.length > 0 && (
        <Card>
          <h2 className="text-base font-semibold m-0 mb-3">Pending Requests ({incoming.length})</h2>
          <div className="space-y-2">
            {incoming.map((c) => (
              <div key={c.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm">{c.peer.name}</div>
                  <div className="text-xs text-[var(--sn-muted)]">{c.peer.headline}</div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => respond(c.id, 'accepted')}>Accept</Button>
                  <Button size="sm" variant="outline" onClick={() => respond(c.id, 'declined')}>Decline</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">My Network ({accepted.length})</h2>
        {accepted.length === 0 ? (
          <p className="text-sm text-[var(--sn-muted)] m-0">Connect with peers and recruiters below to grow your network.</p>
        ) : (
          <div className="space-y-2">
            {accepted.map((c) => (
              <div key={c.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm">{c.peer.name}</div>
                  <div className="text-xs text-[var(--sn-muted)]">{c.peer.headline}</div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => onMessageUser(c.peer.id)}><MessageCircle size={13} /> Message</Button>
                  <Button size="sm" variant="outline" onClick={() => setRemoveId(c.id)}>Remove</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">AI-Suggested Connections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {suggestions.map((s) => (
            <div key={s.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex flex-col justify-between gap-2">
              <div>
                <div className="font-semibold text-sm">{s.name}</div>
                <div className="text-xs text-[var(--sn-muted)]">{s.headline}</div>
                <div className="text-xs text-[var(--sn-primary)] mt-1">{s.reason}</div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => sendRequest(s.id)}><UserPlus size={13} /> Connect</Button>
            </div>
          ))}
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(removeId)}
        title="Remove Connection"
        message="Remove this person from your connections?"
        confirmLabel="Remove"
        onConfirm={confirmRemove}
        onCancel={() => setRemoveId(null)}
      />
    </div>
  );
}
