-- Skill Nest 2.0 — Complete Supabase PostgreSQL Schema
-- Preserves starter tables (profiles, posts, jobs, applications, projects, learning_tasks)
-- and adds full Skill Hub, Business Hub, Networking, AI, Messaging, and Admin tables.

create extension if not exists pgcrypto;

-- 1. Core Users / Profiles & Roles
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  email text default '',
  name text not null default '',
  first_name text default '',
  last_name text default '',
  hub text not null default 'skill' check (hub in ('skill', 'business')),
  role text not null default 'student' check (role in ('student', 'job_seeker', 'professional', 'business_owner', 'recruiter', 'admin')),
  headline text default '',
  about text default '',
  city text default '',
  state text default '',
  country text default '',
  education text default '',
  company text default '',
  skills text[] default '{}',
  soft_skills text[] default '{}',
  avatar_url text default '',
  cover_url text default '',
  is_minor boolean default false,
  birth_year integer,
  is_suspended boolean default false,
  profile_visibility text default 'public' check (profile_visibility in ('public', 'connections', 'private')),
  contact_visibility text default 'private' check (contact_visibility in ('public', 'connections', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('student', 'job_seeker', 'professional', 'business_owner', 'recruiter', 'admin')),
  assigned_at timestamptz not null default now(),
  unique(user_id, role)
);

create table if not exists student_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  college text default '',
  department text default '',
  degree text default '',
  year_of_study text default '',
  graduation_year text default '',
  status text default 'student' check (status in ('student', 'graduate', 'job_seeker', 'professional')),
  preferred_field text default '',
  work_experience jsonb default '[]'::jsonb,
  internships jsonb default '[]'::jsonb,
  achievements text[] default '{}',
  languages_known text[] default '{English}',
  contact_phone text default '',
  github_url text default '',
  portfolio_url text default '',
  resume_url text default '',
  career_interests text[] default '{}',
  employment_preferences text[] default '{Full-time,Internship}',
  updated_at timestamptz not null default now()
);

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  industry_category text default '',
  logo_url text default '',
  cover_url text default '',
  description text default '',
  company_size text default '',
  website text default '',
  location text default '',
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'pending', 'verified', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists business_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  company_id uuid references companies(id) on delete set null,
  designation text default '',
  working_field text default '',
  company_name text default '',
  industry_category text default '',
  company_logo_url text default '',
  company_cover_url text default '',
  company_description text default '',
  company_size text default '',
  company_website text default '',
  business_email text default '',
  contact_phone text default '',
  hiring_requirements text default '',
  required_skills text[] default '{}',
  company_location text default '',
  professional_experience text default '',
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'pending', 'verified', 'rejected')),
  updated_at timestamptz not null default now()
);

-- 2. Skills Taxonomy
create table if not exists skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text default 'Technical',
  created_at timestamptz not null default now()
);

create table if not exists user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  skill_id uuid references skills(id) on delete cascade,
  skill_name text not null,
  proficiency text default 'intermediate' check (proficiency in ('beginner', 'intermediate', 'advanced')),
  verified boolean default false,
  unique(user_id, skill_name)
);

-- 3. Skill Hub: Career Assessments, Recommendations, Roadmaps, Courses, Certs, Projects, Resumes, Mock Interviews
create table if not exists career_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  educational_background text default '',
  existing_skills text[] default '{}',
  personal_interests text[] default '{}',
  preferred_industries text[] default '{}',
  career_goals text default '',
  experience_level text default 'beginner',
  learning_preferences text default 'hands-on',
  problem_solving_interests text default '',
  ai_summary jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists career_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  assessment_id uuid references career_assessments(id) on delete set null,
  career_title text not null,
  description text default '',
  existing_skills text[] default '{}',
  required_skills text[] default '{}',
  suitability_explanation text default '',
  learning_requirements text[] default '{}',
  estimated_duration text default '',
  match_score integer default 0,
  source text default 'rule-based',
  created_at timestamptz not null default now()
);

