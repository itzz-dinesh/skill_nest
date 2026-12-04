import React, { useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from './services/api.js';
import { useT } from './utils/i18n.js';
import { Layout } from './components/Layout.jsx';
import { SkeletonCard, ToastBanner } from './components/ui.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { EditProfilePage, ViewProfilePage } from './pages/ProfilePages.jsx';
import {
  AssessmentAndRecommendationsPage,
  CareerSimulatorPage,
  CoursesPage,
  MentorPage,
  MockInterviewPage,
  PortfolioPage,
  ResumeBuilderPage,
  RoadmapAndProgressPage,
  SkillGapPage,
} from './pages/SkillHubPages.jsx';
import {
  BusinessDashboardPage,
  CandidateSearchPage,
  IndustryInsightsPage,
  InterviewsPage,
  TalentMatchingPage,
} from './pages/BusinessHubPages.jsx';
import { ConnectionsPage, HomeFeedPage, JobsPage, MessagesPage, PostPage } from './pages/NetworkingPages.jsx';
import { AdminDashboardPage, SettingsPage } from './pages/SettingsAndAdminPages.jsx';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [capabilities, setCapabilities] = useState(null);
  const [sessionUser, setSessionUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [businessProfile, setBusinessProfile] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [settings, setSettings] = useState({ language: 'en', theme: 'light' });
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [rightRailData, setRightRailData] = useState({});
  const [activePage, setActivePage] = useState('home');
  const [pageContext, setPageContext] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  const language = settings?.language || 'en';
  const theme = settings?.theme || 'light';
  const t = useT(language);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  function notify(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => setToast((curr) => (curr?.message === message ? null : curr)), 4000);
  }

  async function loadAllSessionData() {
    const token = getToken();
    if (!token) {
      setSessionUser(null);
      setBooting(false);
      return;
    }
    try {
      const me = await apiRequest('/api/auth/me');
      setSessionUser(me.user);
      setProfile(me.profile);
      setStudentProfile(me.studentProfile);
      setBusinessProfile(me.businessProfile);
      if (me.settings) setSettings(me.settings);

      const [profFull, projRes, certRes, jobsRes, notifRes, convRes, suggRes, insightRes, ivRes] = await Promise.all([
        apiRequest('/api/profiles/me'),
        apiRequest('/api/skill-hub/projects'),
        apiRequest('/api/skill-hub/certifications'),
        apiRequest('/api/jobs'),
        apiRequest('/api/notifications'),
        apiRequest('/api/messages/conversations'),
        apiRequest('/api/connections/suggestions'),
        apiRequest('/api/business/insights'),
        apiRequest('/api/business/interviews'),
      ]);

      setCompletion(profFull.completion);
      setProjects(projRes.projects || []);
      setCertifications(certRes.certifications || []);
      setJobs(jobsRes.jobs || []);
      setNotifications(notifRes.notifications || []);
      setUnreadNotifications(notifRes.unreadCount || 0);
      setUnreadMessages((convRes.conversations || []).reduce((sum, c) => sum + (c.unreadCount || 0), 0));
      setRightRailData({
        suggestions: suggRes.suggestions || [],
        topSkills: insightRes.internalPlatformData?.topSkills || [],
        interviews: ivRes.interviews || [],
      });
    } catch {
      setToken('');
      setSessionUser(null);
    } finally {
      setBooting(false);
    }
  }

  useEffect(() => {
    apiRequest('/api/capabilities').then(setCapabilities).catch(() => {});
    loadAllSessionData();
  }, []);

  useEffect(() => {
    if (!sessionUser) return undefined;
    const poll = setInterval(() => {
      apiRequest('/api/notifications')
        .then((n) => {
          setNotifications(n.notifications || []);
          setUnreadNotifications(n.unreadCount || 0);
        })
        .catch(() => {});
    }, 10000);
    return () => clearInterval(poll);
  }, [sessionUser]);

  function navigate(page, ctx = {}) {
    setActivePage(page);
    setPageContext(ctx);
  }

  async function handleSwitchHub(targetHub) {
    try {
      await apiRequest('/api/profiles/switch-hub', { method: 'POST', body: { hub: targetHub } });
      await loadAllSessionData();
      setActivePage(targetHub === 'business' ? 'business-dashboard' : 'home');
      notify(`Switched to ${targetHub === 'business' ? 'Business Hub' : 'Skill Hub'}.`);
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  function handleLogout() {
    setToken('');
    setSessionUser(null);
    setProfile(null);
    setActivePage('home');
  }

  async function toggleLanguage() {
    const next = language === 'ta' ? 'en' : 'ta';
    const res = await apiRequest('/api/profiles/settings', { method: 'PUT', body: { language: next } });
    setSettings(res.settings);
  }

  async function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    const res = await apiRequest('/api/profiles/settings', { method: 'PUT', body: { theme: next } });
    setSettings(res.settings);
  }

  async function markAllNotificationsRead() {
    await apiRequest('/api/notifications/read-all', { method: 'POST' });
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadNotifications(0);
  }

  async function markNotificationRead(id) {
    await apiRequest(`/api/notifications/${id}/read`, { method: 'POST' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    setUnreadNotifications((c) => Math.max(0, c - 1));
  }

  if (booting) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!sessionUser) {
    return (
      <>
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
        <AuthPage
          capabilities={capabilities}
          onAuthSuccess={() => {
            setBooting(true);
            loadAllSessionData();
          }}
        />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomeFeedPage profile={profile} searchQuery={searchQuery} onNavigate={navigate} onNotify={notify} />;
      case 'message':
        return <MessagesPage profile={profile} initialPeerId={pageContext.peerId} onNotify={notify} />;
      case 'post':
        return <PostPage onPosted={() => navigate('home')} onNotify={notify} />;
      case 'job':
      case 'jobs':
        return <JobsPage profile={profile} searchQuery={searchQuery} onNavigate={navigate} onRefresh={loadAllSessionData} onNotify={notify} />;
      case 'connections':
        return <ConnectionsPage onMessageUser={(peerId) => navigate('message', { peerId })} onNotify={notify} />;
      case 'profile':
        return (
          <ViewProfilePage
            profile={profile}
            studentProfile={studentProfile}
            businessProfile={businessProfile}
            completion={completion}
            projects={projects}
            certifications={certifications}
            onEdit={() => navigate('edit-profile')}
          />
        );
      case 'edit-profile':
        return (
          <EditProfilePage
            profile={profile}
            studentProfile={studentProfile}
            businessProfile={businessProfile}
            onSaved={() => {
              loadAllSessionData();
              navigate('profile');
            }}
            onNotify={notify}
          />
        );
      case 'assessment':
      case 'recommendations':
        return <AssessmentAndRecommendationsPage profile={profile} onNavigate={navigate} onNotify={notify} />;
      case 'skill-gap':
        return <SkillGapPage jobs={jobs} initialRole={pageContext.role} onNavigate={navigate} onNotify={notify} />;
      case 'roadmap':
      case 'progress':
        return <RoadmapAndProgressPage initialRole={pageContext.role} onNotify={notify} />;
      case 'courses':
        return <CoursesPage onNotify={notify} />;
      case 'resume':
        return <ResumeBuilderPage profile={profile} studentProfile={studentProfile} projects={projects} certifications={certifications} onNotify={notify} />;
      case 'interview':
        return <MockInterviewPage onNotify={notify} />;
      case 'portfolio':
        return <PortfolioPage onRefresh={loadAllSessionData} onNotify={notify} />;
      case 'mentor':
        return <MentorPage language={language} onNotify={notify} />;
      case 'simulator':
        return <CareerSimulatorPage onNavigate={navigate} onNotify={notify} />;
      case 'business-dashboard':
        return <BusinessDashboardPage onNavigate={navigate} />;
      case 'talent-match':
        return <TalentMatchingPage jobs={jobs.filter((j) => j.owner === profile?.id)} onMessageUser={(peerId) => navigate('message', { peerId })} onNotify={notify} />;
      case 'candidate-search':
        return <CandidateSearchPage onMessageUser={(peerId) => navigate('message', { peerId })} onNotify={notify} />;
      case 'interviews':
        return <InterviewsPage profile={profile} onNotify={notify} />;
      case 'insights':
        return <IndustryInsightsPage />;
      case 'settings':
        return <SettingsPage settings={settings} onUpdateSettings={setSettings} onLogout={handleLogout} onNotify={notify} />;
      case 'admin':
        return <AdminDashboardPage onNotify={notify} />;
      default:
        return <HomeFeedPage profile={profile} searchQuery={searchQuery} onNavigate={navigate} onNotify={notify} />;
    }
  };

  return (
    <>
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      <Layout
        profile={profile}
        completion={completion}
        activePage={activePage}
        onNavigate={navigate}
        onSwitchHub={handleSwitchHub}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        unreadNotifications={unreadNotifications}
        unreadMessages={unreadMessages}
        onMarkAllRead={markAllNotificationsRead}
        onMarkNotificationRead={markNotificationRead}
        language={language}
        onToggleLanguage={toggleLanguage}
        theme={theme}
        onToggleTheme={toggleTheme}
        t={t}
        rightRailData={rightRailData}
      >
        {renderPage()}
      </Layout>
    </>
  );
}
