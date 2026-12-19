-- NAMAA security hardening: public read policies and admin lookup access.
-- Apply to the existing Supabase project after reviewing the matching code changes.

begin;

-- Visitors can read published content without invoking an admin-only function.
drop policy if exists "Public reads published projects" on public.projects;
drop policy if exists "Admins read all projects" on public.projects;
create policy "Public reads published projects" on public.projects
for select to anon, authenticated
using (status = 'published');
create policy "Admins read all projects" on public.projects
for select to authenticated
using (public.is_namaa_admin());

drop policy if exists "Public reads published pages" on public.cms_pages;
drop policy if exists "Admins read all pages" on public.cms_pages;
create policy "Public reads published pages" on public.cms_pages
for select to anon, authenticated
using (status = 'published');
create policy "Admins read all pages" on public.cms_pages
for select to authenticated
using (public.is_namaa_admin());

-- Do not expose the admin membership lookup table directly.
revoke all on table public.admin_users from anon, authenticated;

-- Keep the SECURITY DEFINER lookup callable only by signed-in users and trusted server role.
create or replace function public.is_namaa_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $function$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$function$;

revoke all on function public.is_namaa_admin() from public, anon;
grant execute on function public.is_namaa_admin() to authenticated, service_role;

commit;
