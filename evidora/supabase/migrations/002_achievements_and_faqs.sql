-- ============================================================================
-- EVIDORA — Achievements, Certificates, FAQs & Profile Enhancements
-- Run after 001_initial_schema.sql
-- ============================================================================

alter table public.profiles
  add column if not exists avatar_url text default '',
  add column if not exists language_code text default 'en' check (language_code in ('en', 'ta', 'hi'));

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null,
  certificate_title text not null,
  issued_at timestamptz not null default now(),
  unique(user_id, badge_id)
);

alter table public.certificates enable row level security;

create policy "Users view own certificates" on public.certificates
  for select using (auth.uid() = user_id);
create policy "Users insert own certificates" on public.certificates
  for insert with check (auth.uid() = user_id);

create table if not exists public.faqs (
  id text primary key,
  category text not null,
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.faqs enable row level security;

create policy "FAQs are publicly readable" on public.faqs
  for select using (true);
