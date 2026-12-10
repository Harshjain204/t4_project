-- =====================================================================
-- Trader site schema. Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to re-run.
-- =====================================================================

-- ---------- Admins (only users listed here can edit content) ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Site settings (single row, id = 1) ----------
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'TRADER NAME',
  tagline text not null default 'NQ Futures Day Trader',
  bio text not null default '',
  avatar_url text,
  headline_total text not null default '$100K+',
  socials jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
-- For databases created with an older version of this file:
alter table public.settings add column if not exists headline_total text not null default '$100K+';
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- ---------- Payouts ----------
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  firm text not null,
  amount numeric(12,2) not null check (amount > 0),
  payout_date date,
  lifetime boolean not null default false,
  account_size text,
  image_url text,
  verify_url text,
  note text,
  created_at timestamptz not null default now()
);

-- For databases created with an older version of this file:
alter table public.payouts alter column payout_date drop not null;
alter table public.payouts add column if not exists lifetime boolean not null default false;

-- ---------- Videos ----------
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  youtube_url text,
  video_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  constraint video_has_source check (youtube_url is not null or video_url is not null)
);

-- ---------- Trade ideas ----------
create table if not exists public.trade_ideas (
  id uuid primary key default gen_random_uuid(),
  idea_date date not null default current_date,
  instrument text not null default 'NQ',
  direction text not null check (direction in ('long','short')),
  timeframe text,
  title text not null check (char_length(title) between 1 and 120),
  entry numeric(12,2) not null check (entry > 0),
  stop numeric(12,2) not null check (stop > 0),
  target numeric(12,2) not null check (target > 0),
  exit_price numeric(12,2) check (exit_price > 0),
  status text not null default 'open' check (status in ('open','win','loss','breakeven')),
  chart_url text,
  note text check (char_length(note) <= 1500),
  created_at timestamptz not null default now(),
  -- stop and target must sit on the correct side of the entry
  constraint idea_levels check (
    (direction = 'long'  and stop < entry and entry < target) or
    (direction = 'short' and target < entry and entry < stop)
  )
);

-- ---------- Mentorship requests ----------
create table if not exists public.mentorship_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 200),
  contact text check (char_length(contact) <= 200),
  experience text not null check (char_length(experience) <= 60),
  funded_status text check (char_length(funded_status) <= 60),
  goals text not null check (char_length(goals) between 20 and 2000),
  status text not null default 'new' check (status in ('new','contacted','accepted','declined')),
  admin_notes text,
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.payouts enable row level security;
alter table public.videos enable row level security;
alter table public.trade_ideas enable row level security;
alter table public.mentorship_requests enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

-- Public can READ site content; only admins can WRITE.
drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
drop policy if exists "admin write settings" on public.settings;
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read payouts" on public.payouts;
create policy "public read payouts" on public.payouts for select using (true);
drop policy if exists "admin write payouts" on public.payouts;
create policy "admin write payouts" on public.payouts for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read videos" on public.videos;
create policy "public read videos" on public.videos for select using (true);
drop policy if exists "admin write videos" on public.videos;
create policy "admin write videos" on public.videos for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read ideas" on public.trade_ideas;
create policy "public read ideas" on public.trade_ideas for select using (true);
drop policy if exists "admin write ideas" on public.trade_ideas;
create policy "admin write ideas" on public.trade_ideas for all using (public.is_admin()) with check (public.is_admin());

-- Anyone may SUBMIT a request (only as status 'new', no notes); only admins can read/update/delete.
drop policy if exists "public submit request" on public.mentorship_requests;
create policy "public submit request" on public.mentorship_requests for insert
  with check (status = 'new' and admin_notes is null);
drop policy if exists "admin manage requests" on public.mentorship_requests;
create policy "admin manage requests" on public.mentorship_requests for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Storage bucket for certificates & video clips ----------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public read media" on storage.objects;
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "admin upload media" on storage.objects;
create policy "admin upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin update media" on storage.objects;
create policy "admin update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- =====================================================================
-- AFTER creating your login user (Authentication → Users → Add user),
-- run this once with the trader's email to make them admin:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'TRADER_EMAIL_HERE';
-- =====================================================================
