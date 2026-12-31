-- ============================================================================
-- EVIDORA — Fraud Evidence & Legal Awareness Platform
-- Initial PostgreSQL Schema, Indexes, Triggers, RLS Policies & Storage Bucket
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text default '',
  city text default '',
  country text default 'India',
  xp_points integer not null default 0,
  streak_days integer not null default 0,
  last_active_date date default current_date,
  daily_tip_enabled boolean not null default true,
  quiz_reminder_enabled boolean not null default true,
  evidence_reminder_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile when a user registers via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Generic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. PUBLIC REFERENCE CONTENT TABLES
-- ----------------------------------------------------------------------------
create table if not exists public.fraud_modules (
  id text primary key,
  category text not null,
  title text not null,
  subtitle text not null,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  read_minutes integer not null default 4,
  summary text not null,
  key_points jsonb not null default '[]'::jsonb,
  red_flags jsonb not null default '[]'::jsonb,
  real_example jsonb not null default '{}'::jsonb,
  legal_tip text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.legal_rights (
  id text primary key,
  category text not null,
  title text not null,
  legal_basis text not null,
  summary text not null,
  your_rights jsonb not null default '[]'::jsonb,
  action_steps jsonb not null default '[]'::jsonb,
  urgency_level text not null default 'standard' check (urgency_level in ('critical', 'high', 'standard')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id text primary key,
  category text not null,
  title text not null,
  description text not null,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  questions jsonb not null default '[]'::jsonb,
  passing_score integer not null default 70,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. EVIDENCE VAULT TABLES (Strictly User-Scoped via RLS)
-- ----------------------------------------------------------------------------
create table if not exists public.evidence_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  case_ref text not null unique,
  title text not null,
  category text not null,
  evidence_type text default 'Screenshot',
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'draft' check (status in ('draft', 'preserved', 'reported', 'archived')),
  incident_date timestamptz not null,
  incident_time text default '',
  amount_lost numeric(14, 2) not null default 0,
  currency text not null default 'INR',
  platform text default '',
  suspect_name text default '',
  suspect_phone text default '',
  suspect_email text default '',
  suspect_upi_or_account text default '',
  suspect_url text default '',
  transaction_ref text default '',
  description text not null,
  tags jsonb not null default '[]'::jsonb,
  integrity_hash text not null,
  report_reference text default '',
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_evidence_records_user_id on public.evidence_records(user_id);
create index if not exists idx_evidence_records_status on public.evidence_records(status);
create index if not exists idx_evidence_records_created_at on public.evidence_records(created_at desc);

drop trigger if exists trg_evidence_records_updated_at on public.evidence_records;
create trigger trg_evidence_records_updated_at
  before update on public.evidence_records
  for each row execute function public.set_updated_at();

create table if not exists public.evidence_attachments (
  id uuid primary key default gen_random_uuid(),
  evidence_id uuid not null references public.evidence_records(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  source_type text not null check (source_type in ('camera', 'gallery', 'document')),
  caption text default '',
  sha256_hash text not null,
  captured_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_evidence_attachments_evidence_id on public.evidence_attachments(evidence_id);
create index if not exists idx_evidence_attachments_user_id on public.evidence_attachments(user_id);

create table if not exists public.evidence_custody_logs (
  id uuid primary key default gen_random_uuid(),
  evidence_id uuid not null references public.evidence_records(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  detail text not null default '',
  actor_label text not null default 'Owner',
  hash_snapshot text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_custody_logs_evidence_id on public.evidence_custody_logs(evidence_id);

-- ----------------------------------------------------------------------------
-- 4. LEARNING, BOOKMARKS, PRESERVATION, QUIZZES & NOTIFICATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('module', 'right')),
  item_id text not null,
  completed_at timestamptz not null default now(),
  unique(user_id, item_type, item_id)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('module', 'right')),
  item_id text not null,
  created_at timestamptz not null default now(),
  unique(user_id, item_type, item_id)
);

create table if not exists public.preservation_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  step_id text not null,
  checked_at timestamptz not null default now(),
  unique(user_id, step_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_id text not null,
  quiz_title text not null,
  score integer not null,
  total_questions integer not null,
  percentage numeric(5, 2) not null,
  passed boolean not null,
  duration_seconds integer not null default 0,
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

create index if not exists idx_quiz_attempts_user_id on public.quiz_attempts(user_id);

create table if not exists public.activity_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id text not null,
  activity_type text not null check (activity_type in ('red_flag', 'triage')),
  score integer not null,
  max_score integer not null,
  completed_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  type text not null check (type in ('tip', 'reminder', 'evidence', 'quiz', 'system')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on public.notifications(user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.fraud_modules enable row level security;
alter table public.legal_rights enable row level security;
alter table public.quizzes enable row level security;
alter table public.evidence_records enable row level security;
alter table public.evidence_attachments enable row level security;
alter table public.evidence_custody_logs enable row level security;
alter table public.learning_progress enable row level security;
alter table public.bookmarks enable row level security;
alter table public.preservation_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.activity_attempts enable row level security;
alter table public.notifications enable row level security;

-- Reference tables: read-only for everyone
create policy "Reference modules are readable" on public.fraud_modules for select using (true);
create policy "Reference rights are readable" on public.legal_rights for select using (true);
create policy "Reference quizzes are readable" on public.quizzes for select using (true);

-- Profiles
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Evidence records
create policy "Users CRUD own evidence" on public.evidence_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Evidence attachments
create policy "Users CRUD own attachments" on public.evidence_attachments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Custody logs (read + append only)
create policy "Users read own custody logs" on public.evidence_custody_logs
  for select using (auth.uid() = user_id);
create policy "Users append own custody logs" on public.evidence_custody_logs
  for insert with check (auth.uid() = user_id);

-- Learning, bookmarks, preservation, quiz, activity, notifications
create policy "Users CRUD own learning progress" on public.learning_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users CRUD own bookmarks" on public.bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users CRUD own preservation progress" on public.preservation_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users CRUD own quiz attempts" on public.quiz_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users CRUD own activity attempts" on public.activity_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users CRUD own notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. PRIVATE SUPABASE STORAGE BUCKET & POLICIES
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'evidence-files',
  'evidence-files',
  false,
  20971520, -- 20 MB limit per file
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/heic',
    'application/pdf', 'text/plain', 'text/csv',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;

create policy "Users upload own evidence files"
  on storage.objects for insert
  with check (
    bucket_id = 'evidence-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users read own evidence files"
  on storage.objects for select
  using (
    bucket_id = 'evidence-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own evidence files"
  on storage.objects for delete
  using (
    bucket_id = 'evidence-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
