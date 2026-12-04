import React, { useState } from 'react';
import { BriefcaseBusiness, CheckCircle2, KeyRound, Leaf, Sparkles, UserCheck } from 'lucide-react';
import { apiRequest, setToken } from '../services/api.js';
import { Badge, Button, Card, Field } from '../components/ui.jsx';

export function AuthPage({ onAuthSuccess, capabilities }) {
  const [mode, setMode] = useState('login'); // login | register | forgot | reset
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
        setToken(res.token);
        onAuthSuccess();
      } else if (mode === 'register') {
        const res = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: { name, email, password, role, birthYear: birthYear ? Number(birthYear) : undefined },
        });
        if (res.token) {
          setToken(res.token);
          onAuthSuccess();
        } else {
          setStatusMsg(res.message || 'Check your email to confirm registration.');
        }
      } else if (mode === 'forgot') {
        const res = await apiRequest('/api/auth/forgot-password', { method: 'POST', body: { email } });
        setStatusMsg(res.message + (res.demoResetCode ? ` Demo reset code: ${res.demoResetCode}` : ''));
        if (res.demoResetCode) {
          setResetCode(res.demoResetCode);
          setMode('reset');
        }
      } else if (mode === 'reset') {
        const res = await apiRequest('/api/auth/reset-password', {
          method: 'POST',
          body: { email, code: resetCode, newPassword },
        });
        setStatusMsg(res.message);
        setMode('login');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setBusy(true);
    try {
      const res = await apiRequest('/api/auth/google', { method: 'POST', body: { role } });
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      if (res.token) {
        setToken(res.token);
        onAuthSuccess();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function loginDemo(demoEmail, demoPassword) {
    setError('');
    setBusy(true);
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: demoEmail, password: demoPassword },
      });
      setToken(res.token);
      onAuthSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        {/* Landing Hero */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[12px] bg-[var(--sn-accent)] text-[var(--sn-primary)] text-xs font-semibold">
            <Leaf size={15} />
            <span>Skill Nest 2.0 · AI Career & Talent Platform</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight m-0 text-[var(--sn-text)]">
            Learn Skills. Build Careers. Connect with Opportunities.
          </h1>
          <p className="text-sm sm:text-base text-[var(--sn-muted)] leading-relaxed">
            Skill Nest bridges learners, professionals, startups, and recruiters through two integrated hubs powered by transparent skill matching and Gemini AI guidance.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Card>
              <div className="flex items-center gap-2 text-[var(--sn-primary)] font-semibold text-sm mb-1.5">
                <Sparkles size={16} />
                <span>Phase 1: Skill Hub</span>
              </div>
              <ul className="text-xs text-[var(--sn-muted)] space-y-1 list-disc pl-4 m-0">
                <li>AI Career Assessment & Career Simulator</li>
                <li>Skill Gap Analysis & Dynamic Roadmaps</li>
                <li>Verified Free Courses & ATS Resume PDF</li>
                <li>Mock Interviews & Bilingual AI Mentor</li>
              </ul>
            </Card>
            <Card>
              <div className="flex items-center gap-2 text-[var(--sn-primary)] font-semibold text-sm mb-1.5">
                <BriefcaseBusiness size={16} />
                <span>Phase 2: Business Hub</span>
              </div>
              <ul className="text-xs text-[var(--sn-muted)] space-y-1 list-disc pl-4 m-0">
                <li>Business Profile & Verification Status</li>
                <li>Job Postings & AI Talent Matching</li>
                <li>Interview Scheduling & Pipeline Stages</li>
                <li>Industry Skill Demand Insights</li>
              </ul>
            </Card>
          </div>

          {capabilities?.demoAccountsAvailable && (
            <Card>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--sn-muted)]">
                  Optional Demo Accounts (Clearly Separated From Real Users)
                </span>
                <Badge tone="sage">Local Mode</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => loginDemo('arjun@demo.skillnest.local', 'DemoPass123!')}>
                  <UserCheck size={14} /> Student Demo
                </Button>
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => loginDemo('priya@demo.skillnest.local', 'DemoPass123!')}>
                  <BriefcaseBusiness size={14} /> Recruiter Demo
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => loginDemo('admin@demo.skillnest.local', 'AdminPass123!')}>
                  <CheckCircle2 size={14} /> Admin Demo
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Auth Card */}
        <Card>
          <div className="flex gap-1.5 p-1 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)] mb-4">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 rounded-[12px] text-sm font-medium cursor-pointer ${mode === 'login' ? 'bg-[var(--sn-primary)] text-white' : 'text-[var(--sn-muted)]'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 rounded-[12px] text-sm font-medium cursor-pointer ${mode === 'register' ? 'bg-[var(--sn-primary)] text-white' : 'text-[var(--sn-muted)]'}`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <>
                <Field label="Full Name" required>
                  <input className="sn-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g., Kavya Natarajan" />
                </Field>
                <Field label="Account Role" required>
                  <select className="sn-input" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="student">Student (Skill Hub)</option>
                    <option value="job_seeker">Job Seeker (Skill Hub)</option>
                    <option value="professional">Skilled Professional (Skill Hub)</option>
                    <option value="business_owner">Business Owner (Business Hub)</option>
                    <option value="recruiter">Recruiter (Business Hub)</option>
                  </select>
                </Field>
                <Field label="Birth Year (optional — enables under-18 privacy safeguards)">
                  <input className="sn-input" type="number" min="1940" max="2020" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} placeholder="e.g., 2005" />
                </Field>
              </>
            )}

            <Field label="Email Address" required>
              <input className="sn-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
            </Field>

            {(mode === 'login' || mode === 'register') && (
              <Field label="Password (min 8 characters)" required>
                <input className="sn-input" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
              </Field>
            )}

            {mode === 'reset' && (
              <>
                <Field label="Reset Code" required>
                  <input className="sn-input" value={resetCode} onChange={(e) => setResetCode(e.target.value)} required />
                </Field>
                <Field label="New Password (min 8 chars)" required>
                  <input className="sn-input" type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                </Field>
              </>
            )}

            {error && <p role="alert" className="text-xs text-red-600 m-0">{error}</p>}
            {statusMsg && <p role="status" className="text-xs text-[var(--sn-primary)] m-0">{statusMsg}</p>}

            <Button type="submit" className="w-full" disabled={busy}>
              {busy
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : mode === 'forgot'
                      ? 'Send Reset Link / Code'
                      : 'Reset Password'}
            </Button>
          </form>

          {(mode === 'login' || mode === 'register') && (
            <div className="mt-3 space-y-2">
              <Button type="button" variant="outline" className="w-full" disabled={busy} onClick={handleGoogleLogin}>
                <KeyRound size={15} /> Continue with Google
              </Button>
              <div className="flex justify-between text-xs text-[var(--sn-muted)] pt-1">
                <button type="button" onClick={() => setMode('forgot')} className="hover:underline cursor-pointer">
                  Forgot password?
                </button>
                <span>{capabilities?.geminiEnabled ? 'Gemini AI Active' : 'Rule-Based Fallback Ready'}</span>
              </div>
            </div>
          )}

          {(mode === 'forgot' || mode === 'reset') && (
            <button type="button" onClick={() => setMode('login')} className="mt-3 text-xs text-[var(--sn-primary)] hover:underline cursor-pointer">
              Back to Login
            </button>
          )}
        </Card>
      </div>
    </div>
  );
}
