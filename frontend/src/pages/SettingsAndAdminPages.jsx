import React, { useEffect, useState } from 'react';
import { CheckCircle2, Shield, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { Badge, Button, Card, ConfirmDialog, Field } from '../components/ui.jsx';

export function SettingsPage({ settings, onUpdateSettings, onLogout, onNotify }) {
  const [form, setForm] = useState({
    language: settings?.language || 'en',
    theme: settings?.theme || 'light',
    email_notifications: settings?.email_notifications ?? true,
    push_notifications: settings?.push_notifications ?? true,
    profile_visibility: settings?.profile_visibility || 'public',
    contact_visibility: settings?.contact_visibility || 'private',
    messaging_permission: settings?.messaging_permission || 'connections',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function saveSettings(e) {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/profiles/settings', { method: 'PUT', body: form });
      onUpdateSettings(res.settings);
      onNotify('Settings & privacy preferences saved.');
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/auth/change-password', { method: 'POST', body: pwForm });
      setPwForm({ currentPassword: '', newPassword: '' });
      onNotify('Password updated.');
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  async function deleteAccount() {
    await apiRequest('/api/auth/account', { method: 'DELETE' });
    setConfirmDelete(false);
    onLogout();
  }

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-3">Settings, Privacy & Accessibility</h1>
        <form onSubmit={saveSettings} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Language">
              <select className="sn-input" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </Field>
            <Field label="Theme">
              <select className="sn-input" value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}>
                <option value="light">Warm White (Light)</option>
                <option value="dark">Warm Espresso (Dark)</option>
              </select>
            </Field>
            <Field label="Profile Visibility">
              <select className="sn-input" value={form.profile_visibility} onChange={(e) => setForm({ ...form, profile_visibility: e.target.value })}>
                <option value="public">Public</option>
                <option value="connections">Connections Only</option>
                <option value="private">Private</option>
              </select>
            </Field>
            <Field label="Contact Information Visibility">
              <select className="sn-input" value={form.contact_visibility} onChange={(e) => setForm({ ...form, contact_visibility: e.target.value })}>
                <option value="private">Private (Recommended)</option>
                <option value="connections">Connections Only</option>
                <option value="public">Public</option>
              </select>
            </Field>
            <Field label="Who Can Message You">
              <select className="sn-input" value={form.messaging_permission} onChange={(e) => setForm({ ...form, messaging_permission: e.target.value })}>
                <option value="connections">Connections & Recruiters</option>
                <option value="everyone">Everyone</option>
              </select>
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.push_notifications} onChange={(e) => setForm({ ...form, push_notifications: e.target.checked })} />
            <span>Enable real-time in-app notifications</span>
          </label>
          <Button type="submit">Save Preferences</Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">Change Password</h2>
        <form onSubmit={changePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
          <Field label="Current Password" required>
            <input type="password" className="sn-input" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </Field>
          <Field label="New Password (8+ chars)" required>
            <input type="password" minLength={8} className="sn-input" required value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          </Field>
          <Button type="submit">Update Password</Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-2 text-red-600">Danger Zone</h2>
        <p className="text-xs text-[var(--sn-muted)] mb-3">Permanently delete your Skill Nest account and associated profile records.</p>
        <Button variant="danger" onClick={() => setConfirmDelete(true)}><Trash2 size={14} /> Delete Account</Button>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Account Permanently"
        message="This action cannot be undone. All your posts, profile data, and applications will be removed."
        confirmLabel="Delete My Account"
        onConfirm={deleteAccount}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}

export function AdminDashboardPage({ onNotify }) {
  const [data, setData] = useState(null);

  async function load() {
    try {
      const res = await apiRequest('/api/admin/overview');
      setData(res);
    } catch (err) {
      onNotify(err.message, 'error');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleSuspend(id, suspend) {
    await apiRequest(`/api/admin/users/${id}/suspend`, { method: 'PATCH', body: { suspend } });
    onNotify(suspend ? 'User suspended.' : 'User restored.');
    load();
  }

  async function verifyBusiness(userId, status) {
    await apiRequest(`/api/admin/businesses/${userId}/verify`, { method: 'PATCH', body: { status } });
    onNotify(`Business status set to ${status}.`);
    load();
  }

  async function moderateJob(id, status) {
    await apiRequest(`/api/admin/jobs/${id}/moderate`, { method: 'PATCH', body: { status } });
    onNotify(`Job moderated (${status}).`);
    load();
  }

  async function resolveReport(id, status) {
    await apiRequest(`/api/admin/reports/${id}`, { method: 'PATCH', body: { status } });
    onNotify(`Report marked ${status}.`);
    load();
  }

  if (!data) return <Card><p className="text-sm text-[var(--sn-muted)]">Loading admin overview...</p></Card>;

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold m-0 mb-3 flex items-center gap-2"><Shield size={19} className="text-[var(--sn-primary)]" /> Admin Moderation & Analytics</h1>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ['Total Users', data.analytics.totalUsers],
            ['Minor Safeguard Accts', data.analytics.minorAccounts],
            ['Open Jobs', data.analytics.openJobs],
            ['Open Reports', data.analytics.openReports],
          ].map(([k, v]) => (
            <div key={k} className="p-3 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
              <div className="text-xl font-bold text-[var(--sn-primary)]">{v}</div>
              <div className="text-xs text-[var(--sn-muted)]">{k}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">Users & Business Verification</h2>
        <div className="space-y-2">
          {data.users.map((u) => (
            <div key={u.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-semibold text-sm">{u.name} {u.is_demo && <Badge tone="sage">Demo</Badge>} {u.is_minor && <Badge tone="primary">Minor (&lt;18)</Badge>}</div>
                <div className="text-[var(--sn-muted)]">{u.email} · {u.role} ({u.hub}) {u.verification_status ? `· Biz: ${u.verification_status}` : ''}</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {u.hub === 'business' && u.role !== 'admin' && (
                  <>
                    <Button size="sm" onClick={() => verifyBusiness(u.id, 'verified')}><CheckCircle2 size={12} /> Verify Biz</Button>
                    <Button size="sm" variant="outline" onClick={() => verifyBusiness(u.id, 'rejected')}>Reject</Button>
                  </>
                )}
                {u.role !== 'admin' && (
                  <Button size="sm" variant={u.is_suspended ? 'secondary' : 'danger'} onClick={() => toggleSuspend(u.id, !u.is_suspended)}>
                    {u.is_suspended ? 'Restore' : 'Suspend'}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">Job Moderation</h2>
        <div className="space-y-2">
          {data.jobs.map((j) => (
            <div key={j.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-semibold text-sm">{j.title} ({j.status})</div>
                <div className="text-[var(--sn-muted)]">{j.company_name}</div>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => moderateJob(j.id, 'open')}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => moderateJob(j.id, 'flagged')}>Flag Scam/Spam</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-base font-semibold m-0 mb-3">Reports Queue</h2>
        {data.reports.length === 0 ? (
          <p className="text-xs text-[var(--sn-muted)] m-0">No pending reports.</p>
        ) : (
          <div className="space-y-2">
            {data.reports.map((r) => (
              <div key={r.id} className="p-3 rounded-[12px] border border-[var(--sn-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-semibold">{r.target_type.toUpperCase()} Report — {r.status}</div>
                  <div className="text-[var(--sn-muted)]">{r.reason}</div>
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" onClick={() => resolveReport(r.id, 'resolved')}>Resolve</Button>
                  <Button size="sm" variant="outline" onClick={() => resolveReport(r.id, 'dismissed')}>Dismiss</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
