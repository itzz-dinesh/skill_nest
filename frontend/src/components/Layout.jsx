import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  Compass,
  FileText,
  FolderGit2,
  Home,
  Languages,
  Leaf,
  LogOut,
  Map,
  MessageCircle,
  Mic,
  Moon,
  Search,
  Settings,
  Shield,
  Sparkles,
  SquarePlus,
  Sun,
  Target,
  UserCheck,
  UserCircle,
  Users,
  CalendarClock,
} from 'lucide-react';
import { Badge, Button, Card, ProgressBar } from './ui.jsx';

export function Layout({
  profile,
  completion,
  activePage,
  onNavigate,
  onSwitchHub,
  onLogout,
  searchQuery,
  onSearchChange,
  notifications,
  unreadNotifications,
  unreadMessages,
  onMarkAllRead,
  onMarkNotificationRead,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
  t,
  rightRailData,
  children,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const isBusiness = profile?.hub === 'business';
  const isAdmin = profile?.role === 'admin';

  const skillMenu = [
    { id: 'home', label: t('navHome'), icon: Home },
    { id: 'assessment', label: t('assessment'), icon: Target },
    { id: 'recommendations', label: t('recommendations'), icon: Compass },
    { id: 'skill-gap', label: t('skillGap'), icon: BarChart3 },
    { id: 'roadmap', label: t('roadmap'), icon: Map },
    { id: 'courses', label: t('courses'), icon: BookOpen },
    { id: 'resume', label: t('resume'), icon: FileText },
    { id: 'interview', label: t('interview'), icon: Mic },
    { id: 'portfolio', label: t('portfolio'), icon: FolderGit2 },
    { id: 'progress', label: t('progress'), icon: Award },
    { id: 'mentor', label: t('aiMentor'), icon: Sparkles },
    { id: 'simulator', label: t('simulator'), icon: Compass },
  ];

  const businessMenu = [
    { id: 'business-dashboard', label: t('businessDashboard'), icon: BarChart3 },
    { id: 'job', label: 'Manage Jobs & Pipeline', icon: BriefcaseBusiness },
    { id: 'talent-match', label: t('talentMatch'), icon: Sparkles },
    { id: 'candidate-search', label: t('candidateSearch'), icon: UserCheck },
    { id: 'interviews', label: t('interviews'), icon: CalendarClock },
    { id: 'insights', label: t('insights'), icon: Target },
  ];

  const bottomNav = [
    { id: 'home', label: t('navHome'), icon: Home, badge: 0 },
    { id: 'message', label: t('navMessage'), icon: MessageCircle, badge: unreadMessages },
    { id: 'post', label: t('navPost'), icon: SquarePlus, badge: 0 },
    { id: 'job', label: t('navJob'), icon: BriefcaseBusiness, badge: 0 },
    { id: 'connections', label: t('navConnections'), icon: Users, badge: 0 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Sticky Navigation */}
      <header className="sticky top-0 z-30 bg-[var(--sn-card)] border-b border-[var(--sn-border)] px-3 sm:px-6 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center gap-3">
          {/* Top-Left User Profile + Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((o) => !o);
                setNotifOpen(false);
              }}
              aria-label="User profile menu"
              className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-[12px] hover:bg-black/5 cursor-pointer text-left"
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.name} className="w-9 h-9 rounded-[12px] object-cover border border-[var(--sn-border)]" />
              ) : (
                <div className="w-9 h-9 rounded-[12px] bg-[var(--sn-primary)] text-white flex items-center justify-center font-semibold text-sm">
                  {(profile?.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden sm:block max-w-[170px]">
                <div className="text-sm font-semibold truncate">{profile?.name || 'Complete Profile'}</div>
                <div className="text-[11px] text-[var(--sn-muted)] truncate">{profile?.headline || (isBusiness ? t('businessHub') : t('skillHub'))}</div>
              </div>
              <ChevronDown size={15} className="text-[var(--sn-muted)]" />
            </button>

            {menuOpen && (
              <div className="absolute left-0 mt-2 w-60 sn-card p-2 z-40 shadow-lg">
                <div className="px-3 py-2 border-b border-[var(--sn-border)] mb-1">
                  <div className="text-sm font-semibold">{profile?.name}</div>
                  <div className="text-xs text-[var(--sn-muted)]">{profile?.email}</div>
                </div>
                {[
                  { label: t('viewProfile'), icon: UserCircle, action: () => onNavigate('profile') },
                  { label: t('editProfile'), icon: UserCircle, action: () => onNavigate('edit-profile') },
                  { label: t('accountSettings'), icon: Settings, action: () => onNavigate('settings') },
                  { label: t('privacySettings'), icon: Shield, action: () => onNavigate('settings') },
                  {
                    label: `${t('switchHub')} → ${isBusiness ? t('skillHub') : t('businessHub')}`,
                    icon: Building2,
                    action: () => onSwitchHub(isBusiness ? 'skill' : 'business'),
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      item.action();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-[12px] hover:bg-black/5 cursor-pointer text-left"
                  >
                    <item.icon size={15} className="text-[var(--sn-primary)]" />
                    <span>{item.label}</span>
                  </button>
                ))}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('admin');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-[12px] hover:bg-black/5 cursor-pointer text-left text-[var(--sn-primary)] font-medium"
                  >
                    <Shield size={15} />
                    <span>{t('adminPanel')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-[12px] hover:bg-red-500/10 text-red-600 cursor-pointer text-left mt-1 border-t border-[var(--sn-border)] pt-2"
                >
                  <LogOut size={15} />
                  <span>{t('logout')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-1.5 text-[var(--sn-primary)] font-bold text-lg cursor-pointer shrink-0"
          >
            <Leaf size={21} />
            <span>{t('brand')}</span>
          </button>

          {/* Global Search */}
          <div className="relative flex-1 min-w-[180px] max-w-md order-4 sm:order-none w-full sm:w-auto">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--sn-muted)]" />
            <input
              type="search"
              aria-label="Global search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="sn-input pl-9 py-1.5 text-sm"
            />
          </div>

          {/* Phase Switcher */}
          <div className="hidden md:flex items-center bg-[var(--sn-bg)] p-1 rounded-[12px] border border-[var(--sn-border)]">
            <button
              type="button"
              onClick={() => onSwitchHub('skill')}
              className={`px-3 py-1 rounded-[12px] text-xs font-medium cursor-pointer transition-colors ${
                !isBusiness ? 'bg-[var(--sn-primary)] text-white' : 'text-[var(--sn-muted)] hover:text-[var(--sn-text)]'
              }`}
            >
              {t('skillHub')}
            </button>
            <button
              type="button"
              onClick={() => onSwitchHub('business')}
              className={`px-3 py-1 rounded-[12px] text-xs font-medium cursor-pointer transition-colors ${
                isBusiness ? 'bg-[var(--sn-primary)] text-white' : 'text-[var(--sn-muted)] hover:text-[var(--sn-text)]'
              }`}
            >
              {t('businessHub')}
            </button>
          </div>

          {/* Right Quick Actions: Language, Theme, Notifications, Settings */}
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={onToggleLanguage}
              title="Switch English / Tamil"
              aria-label="Toggle language"
              className="px-2.5 py-1.5 rounded-[12px] border border-[var(--sn-border)] text-xs font-medium flex items-center gap-1 hover:bg-black/5 cursor-pointer"
            >
              <Languages size={14} />
              <span>{language === 'ta' ? 'தமிழ்' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle light/dark mode"
              aria-label="Toggle theme"
              className="p-2 rounded-[12px] border border-[var(--sn-border)] hover:bg-black/5 cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setMenuOpen(false);
                }}
                aria-label="Notifications"
                className="p-2 rounded-[12px] border border-[var(--sn-border)] hover:bg-black/5 cursor-pointer relative"
              >
                <Bell size={15} />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--sn-primary)] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sn-card p-3 z-40 shadow-lg">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--sn-border)]">
                    <span className="text-sm font-semibold">{t('notifications')}</span>
                    <button type="button" onClick={onMarkAllRead} className="text-xs text-[var(--sn-primary)] hover:underline cursor-pointer">
                      {t('markAllRead')}
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-[var(--sn-muted)] py-4 text-center">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onMarkNotificationRead(n.id);
                            if (n.link) onNavigate(n.link);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-[12px] border text-xs cursor-pointer transition-colors ${
                            n.is_read
                              ? 'border-[var(--sn-border)] opacity-75'
                              : 'border-[var(--sn-primary)]/40 bg-[var(--sn-primary)]/5'
                          }`}
                        >
                          <div className="font-semibold text-[var(--sn-text)]">{n.title}</div>
                          {n.body && <div className="text-[var(--sn-muted)] mt-0.5">{n.body}</div>}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Settings"
              className="p-2 rounded-[12px] border border-[var(--sn-border)] hover:bg-black/5 cursor-pointer"
            >
              <Settings size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column LinkedIn-Inspired Grid */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-5 pb-24 grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_285px] gap-5 items-start">
        {/* Left Sidebar */}
        <aside className="hidden lg:block space-y-4 sticky top-20">
          <Card>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-[12px] bg-[var(--sn-primary)] text-white flex items-center justify-center font-bold text-lg shrink-0">
                {(profile?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold m-0 truncate">{profile?.name}</h2>
                <p className="text-xs text-[var(--sn-muted)] m-0 truncate">{profile?.headline || 'Add your headline'}</p>
              </div>
            </div>
            <div className="mb-3">
              <ProgressBar value={completion?.percentage ?? 0} label={t('profileCompletion')} />
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" className="flex-1" onClick={() => onNavigate('edit-profile')}>
                {t('editProfile')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onSwitchHub(isBusiness ? 'skill' : 'business')}
                title="Switch Hub"
              >
                {isBusiness ? 'Skill' : 'Biz'}
              </Button>
            </div>
          </Card>

          <Card>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--sn-muted)] mb-2.5">
              {isBusiness ? t('businessHub') : t('workspace')}
            </h3>
            <div className="space-y-1">
              {(isBusiness ? businessMenu : skillMenu).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-medium cursor-pointer transition-colors ${
                    activePage === item.id
                      ? 'bg-[var(--sn-primary)] text-white'
                      : 'text-[var(--sn-text)] hover:bg-black/5'
                  }`}
                >
                  <item.icon size={15} />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[12px] text-xs font-medium cursor-pointer transition-colors ${
                    activePage === 'admin'
                      ? 'bg-[var(--sn-primary)] text-white'
                      : 'text-[var(--sn-primary)] hover:bg-black/5'
                  }`}
                >
                  <Shield size={15} />
                  <span>{t('adminPanel')}</span>
                </button>
              )}
            </div>
          </Card>
        </aside>

        {/* Mobile Quick Tool Strip */}
        <div className="lg:hidden flex gap-2 overflow-x-auto pb-1">
          {(isBusiness ? businessMenu : skillMenu).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`shrink-0 px-3 py-1.5 rounded-[12px] text-xs font-medium border cursor-pointer flex items-center gap-1.5 ${
                activePage === item.id
                  ? 'bg-[var(--sn-primary)] text-white border-[var(--sn-primary)]'
                  : 'bg-[var(--sn-card)] border-[var(--sn-border)]'
              }`}
            >
              <item.icon size={14} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Center Content */}
        <section className="min-w-0 space-y-4">{children}</section>

        {/* Right Sidebar */}
        <aside className="hidden lg:block space-y-4 sticky top-20">
          <Card>
            <div className="flex items-center gap-2 text-[var(--sn-primary)] font-semibold text-sm mb-2">
              <Sparkles size={16} />
              <span>{isBusiness ? 'Hiring Radar' : t('aiMentor')}</span>
            </div>
            <p className="text-xs text-[var(--sn-muted)] mb-3">
              {isBusiness
                ? 'Review AI-matched candidates and manage scheduled interviews.'
                : 'Get bilingual English & Tamil career coaching, roadmap updates, and mock interview practice.'}
            </p>
            <Button size="sm" className="w-full" onClick={() => onNavigate(isBusiness ? 'talent-match' : 'mentor')}>
              {isBusiness ? t('talentMatch') : 'Open AI Mentor'}
            </Button>
          </Card>

          <Card>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--sn-muted)] mb-2.5">
              {t('trendingSkills')} (Platform)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(rightRailData?.topSkills || []).slice(0, 8).map((s) => (
                <Badge key={s.skill} tone="neutral">
                  {s.skill} ({s.demand})
                </Badge>
              ))}
              {(!rightRailData?.topSkills || rightRailData.topSkills.length === 0) && (
                <span className="text-xs text-[var(--sn-muted)]">Post jobs to see live demand.</span>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--sn-muted)] mb-2.5">
              {t('suggestedConnections')}
            </h3>
            <div className="space-y-2.5">
              {(rightRailData?.suggestions || []).slice(0, 3).map((person) => (
                <div key={person.id} className="flex items-start justify-between gap-2 pb-2 border-b border-[var(--sn-border)] last:border-none last:pb-0">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{person.name}</div>
                    <div className="text-[11px] text-[var(--sn-muted)] truncate">{person.reason}</div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => onNavigate('connections')}>
                    Connect
                  </Button>
                </div>
              ))}
              {(!rightRailData?.suggestions || rightRailData.suggestions.length === 0) && (
                <p className="text-xs text-[var(--sn-muted)]">You are connected with available peers.</p>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--sn-muted)] mb-2">
              Upcoming Interviews
            </h3>
            {(rightRailData?.interviews || []).filter((i) => i.status !== 'Cancelled').length === 0 ? (
              <p className="text-xs text-[var(--sn-muted)]">No interviews scheduled yet.</p>
            ) : (
              <div className="space-y-2">
                {rightRailData.interviews.slice(0, 2).map((iv) => (
                  <div key={iv.id} className="text-xs p-2 rounded-[12px] bg-[var(--sn-bg)] border border-[var(--sn-border)]">
                    <div className="font-semibold">{iv.jobTitle}</div>
                    <div className="text-[var(--sn-muted)]">{iv.interview_date} · {iv.interview_time} ({iv.interview_type})</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </aside>
      </main>

      {/* Fixed Bottom Navigation — Exact 5 Required Tabs */}
      <nav
        aria-label="Primary bottom navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-[var(--sn-card)] border-t border-[var(--sn-border)] px-2 py-1.5 no-print"
      >
        <div className="max-w-2xl mx-auto grid grid-cols-5 gap-1.5">
          {bottomNav.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`sn-btn relative flex flex-col items-center justify-center py-1.5 px-2 rounded-[12px] text-[11px] font-medium cursor-pointer ${
                  active
                    ? 'bg-[var(--sn-primary)] text-white'
                    : 'text-[var(--sn-muted)] hover:text-[var(--sn-text)] hover:bg-black/5'
                }`}
              >
                <div className="relative">
                  <item.icon size={19} />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
