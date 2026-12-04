import React, { useState } from 'react';
import { Award, BriefcaseBusiness, CheckCircle2, ExternalLink, FolderGit2, MapPin, Shield, Upload } from 'lucide-react';
import { apiRequest, readFileAsDataUrl } from '../services/api.js';
import { Badge, Button, Card, Field, ProgressBar } from '../components/ui.jsx';

export function ViewProfilePage({ profile, studentProfile, businessProfile, completion, projects, certifications, onEdit }) {
  const isBusiness = profile?.hub === 'business';
  return (
    <div className="space-y-4">
      <Card>
        {profile?.cover_url && (
          <img src={profile.cover_url} alt="Profile cover" className="w-full h-36 object-cover rounded-[12px] mb-4 border border-[var(--sn-border)]" />
        )}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.name} className="w-16 h-16 rounded-[12px] object-cover border border-[var(--sn-border)]" />
            ) : (
              <div className="w-16 h-16 rounded-[12px] bg-[var(--sn-primary)] text-white flex items-center justify-center text-2xl font-bold">
                {(profile?.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold m-0">{profile?.name}</h1>
                <Badge tone="primary">{isBusiness ? 'Business Hub' : 'Skill Hub'}</Badge>
                {profile?.is_minor && <Badge tone="sage">Under-18 Privacy Safeguard</Badge>}
                {isBusiness && businessProfile?.verification_status === 'verified' && (
                  <Badge tone="primary"><CheckCircle2 size={12} /> Verified Business</Badge>
                )}
              </div>
              <p className="text-sm text-[var(--sn-muted)] m-0 mt-1">{profile?.headline || 'No headline added yet'}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--sn-muted)] mt-2">
                {(profile?.city || profile?.country) && (
                  <span className="inline-flex items-center gap-1"><MapPin size={13} /> {[profile.city, profile.state, profile.country].filter(Boolean).join(', ')}</span>
                )}
                <span className="inline-flex items-center gap-1"><Shield size={13} /> Profile: {profile?.profile_visibility} · Contact: {profile?.contact_visibility}</span>
              </div>
            </div>
          </div>
          <Button onClick={onEdit}>Edit Profile</Button>
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--sn-border)] space-y-2">
          <ProgressBar value={completion?.percentage ?? 0} label="Profile Completion" />
          {completion?.missing?.length > 0 && (
            <p className="text-xs text-[var(--sn-muted)] m-0">Recommended next: {completion.missing.join(', ')}</p>
          )}
        </div>
      </Card>

      {profile?.about && (
        <Card>
          <h2 className="text-base font-semibold m-0 mb-2">About</h2>
          <p className="text-sm text-[var(--sn-muted)] m-0 whitespace-pre-wrap">{profile.about}</p>
        </Card>
      )}

      {!isBusiness ? (
        <>
          <Card>
            <h2 className="text-base font-semibold m-0 mb-3">Academic & Career Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><span className="text-[var(--sn-muted)]">College / University:</span> {studentProfile?.college || profile?.education || '—'}</div>
              <div><span className="text-[var(--sn-muted)]">Department / Degree:</span> {[studentProfile?.degree, studentProfile?.department].filter(Boolean).join(' · ') || '—'}</div>
              <div><span className="text-[var(--sn-muted)]">Preferred Field:</span> {studentProfile?.preferred_field || '—'}</div>
              <div><span className="text-[var(--sn-muted)]">Languages:</span> {(studentProfile?.languages_known || []).join(', ') || 'English'}</div>
              {studentProfile?.github_url && (
                <div>
                  <a href={studentProfile.github_url} target="_blank" rel="noreferrer" className="text-[var(--sn-primary)] inline-flex items-center gap-1 hover:underline">
                    GitHub <ExternalLink size={12} />
                  </a>
                </div>
              )}
              {studentProfile?.portfolio_url && (
                <div>
                  <a href={studentProfile.portfolio_url} target="_blank" rel="noreferrer" className="text-[var(--sn-primary)] inline-flex items-center gap-1 hover:underline">
                    Portfolio <ExternalLink size={12} />
                  </a>
                </div>
              )}
            </div>
            <div className="mt-4">
              <div className="text-xs font-semibold uppercase text-[var(--sn-muted)] mb-2">Technical Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {(profile?.skills || []).map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
                {(!profile?.skills || profile.skills.length === 0) && <span className="text-xs text-[var(--sn-muted)]">No skills added yet.</span>}
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-3">
              <FolderGit2 size={17} className="text-[var(--sn-primary)]" />
              <h2 className="text-base font-semibold m-0">Projects ({projects.length})</h2>
            </div>
            {projects.length === 0 ? (
              <p className="text-sm text-[var(--sn-muted)]">No projects showcased yet.</p>
            ) : (
              <div className="space-y-3">
                {projects.map((p) => (
                  <div key={p.id} className="p-3 rounded-[12px] border border-[var(--sn-border)]">
                    <div className="font-semibold text-sm">{p.title}</div>
                    <p className="text-xs text-[var(--sn-muted)] my-1">{p.description}</p>
                    <div className="flex flex-wrap gap-1">{(p.technologies || []).map((t) => <Badge key={t}>{t}</Badge>)}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Award size={17} className="text-[var(--sn-primary)]" />
              <h2 className="text-base font-semibold m-0">Certifications ({certifications.length})</h2>
            </div>
            {certifications.length === 0 ? (
              <p className="text-sm text-[var(--sn-muted)]">No certifications logged yet.</p>
            ) : (
              <div className="space-y-2">
                {certifications.map((c) => (
                  <div key={c.id} className="text-sm flex items-center justify-between border-b border-[var(--sn-border)] pb-2 last:border-none">
                    <div>
                      <div className="font-medium">{c.title}</div>
                      <div className="text-xs text-[var(--sn-muted)]">{c.issuer} {c.issue_date ? `· ${c.issue_date}` : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <BriefcaseBusiness size={17} className="text-[var(--sn-primary)]" />
            <h2 className="text-base font-semibold m-0">Business & Hiring Profile</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-[var(--sn-muted)]">Company:</span> {businessProfile?.company_name || profile?.company || '—'}</div>
            <div><span className="text-[var(--sn-muted)]">Designation:</span> {businessProfile?.designation || '—'}</div>
            <div><span className="text-[var(--sn-muted)]">Industry:</span> {businessProfile?.industry_category || '—'}</div>
            <div><span className="text-[var(--sn-muted)]">Company Size:</span> {businessProfile?.company_size || '—'}</div>
            <div><span className="text-[var(--sn-muted)]">Verification:</span> {businessProfile?.verification_status || 'unverified'}</div>
            <div><span className="text-[var(--sn-muted)]">Location:</span> {businessProfile?.company_location || profile?.city || '—'}</div>
          </div>
          {businessProfile?.company_description && (
            <p className="text-sm text-[var(--sn-muted)] mt-3 mb-0">{businessProfile.company_description}</p>
          )}
        </Card>
      )}
    </div>
  );
}

export function EditProfilePage({ profile, studentProfile, businessProfile, onSaved, onNotify }) {
  const [form, setForm] = useState({
    first_name: profile?.first_name || '',
    last_name: profile?.last_name || '',
    name: profile?.name || '',
    headline: profile?.headline || '',
    about: profile?.about || '',
    city: profile?.city || '',
    state: profile?.state || '',
    country: profile?.country || '',
    education: profile?.education || '',
    company: profile?.company || '',
    skills: (profile?.skills || []).join(', '),
    soft_skills: (profile?.soft_skills || []).join(', '),
    avatar_url: profile?.avatar_url || '',
    cover_url: profile?.cover_url || '',
    hub: profile?.hub || 'skill',
    profile_visibility: profile?.profile_visibility || 'public',
    contact_visibility: profile?.contact_visibility || 'private',
    // Student fields
    college: studentProfile?.college || '',
    department: studentProfile?.department || '',
    degree: studentProfile?.degree || '',
    year_of_study: studentProfile?.year_of_study || '',
    graduation_year: studentProfile?.graduation_year || '',
    preferred_field: studentProfile?.preferred_field || '',
    github_url: studentProfile?.github_url || '',
    portfolio_url: studentProfile?.portfolio_url || '',
    languages_known: (studentProfile?.languages_known || ['English']).join(', '),
    contact_phone: studentProfile?.contact_phone || businessProfile?.contact_phone || '',
    // Business fields
    designation: businessProfile?.designation || '',
    working_field: businessProfile?.working_field || '',
    company_name: businessProfile?.company_name || profile?.company || '',
    industry_category: businessProfile?.industry_category || '',
    company_description: businessProfile?.company_description || '',
    company_size: businessProfile?.company_size || '',
    company_website: businessProfile?.company_website || '',
    business_email: businessProfile?.business_email || profile?.email || '',
    hiring_requirements: businessProfile?.hiring_requirements || '',
    required_skills: (businessProfile?.required_skills || []).join(', '),
    company_location: businessProfile?.company_location || '',
    request_verification: false,
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function handleFileUpload(e, targetField) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file, 150);
      set(targetField, dataUrl);
      onNotify('Image attached — click Save Profile to store.');
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.headline.trim()) nextErrors.headline = 'Professional headline is required.';
    if (!form.city.trim()) nextErrors.city = 'City is required.';
    if (form.hub === 'business' && !form.company_name.trim()) nextErrors.company_name = 'Company name is required for Business Hub.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const payload = {
        first_name: form.first_name,
        last_name: form.last_name,
        name: form.name,
        headline: form.headline,
        about: form.about,
        city: form.city,
        state: form.state,
        country: form.country,
        education: form.education,
        company: form.company_name || form.company,
        skills: form.skills,
        soft_skills: form.soft_skills,
        avatar_url: form.avatar_url,
        cover_url: form.cover_url,
        hub: form.hub,
        profile_visibility: form.profile_visibility,
        contact_visibility: form.contact_visibility,
        studentProfile: {
          college: form.college,
          department: form.department,
          degree: form.degree,
          year_of_study: form.year_of_study,
          graduation_year: form.graduation_year,
          preferred_field: form.preferred_field,
          github_url: form.github_url,
          portfolio_url: form.portfolio_url,
          languages_known: form.languages_known,
          contact_phone: form.contact_phone,
        },
        businessProfile: {
          designation: form.designation,
          working_field: form.working_field,
          company_name: form.company_name,
          industry_category: form.industry_category,
          company_description: form.company_description,
          company_size: form.company_size,
          company_website: form.company_website,
          business_email: form.business_email,
          contact_phone: form.contact_phone,
          hiring_requirements: form.hiring_requirements,
          required_skills: form.required_skills,
          company_location: form.company_location,
          request_verification: form.request_verification,
        },
      };
      await apiRequest('/api/profiles/me', { method: 'PUT', body: payload });
      onNotify('Profile saved successfully.');
      onSaved();
    } catch (err) {
      onNotify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h1 className="text-xl font-bold m-0 mb-1">Edit Professional Profile</h1>
      <p className="text-xs text-[var(--sn-muted)] mb-4">Fields marked with <span className="text-red-600">*</span> are compulsory. Contact details remain private unless you opt in.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Full Name" required error={errors.name}>
            <input className="sn-input" value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Active Hub" required>
            <select className="sn-input" value={form.hub} onChange={(e) => set('hub', e.target.value)} disabled={profile?.is_minor}>
              <option value="skill">Skill Hub (Learner / Job Seeker)</option>
              <option value="business">Business Hub (Employer / Recruiter)</option>
            </select>
          </Field>
          <Field label="First Name"><input className="sn-input" value={form.first_name} onChange={(e) => set('first_name', e.target.value)} /></Field>
          <Field label="Last Name"><input className="sn-input" value={form.last_name} onChange={(e) => set('last_name', e.target.value)} /></Field>
        </div>

        <Field label="Professional Headline" required error={errors.headline}>
          <input className="sn-input" value={form.headline} onChange={(e) => set('headline', e.target.value)} placeholder="e.g., CS Undergraduate | React & Python Developer" />
        </Field>

        <Field label="About">
          <textarea className="sn-input min-h-[90px]" value={form.about} onChange={(e) => set('about', e.target.value)} placeholder="Summarize your strengths, learning goals, or hiring mission..." />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Field label="City" required error={errors.city}><input className="sn-input" value={form.city} onChange={(e) => set('city', e.target.value)} /></Field>
          <Field label="State"><input className="sn-input" value={form.state} onChange={(e) => set('state', e.target.value)} /></Field>
          <Field label="Country"><input className="sn-input" value={form.country} onChange={(e) => set('country', e.target.value)} /></Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Technical Skills (comma separated)">
            <input className="sn-input" value={form.skills} onChange={(e) => set('skills', e.target.value)} placeholder="javascript, react, python, sql" />
          </Field>
          <Field label="Soft Skills (comma separated)">
            <input className="sn-input" value={form.soft_skills} onChange={(e) => set('soft_skills', e.target.value)} placeholder="communication, leadership" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Profile Photo Upload (optional, max 150KB)">
            <label className="sn-input flex items-center gap-2 cursor-pointer text-xs text-[var(--sn-muted)]">
              <Upload size={14} /> <span>Upload Avatar Image</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'avatar_url')} />
            </label>
          </Field>
          <Field label="Cover Image Upload (optional, max 150KB)">
            <label className="sn-input flex items-center gap-2 cursor-pointer text-xs text-[var(--sn-muted)]">
              <Upload size={14} /> <span>Upload Cover Banner</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'cover_url')} />
            </label>
          </Field>
        </div>

        {form.hub === 'skill' ? (
          <div className="p-4 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)] space-y-3">
            <h3 className="text-sm font-semibold m-0">Student & Professional Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="College / University"><input className="sn-input" value={form.college} onChange={(e) => set('college', e.target.value)} /></Field>
              <Field label="Department"><input className="sn-input" value={form.department} onChange={(e) => set('department', e.target.value)} /></Field>
              <Field label="Degree"><input className="sn-input" value={form.degree} onChange={(e) => set('degree', e.target.value)} /></Field>
              <Field label="Preferred Career Field"><input className="sn-input" value={form.preferred_field} onChange={(e) => set('preferred_field', e.target.value)} /></Field>
              <Field label="Year of Study"><input className="sn-input" value={form.year_of_study} onChange={(e) => set('year_of_study', e.target.value)} /></Field>
              <Field label="Graduation Year"><input className="sn-input" value={form.graduation_year} onChange={(e) => set('graduation_year', e.target.value)} /></Field>
              <Field label="GitHub Profile URL"><input className="sn-input" value={form.github_url} onChange={(e) => set('github_url', e.target.value)} /></Field>
              <Field label="Portfolio Website URL"><input className="sn-input" value={form.portfolio_url} onChange={(e) => set('portfolio_url', e.target.value)} /></Field>
              <Field label="Languages Known"><input className="sn-input" value={form.languages_known} onChange={(e) => set('languages_known', e.target.value)} /></Field>
              <Field label="Education Summary"><input className="sn-input" value={form.education} onChange={(e) => set('education', e.target.value)} /></Field>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold m-0">Business & Recruiter Details</h3>
              <Badge tone={businessProfile?.verification_status === 'verified' ? 'primary' : 'neutral'}>
                Status: {businessProfile?.verification_status || 'unverified'}
              </Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Company / Industry Name" required error={errors.company_name}>
                <input className="sn-input" value={form.company_name} onChange={(e) => set('company_name', e.target.value)} />
              </Field>
              <Field label="Designation"><input className="sn-input" value={form.designation} onChange={(e) => set('designation', e.target.value)} /></Field>
              <Field label="Industry Category"><input className="sn-input" value={form.industry_category} onChange={(e) => set('industry_category', e.target.value)} /></Field>
              <Field label="Company Size"><input className="sn-input" value={form.company_size} onChange={(e) => set('company_size', e.target.value)} placeholder="e.g., 11-50 employees" /></Field>
              <Field label="Company Website"><input className="sn-input" value={form.company_website} onChange={(e) => set('company_website', e.target.value)} /></Field>
              <Field label="Business Email"><input className="sn-input" value={form.business_email} onChange={(e) => set('business_email', e.target.value)} /></Field>
              <Field label="Company Location"><input className="sn-input" value={form.company_location} onChange={(e) => set('company_location', e.target.value)} /></Field>
              <Field label="Required Hiring Skills"><input className="sn-input" value={form.required_skills} onChange={(e) => set('required_skills', e.target.value)} /></Field>
            </div>
            <Field label="Company Description">
              <textarea className="sn-input min-h-[80px]" value={form.company_description} onChange={(e) => set('company_description', e.target.value)} />
            </Field>
            {businessProfile?.verification_status !== 'verified' && (
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input type="checkbox" checked={form.request_verification} onChange={(e) => set('request_verification', e.target.checked)} />
                <span>Request Business Verification review from Skill Nest Admin</span>
              </label>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Profile Visibility">
            <select className="sn-input" value={form.profile_visibility} onChange={(e) => set('profile_visibility', e.target.value)}>
              <option value="public">Public</option>
              <option value="connections">Connections Only</option>
              <option value="private">Private</option>
            </select>
          </Field>
          <Field label="Contact Visibility (Private by default)">
            <select className="sn-input" value={form.contact_visibility} onChange={(e) => set('contact_visibility', e.target.value)}>
              <option value="private">Private</option>
              <option value="connections">Connections Only</option>
              <option value="public">Public</option>
            </select>
          </Field>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save Profile'}</Button>
        </div>
      </form>
    </Card>
  );
}
