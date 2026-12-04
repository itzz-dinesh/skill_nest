import React, { useEffect, useState } from 'react';
import { BarChart3, Bookmark, CalendarClock, CheckCircle2, MessageCircle, Search, Sparkles, UserCheck } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { Badge, Button, Card, Field, Modal, ProgressBar } from '../components/ui.jsx';

export function BusinessDashboardPage({ onNavigate }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiRequest('/api/business/dashboard').then(setStats).catch(() => {});
  }, []);

  const cards = [
    ['Active Jobs', stats?.activeJobsCount ?? 0],
    ['Applications', stats?.totalApplicationsCount ?? 0],
    ['Matched Candidates', stats?.matchedCandidatesCount ?? 0],
    ['Shortlisted', stats?.shortlistedCount ?? 0],
    ['Upcoming Interviews', stats?.upcomingInterviewsCount ?? 0],
    ['Selected', stats?.selectedCount ?? 0],
  ];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h1 className="text-xl font-bold m-0">Business Recruitment Dashboard</h1>
            <p className="text-xs text-[var(--sn-muted)] m-0 mt-1">Monitor job postings, candidate matches, interviews, and hiring pipeline progress.</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => onNavigate('job')}>Post / Manage Jobs</Button>
            <Button size="sm" variant="secondary" onClick={() => onNavigate('talent-match')}>AI Talent Match</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {cards.map(([label, val]) => (
            <div key={label} className="p-3.5 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
              <div className="text-2xl font-bold text-[var(--sn-primary)]">{val}</div>
              <div className="text-xs text-[var(--sn-muted)]">{label}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">Recruitment Pipeline Breakdown</h2>
        <div className="space-y-2.5">
          {(stats?.stageCounts || []).map((s) => (
            <ProgressBar
              key={s.stage}
              label={s.stage}
              sublabel={`${s.count}`}
              value={stats?.totalApplicationsCount ? Math.round((s.count / stats.totalApplicationsCount) * 100) : 0}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

export function TalentMatchingPage({ jobs, onMessageUser, onNotify }) {
  const myJobs = jobs || [];
  const [selectedJobId, setSelectedJobId] = useState(myJobs[0]?.id || '');
  const [candidates, setCandidates] = useState([]);
  const [reviewCandidate, setReviewCandidate] = useState(null);
  const [interviewTarget, setInterviewTarget] = useState(null);
  const [ivForm, setIvForm] = useState({ interviewDate: '', interviewTime: '10:30', interviewType: 'Video', meetingLinkOrLocation: '', instructions: '' });

  async function loadMatches(jid) {
    if (!jid) return;
    try {
      const res = await apiRequest(`/api/business/candidates/match/${jid}`);
      setCandidates(res.candidates || []);
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  useEffect(() => {
    if (selectedJobId) loadMatches(selectedJobId);
  }, [selectedJobId]);

  async function toggleShortlist(candidateId) {
    const res = await apiRequest('/api/business/shortlist', { method: 'POST', body: { candidateId, jobId: selectedJobId } });
    onNotify(res.shortlisted ? 'Candidate shortlisted.' : 'Removed from shortlist.');
    loadMatches(selectedJobId);
  }

  async function scheduleInterview(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/business/interviews', {
        method: 'POST',
        body: { jobId: selectedJobId, candidateId: interviewTarget.candidateId, ...ivForm },
      });
      onNotify(`Interview scheduled with ${interviewTarget.name}.`);
      setInterviewTarget(null);
      setIvForm({ interviewDate: '', interviewTime: '10:30', interviewType: 'Video', meetingLinkOrLocation: '', instructions: '' });
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-1 flex items-center gap-2"><Sparkles size={19} className="text-[var(--sn-primary)]" /> AI Talent Matching</h1>
        <p className="text-xs text-[var(--sn-muted)] mb-3">
          Transparent skill-based candidate matching. Recommendations assist human decisions and exclude sensitive personal traits.
        </p>
        {myJobs.length === 0 ? (
          <p className="text-sm text-[var(--sn-muted)]">Publish a job posting first to match candidates.</p>
        ) : (
          <Field label="Select Job Posting">
            <select className="sn-input" value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}>
              {myJobs.map((j) => <option key={j.id} value={j.id}>{j.title} ({j.status})</option>)}
            </select>
          </Field>
        )}
      </Card>

      <div className="space-y-3">
        {candidates.map((c) => (
          <Card key={c.candidateId} hover>
            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
              <div>
                <h3 className="text-base font-semibold m-0">{c.name}</h3>
                <div className="text-xs text-[var(--sn-muted)]">{c.headline} · {c.city} · {c.experienceSummary}</div>
              </div>
              <Badge tone="primary">{c.matchPercentage}% match</Badge>
            </div>
            <p className="text-xs bg-[var(--sn-bg)] p-2.5 rounded-[12px] mb-2">{c.explanation}</p>
            <div className="flex flex-wrap gap-1 mb-3">
              {c.matchedSkills.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
              {c.missingSkills.map((s) => <Badge key={s} tone="danger">Missing: {s}</Badge>)}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant={c.shortlisted ? 'primary' : 'secondary'} onClick={() => toggleShortlist(c.candidateId)}>
                <Bookmark size={13} /> {c.shortlisted ? 'Shortlisted' : 'Shortlist'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setReviewCandidate(c)}>Review Portfolio</Button>
              <Button size="sm" variant="outline" onClick={() => setInterviewTarget(c)}>
                <CalendarClock size={13} /> Schedule Interview
              </Button>
              <Button size="sm" variant="outline" onClick={() => onMessageUser(c.candidateId)}>
                <MessageCircle size={13} /> Message
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={Boolean(reviewCandidate)} onClose={() => setReviewCandidate(null)} title={`Portfolio Review: ${reviewCandidate?.name || ''}`}>
        {reviewCandidate && (
          <div className="space-y-3 text-sm">
            <div><strong>Headline:</strong> {reviewCandidate.headline}</div>
            <div><strong>Education:</strong> {reviewCandidate.education || '—'}</div>
            <div><strong>Skills:</strong> {(reviewCandidate.skills || []).join(', ')}</div>
            <div>
              <strong>Projects ({reviewCandidate.projectsCount}):</strong>
              <div className="space-y-2 mt-1">
                {(reviewCandidate.projects || []).map((p) => (
                  <div key={p.id} className="p-2.5 rounded-[12px] border border-[var(--sn-border)] text-xs">
                    <div className="font-semibold">{p.title}</div>
                    <div className="text-[var(--sn-muted)]">{p.description}</div>
                  </div>
                ))}
                {reviewCandidate.projectsCount === 0 && <span className="text-xs text-[var(--sn-muted)]"> No projects listed.</span>}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(interviewTarget)} onClose={() => setInterviewTarget(null)} title={`Schedule Interview: ${interviewTarget?.name || ''}`}>
        <form onSubmit={scheduleInterview} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date" required><input type="date" className="sn-input" required value={ivForm.interviewDate} onChange={(e) => setIvForm({ ...ivForm, interviewDate: e.target.value })} /></Field>
            <Field label="Time" required><input type="time" className="sn-input" required value={ivForm.interviewTime} onChange={(e) => setIvForm({ ...ivForm, interviewTime: e.target.value })} /></Field>
          </div>
          <Field label="Interview Type">
            <select className="sn-input" value={ivForm.interviewType} onChange={(e) => setIvForm({ ...ivForm, interviewType: e.target.value })}>
              <option value="Video">Video Call</option>
              <option value="On-site">On-site</option>
              <option value="Phone">Phone</option>
            </select>
          </Field>
          <Field label="Meeting Link or Location">
            <input className="sn-input" value={ivForm.meetingLinkOrLocation} onChange={(e) => setIvForm({ ...ivForm, meetingLinkOrLocation: e.target.value })} placeholder="https://meet.example.com/... or Office Room 2B" />
          </Field>
          <Field label="Instructions">
            <textarea className="sn-input min-h-[70px]" value={ivForm.instructions} onChange={(e) => setIvForm({ ...ivForm, instructions: e.target.value })} />
          </Field>
          <Button type="submit" className="w-full">Confirm Schedule</Button>
        </form>
      </Modal>
    </div>
  );
}

export function CandidateSearchPage({ onMessageUser, onNotify }) {
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('');
  const [location, setLocation] = useState('');
  const [candidates, setCandidates] = useState([]);

  async function search() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (skill) params.set('skill', skill);
    if (location) params.set('location', location);
    const d = await apiRequest(`/api/business/candidates/search?${params.toString()}`);
    setCandidates(d.candidates || []);
  }

  useEffect(() => {
    search();
  }, []);

  async function toggleSave(candidateId) {
    const res = await apiRequest('/api/business/shortlist', { method: 'POST', body: { candidateId } });
    onNotify(res.shortlisted ? 'Candidate saved.' : 'Candidate removed from saved.');
    search();
  }

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-3 flex items-center gap-2"><UserCheck size={19} className="text-[var(--sn-primary)]" /> Candidate Search</h1>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input className="sn-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, headline, degree..." />
          <input className="sn-input" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="Skill (e.g., react)" />
          <input className="sn-input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City / Country" />
          <Button onClick={search}><Search size={14} /> Search</Button>
        </div>
      </Card>

      <div className="space-y-3">
        {candidates.map((c) => (
          <Card key={c.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold m-0">{c.name}</h3>
                <div className="text-xs text-[var(--sn-muted)]">{c.headline} · {c.city} · {c.education}</div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant={c.saved ? 'primary' : 'secondary'} onClick={() => toggleSave(c.id)}>
                  {c.saved ? 'Saved' : 'Save'}
                </Button>
                <Button size="sm" variant="outline" onClick={() => onMessageUser(c.id)}>Message</Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {(c.skills || []).map((s) => <Badge key={s}>{s}</Badge>)}
            </div>
            <div className="text-xs text-[var(--sn-muted)] mt-2">Projects: {c.projects?.length || 0} · Certifications: {c.certifications?.length || 0}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function InterviewsPage({ profile, onNotify }) {
  const [interviews, setInterviews] = useState([]);
  const isBusiness = profile?.hub === 'business';

  async function load() {
    const d = await apiRequest('/api/business/interviews');
    setInterviews(d.interviews || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id, status) {
    await apiRequest(`/api/business/interviews/${id}`, { method: 'PATCH', body: { status } });
    onNotify(`Interview marked as ${status}.`);
    load();
  }

  return (
    <Card>
      <h1 className="text-xl font-bold m-0 mb-1 flex items-center gap-2"><CalendarClock size={19} className="text-[var(--sn-primary)]" /> Interview Schedule</h1>
      <p className="text-xs text-[var(--sn-muted)] mb-4">Manage scheduled interviews, confirmations, and status updates.</p>
      {interviews.length === 0 ? (
        <p className="text-sm text-[var(--sn-muted)]">No interviews scheduled yet.</p>
      ) : (
        <div className="space-y-3">
          {interviews.map((iv) => (
            <div key={iv.id} className="p-3.5 rounded-[12px] border border-[var(--sn-border)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{iv.jobTitle}</span>
                  <Badge tone={iv.status === 'Confirmed' ? 'primary' : iv.status === 'Cancelled' ? 'danger' : 'neutral'}>{iv.status}</Badge>
                </div>
                <div className="text-xs text-[var(--sn-muted)] mt-0.5">
                  {isBusiness ? `Candidate: ${iv.candidateName}` : `Company: ${iv.companyName || iv.recruiterName}`} · {iv.interview_date} at {iv.interview_time} ({iv.interview_type})
                </div>
                {iv.meeting_link_or_location && <div className="text-xs text-[var(--sn-primary)] mt-0.5">{iv.meeting_link_or_location}</div>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {!isBusiness && iv.status === 'Scheduled' && (
                  <Button size="sm" onClick={() => updateStatus(iv.id, 'Confirmed')}><CheckCircle2 size={13} /> Confirm</Button>
                )}
                {isBusiness && iv.status !== 'Completed' && (
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(iv.id, 'Completed')}>Mark Completed</Button>
                )}
                {iv.status !== 'Cancelled' && iv.status !== 'Completed' && (
                  <Button size="sm" variant="outline" onClick={() => updateStatus(iv.id, 'Cancelled')}>Cancel</Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function IndustryInsightsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiRequest('/api/business/insights').then(setData).catch(() => {});
  }, []);

  const internal = data?.internalPlatformData;
  const external = data?.externalReferenceBenchmarks;
  const maxDemand = Math.max(1, ...(internal?.topSkills || []).map((s) => s.demand));

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h1 className="text-xl font-bold m-0 flex items-center gap-2"><BarChart3 size={19} className="text-[var(--sn-primary)]" /> Industry Skill Insights</h1>
          <Badge tone="primary">{internal?.label || 'Live Skill Nest Data'}</Badge>
        </div>
        <p className="text-xs text-[var(--sn-muted)] mb-4">
          Live demand from {internal?.openJobsCount ?? 0} open Skill Nest job postings ({internal?.totalApplications ?? 0} total applications) vs candidate supply.
        </p>

        <div className="space-y-3">
          {(internal?.topSkills || []).map((s) => (
            <div key={s.skill} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium uppercase">{s.skill}</span>
                <span className="text-[var(--sn-muted)]">Demand: {s.demand} jobs · Supply: {s.supply} learners</span>
              </div>
              <ProgressBar value={Math.round((s.demand / maxDemand) * 100)} />
            </div>
          ))}
        </div>
      </Card>

      {external && (
        <Card>
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="text-base font-semibold m-0">{external.label}</h2>
            <Badge tone="sage">External Context</Badge>
          </div>
          <p className="text-xs text-[var(--sn-muted)] mb-3">{external.note}</p>
          <div className="flex flex-wrap gap-2">
            {external.themes.map((t) => <Badge key={t} tone="neutral">{t}</Badge>)}
          </div>
        </Card>
      )}
    </div>
  );
}
