-- Migration 003: Networking, Messaging, AI Career Tools, Moderation & Settings
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references profiles(id) on delete cascade default auth.uid(),
  category text default 'update',
  body text not null check (length(body) between 1 and 4000),
  image_url text default '',
  hashtags text[] default '{}',
  is_flagged boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  addressee_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'pending',
  is_following boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(requester_id, addressee_id)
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

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  status text not null default 'open',
  admin_notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists user_settings (
  user_id uuid primary key references profiles(id) on delete cascade,
  language text not null default 'en',
  theme text not null default 'light',
  email_notifications boolean default true,
  push_notifications boolean default true,
  profile_visibility text default 'public',
  contact_visibility text default 'private',
  messaging_permission text default 'connections',
  blocked_user_ids uuid[] default '{}',
  updated_at timestamptz not null default now()
);
