-- Lion City Stories: database schema
-- Run this once in Supabase → SQL Editor → New query → paste → Run.

create extension if not exists "pgcrypto";

-- ───────────────────────── entries (research, projects, work, volunteering)
create table if not exists public.entries (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('research', 'project', 'work', 'volunteering')),
  slug        text not null unique,
  title       text not null,
  org         text,
  role        text,
  period      text,
  summary     text not null default '',
  body        text not null default '',
  tags        text[] not null default '{}',
  stats       jsonb not null default '[]',   -- [{ "label": "AUROC wins", "value": "26/27" }]
  links       jsonb not null default '[]',   -- [{ "label": "Paper", "url": "https://…" }]
  featured    boolean not null default false,
  sort_order  int not null default 100,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ───────────────────────── posts (blog / radio)
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title         text not null,
  excerpt       text not null default '',
  body          text not null default '',
  category      text not null default 'tech' check (category in ('tech', 'life')),
  tags          text[] not null default '{}',
  cover_url     text,
  published     boolean not null default false,
  published_at  date not null default current_date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ───────────────────────── admins: who can edit
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- keep updated_at fresh
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists entries_touch on public.entries;
create trigger entries_touch before update on public.entries
  for each row execute function public.touch_updated_at();
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- ───────────────────────── row level security
alter table public.entries enable row level security;
alter table public.posts   enable row level security;
alter table public.admins  enable row level security;

drop policy if exists "public reads published entries" on public.entries;
create policy "public reads published entries" on public.entries
  for select using (published or public.is_admin());

drop policy if exists "admins write entries" on public.entries;
create policy "admins write entries" on public.entries
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public reads published posts" on public.posts;
create policy "public reads published posts" on public.posts
  for select using (published or public.is_admin());

drop policy if exists "admins write posts" on public.posts;
create policy "admins write posts" on public.posts
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins see themselves" on public.admins;
create policy "admins see themselves" on public.admins
  for select using (user_id = auth.uid());

-- ───────────────────────── storage bucket for images (blog covers, figures)
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public reads media" on storage.objects;
create policy "public reads media" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());

-- ───────────────────────── make yourself admin
-- 1. Supabase → Authentication → Users → "Add user" (email + password, auto-confirm)
-- 2. Then run, with your email:
--    insert into public.admins (user_id)
--    select id from auth.users where email = 'YOUR_EMAIL_HERE';
