-- Migration 002: Skill Hub & Business Hub domain tables
create table if not exists student_profiles (
  user_id uuid primary key references profiles(id) on delete cascade,
  college text default '',
  department text default '',
  degree text default '',
  year_of_study text default '',
  graduation_year text default '',
  status text default 'student',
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
  verification_status text not null default 'unverified',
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
  verification_status text not null default 'unverified',
  updated_at timestamptz not null default now()
);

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
  employment_type text default 'Full-time',
  work_mode text default 'Remote',
  salary_range text default '',
  deadline text default '',
  vacancies integer default 1,
  age_appropriate_for_minors boolean default false,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  job uuid not null references jobs(id) on delete cascade,
  candidate uuid not null references profiles(id) on delete cascade default auth.uid(),
  cover_note text default '',
  status text not null default 'Applied',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(job, candidate)
);