create table if not exists learning_roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  target_role text not null,
  plan_mode text default 'weekly' check (plan_mode in ('weekly', 'semester')),
  estimated_duration text default '',
  technologies text[] default '{}',
  recommended_projects jsonb default '[]'::jsonb,
  recommended_courses jsonb default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists roadmap_tasks (
  id uuid primary key default gen_random_uuid(),
  roadmap_id uuid not null references learning_roadmaps(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  stage text not null check (stage in ('Beginner', 'Intermediate', 'Advanced')),
  period_label text default 'Week 1',
  title text not null,
  description text default '',
  done boolean not null default false,
  sort_order integer default 0,
  created_at timestamptz not null default now()
);

create table if not exists learning_tasks (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references profiles(id) on delete cascade default auth.uid(),
  title text not null,
  stage text default 'General',
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null,
  duration text default '',
  skill_level text default 'Beginner',
  url text not null,
  certificate_info text default 'Verify certificate terms on provider site',
  skills_covered text[] default '{}',
  is_verified boolean default true,
  created_at timestamptz not null default now()
);

create table if not exists saved_courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  course_id uuid not null references courses(id) on delete cascade,
  saved_at timestamptz not null default now(),
  unique(user_id, course_id)
);

create table if not exists course_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  course_id uuid not null references courses(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  progress_pct integer not null default 0 check (progress_pct between 0 and 100),
  completed_at timestamptz,
  unique(user_id, course_id)
);

create table if not exists certifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  title text not null,
  issuer text not null,
  issue_date text default '',
  credential_url text default '',
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references profiles(id) on delete cascade default auth.uid(),
  title text not null,
  description text not null,
  technologies text[] default '{}',
  image_url text default '',
  github_url text default '',
  live_url text default '',
  skills_demonstrated text[] default '{}',
  completion_date text default '',
  created_at timestamptz not null default now()
);

create table if not exists resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  title text not null default 'Primary Resume',
  template text not null default 'classic' check (template in ('classic', 'modern', 'academic')),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists mock_interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  target_role text not null,
  question_type text not null default 'Technical' check (question_type in ('Technical', 'HR', 'Behavioral')),
  difficulty text not null default 'Intermediate' check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  questions jsonb not null default '[]'::jsonb,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists interview_feedback (
  id uuid primary key default gen_random_uuid(),
  mock_interview_id uuid not null references mock_interviews(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  relevance_score integer default 0,
  clarity_score integer default 0,
  accuracy_score integer default 0,
  feedback_text text not null,
  improvements text[] default '{}',
  created_at timestamptz not null default now()
);

-- 4. Business Hub: Jobs, Applications, Candidate Matching, Interviews
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references profiles(id) on delete cascade default auth.uid(),
  company_name text default '',
  title text not null,
  description text not null,
  skills text[] default '{}',
  preferred_skills text[] default '{}',
  qualification text default '',
  experience_required text default '',
  location text default 'Remote',
  employment_type text default 'Full-time' check (employment_type in ('Full-time', 'Part-time', 'Internship', 'Freelance', 'Project')),
  work_mode text default 'Remote' check (work_mode in ('Remote', 'Hybrid', 'On-site')),
  salary_range text default '',
  deadline text default '',
  vacancies integer default 1,
  age_appropriate_for_minors boolean default false,
  status text not null default 'open' check (status in ('open', 'closed', 'flagged')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists job_skills (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  skill_name text not null,
  is_required boolean default true,
  unique(job_id, skill_name)
);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  job uuid not null references jobs(id) on delete cascade,
  candidate uuid not null references profiles(id) on delete cascade default auth.uid(),
  cover_note text default '',
  status text not null default 'Applied' check (status in ('Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Interview Completed', 'Selected', 'Not Selected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(job, candidate)
);

-- Alias table/view compatibility for job_applications referenced in architecture
create or replace view job_applications as select * from applications;

create table if not exists saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  job_id uuid not null references jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, job_id)
);

create table if not exists candidate_matches (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  candidate_id uuid not null references profiles(id) on delete cascade,
  match_percentage integer not null default 0,
  matched_skills text[] default '{}',
  missing_skills text[] default '{}',
  explanation text default '',
  updated_at timestamptz not null default now(),
  unique(job_id, candidate_id)
);

create table if not exists shortlisted_candidates (
  id uuid primary key default gen_random_uuid(),
  recruiter_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  job_id uuid references jobs(id) on delete cascade,
  candidate_id uuid not null references profiles(id) on delete cascade,
  notes text default '',
  created_at timestamptz not null default now(),
  unique(recruiter_id, job_id, candidate_id)
);

create table if not exists interviews (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  recruiter_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  candidate_id uuid not null references profiles(id) on delete cascade,
  interview_date text not null,
  interview_time text not null,
  interview_type text not null default 'Video' check (interview_type in ('Video', 'On-site', 'Phone')),
  meeting_link_or_location text default '',
  instructions text default '',
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Confirmed', 'Rescheduled', 'Cancelled', 'Completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Professional Networking, Messaging, Notifications, AI Chat, Moderation & Settings
create table if not exists connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  addressee_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  is_following boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(requester_id, addressee_id)
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references profiles(id) on delete cascade default auth.uid(),
  category text default 'update' check (category in ('update', 'achievement', 'project', 'course', 'job', 'article')),
  body text not null check (length(body) between 1 and 4000),
  image_url text default '',
  hashtags text[] default '{}',
  is_flagged boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists post_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  unique(post_id, user_id)
);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  body text not null check (length(body) between 1 and 1500),
  created_at timestamptz not null default now()
);

