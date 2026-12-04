-- Migration 001: Core users, profiles, roles, companies, and skills
create extension if not exists pgcrypto;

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
