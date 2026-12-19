-- NAMAA Supabase schema. Run this file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.site_content (
  id text primary key check (id = 'main'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  package text,
  message text,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
alter table public.admin_users enable row level security;
alter table public.leads enable row level security;

create or replace function public.is_namaa_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $ select exists (select 1 from public.admin_users where user_id = auth.uid()); $;

-- The lookup table is only accessed by the SECURITY DEFINER function.
revoke all on table public.admin_users from anon, authenticated;
revoke all on function public.is_namaa_admin() from public, anon;
grant execute on function public.is_namaa_admin() to authenticated, service_role;

drop policy if exists "Published content is public" on public.site_content;
create policy "Published content is public" on public.site_content
for select to anon, authenticated using (true);

drop policy if exists "Admins insert content" on public.site_content;
create policy "Admins insert content" on public.site_content
for insert to authenticated with check (public.is_namaa_admin());

drop policy if exists "Admins update content" on public.site_content;
create policy "Admins update content" on public.site_content
for update to authenticated using (public.is_namaa_admin()) with check (public.is_namaa_admin());

drop policy if exists "Visitors submit leads" on public.leads;
create policy "Visitors submit leads" on public.leads
for insert to anon, authenticated with check (
  length(trim(name)) between 2 and 120
  and length(trim(phone)) between 5 and 30
  and (email is null or length(email) <= 254)
  and (message is null or length(message) <= 5000)
);

drop policy if exists "Admins read leads" on public.leads;
create policy "Admins read leads" on public.leads
for select to authenticated using (public.is_namaa_admin());

drop policy if exists "Admins update leads" on public.leads;
create policy "Admins update leads" on public.leads
for update to authenticated using (public.is_namaa_admin()) with check (public.is_namaa_admin());

-- Create the first account in Supabase Authentication > Users, then grant it admin access:
-- insert into public.admin_users (user_id) values ('PASTE_AUTH_USER_UUID_HERE');