create table if not exists saved_posts (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  unique(post_id, user_id)
);

create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists conversation_members (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(conversation_id, user_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  body text not null default '',
  attachment_url text default '',
  attachment_name text default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text default '',
  link text default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists ai_chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  session_title text default 'Career Mentor Session',
  language text default 'en' check (language in ('en', 'ta')),
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  target_type text not null check (target_type in ('post', 'job', 'user', 'message')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved', 'dismissed')),
  admin_notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists user_settings (
  user_id uuid primary key references profiles(id) on delete cascade,
  language text not null default 'en' check (language in ('en', 'ta')),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  email_notifications boolean default true,
  push_notifications boolean default true,
  profile_visibility text default 'public' check (profile_visibility in ('public', 'connections', 'private')),
  contact_visibility text default 'private' check (contact_visibility in ('public', 'connections', 'private')),
  messaging_permission text default 'connections' check (messaging_permission in ('everyone', 'connections')),
  blocked_user_ids uuid[] default '{}',
  updated_at timestamptz not null default now()
);

-- Indexes for query & OLTP performance
create index if not exists idx_posts_created_at on posts(created_at desc);
create index if not exists idx_jobs_owner_status on jobs(owner, status);
create index if not exists idx_jobs_created_at on jobs(created_at desc);
create index if not exists idx_apps_candidate on applications(candidate);
create index if not exists idx_apps_job on applications(job);
create index if not exists idx_messages_conv_created on messages(conversation_id, created_at asc);
create index if not exists idx_notifications_user_read on notifications(user_id, is_read, created_at desc);
create index if not exists idx_connections_pair on connections(requester_id, addressee_id);

-- Row Level Security
alter table profiles enable row level security;
alter table user_roles enable row level security;
alter table student_profiles enable row level security;
alter table business_profiles enable row level security;
alter table companies enable row level security;
alter table user_skills enable row level security;
alter table career_assessments enable row level security;
alter table career_recommendations enable row level security;
alter table learning_roadmaps enable row level security;
alter table roadmap_tasks enable row level security;
alter table learning_tasks enable row level security;
alter table saved_courses enable row level security;
alter table course_progress enable row level security;
alter table certifications enable row level security;
alter table projects enable row level security;
alter table resumes enable row level security;
alter table mock_interviews enable row level security;
alter table interview_feedback enable row level security;
alter table jobs enable row level security;
alter table applications enable row level security;
alter table saved_jobs enable row level security;
alter table candidate_matches enable row level security;
alter table shortlisted_candidates enable row level security;
alter table interviews enable row level security;
alter table connections enable row level security;
alter table posts enable row level security;
alter table post_likes enable row level security;
alter table comments enable row level security;
alter table saved_posts enable row level security;
alter table conversations enable row level security;
alter table conversation_members enable row level security;
alter table messages enable row level security;
alter table notifications enable row level security;
alter table ai_chat_history enable row level security;
alter table reports enable row level security;
alter table user_settings enable row level security;

-- Core RLS Policies
create policy "profiles_select_authenticated" on profiles for select to authenticated using (true);
create policy "profiles_own_write" on profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "student_profiles_read" on student_profiles for select to authenticated using (true);
create policy "student_profiles_own" on student_profiles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "business_profiles_read" on business_profiles for select to authenticated using (true);
create policy "business_profiles_own" on business_profiles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "companies_read" on companies for select to authenticated using (true);
create policy "companies_own" on companies for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "posts_read" on posts for select to authenticated using (true);
create policy "posts_own" on posts for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "post_likes_read" on post_likes for select to authenticated using (true);
create policy "post_likes_own" on post_likes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "comments_read" on comments for select to authenticated using (true);
create policy "comments_own" on comments for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "saved_posts_own" on saved_posts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "jobs_read" on jobs for select to authenticated using (true);
create policy "jobs_business_own" on jobs for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and exists (select 1 from profiles where id = auth.uid() and hub = 'business'));

create policy "applications_read" on applications for select to authenticated using (candidate = auth.uid() or exists (select 1 from jobs where jobs.id = job and owner = auth.uid()));
create policy "applications_insert" on applications for insert to authenticated with check (candidate = auth.uid() and status = 'Applied' and exists (select 1 from profiles where id = auth.uid() and hub = 'skill'));
create policy "applications_recruiter_update" on applications for update to authenticated using (exists (select 1 from jobs where jobs.id = job and owner = auth.uid())) with check (exists (select 1 from jobs where jobs.id = job and owner = auth.uid()));
revoke update on applications from authenticated;
grant update(status) on applications to authenticated;

create policy "projects_read" on projects for select to authenticated using (true);
create policy "projects_own" on projects for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "learning_tasks_own" on learning_tasks for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "assessments_own" on career_assessments for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "recommendations_own" on career_recommendations for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "roadmaps_own" on learning_roadmaps for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "roadmap_tasks_own" on roadmap_tasks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "saved_courses_own" on saved_courses for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "course_progress_own" on course_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "certifications_read" on certifications for select to authenticated using (true);
create policy "certifications_own" on certifications for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "resumes_own" on resumes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "mock_interviews_own" on mock_interviews for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "interview_feedback_own" on interview_feedback for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "saved_jobs_own" on saved_jobs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "shortlisted_own" on shortlisted_candidates for all to authenticated using (recruiter_id = auth.uid()) with check (recruiter_id = auth.uid());
create policy "interviews_participant" on interviews for all to authenticated using (recruiter_id = auth.uid() or candidate_id = auth.uid()) with check (recruiter_id = auth.uid() or candidate_id = auth.uid());
create policy "connections_participant" on connections for all to authenticated using (requester_id = auth.uid() or addressee_id = auth.uid()) with check (requester_id = auth.uid() or addressee_id = auth.uid());
create policy "conv_members_participant" on conversation_members for select to authenticated using (user_id = auth.uid() or exists (select 1 from conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid()));
create policy "messages_participant" on messages for all to authenticated using (exists (select 1 from conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid())) with check (sender_id = auth.uid() and exists (select 1 from conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid()));
create policy "notifications_own" on notifications for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ai_chat_own" on ai_chat_history for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reports_insert" on reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "reports_read_own" on reports for select to authenticated using (reporter_id = auth.uid());
create policy "settings_own" on user_settings for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
