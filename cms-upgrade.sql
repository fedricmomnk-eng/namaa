-- NAMAA CMS upgrade. Run once in Supabase SQL Editor.
-- Safe to re-run: tables, indexes, buckets and policies are created idempotently.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default '',
  description text not null default '',
  image_url text not null default '',
  project_url text not null default '',
  sort_order integer not null default 0,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  body text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_sections (
  section_key text primary key,
  label text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;
alter table public.cms_pages enable row level security;
alter table public.site_sections enable row level security;

drop policy if exists "Public reads published projects" on public.projects;
drop policy if exists "Admins read all projects" on public.projects;
create policy "Public reads published projects" on public.projects
for select to anon, authenticated using (status = 'published');
create policy "Admins read all projects" on public.projects
for select to authenticated using (public.is_namaa_admin());

drop policy if exists "Admins insert projects" on public.projects;
create policy "Admins insert projects" on public.projects
for insert to authenticated with check (public.is_namaa_admin());

drop policy if exists "Admins update projects" on public.projects;
create policy "Admins update projects" on public.projects
for update to authenticated using (public.is_namaa_admin()) with check (public.is_namaa_admin());

drop policy if exists "Admins delete projects" on public.projects;
create policy "Admins delete projects" on public.projects
for delete to authenticated using (public.is_namaa_admin());

drop policy if exists "Public reads published pages" on public.cms_pages;
drop policy if exists "Admins read all pages" on public.cms_pages;
create policy "Public reads published pages" on public.cms_pages
for select to anon, authenticated using (status = 'published');
create policy "Admins read all pages" on public.cms_pages
for select to authenticated using (public.is_namaa_admin());

drop policy if exists "Admins insert pages" on public.cms_pages;
create policy "Admins insert pages" on public.cms_pages
for insert to authenticated with check (public.is_namaa_admin());

drop policy if exists "Admins update pages" on public.cms_pages;
create policy "Admins update pages" on public.cms_pages
for update to authenticated using (public.is_namaa_admin()) with check (public.is_namaa_admin());

drop policy if exists "Admins delete pages" on public.cms_pages;
create policy "Admins delete pages" on public.cms_pages
for delete to authenticated using (public.is_namaa_admin());

drop policy if exists "Public reads section settings" on public.site_sections;
create policy "Public reads section settings" on public.site_sections
for select to anon, authenticated using (true);

drop policy if exists "Admins insert section settings" on public.site_sections;
create policy "Admins insert section settings" on public.site_sections
for insert to authenticated with check (public.is_namaa_admin());

drop policy if exists "Admins update section settings" on public.site_sections;
create policy "Admins update section settings" on public.site_sections
for update to authenticated using (public.is_namaa_admin()) with check (public.is_namaa_admin());

drop policy if exists "Admins delete section settings" on public.site_sections;
create policy "Admins delete section settings" on public.site_sections
for delete to authenticated using (public.is_namaa_admin());

insert into public.site_sections (section_key,label,sort_order,is_visible) values
 ('hero','الرئيسية',1,true),
 ('services','الخدمات',2,true),
 ('packages','الباقات',3,true),
 ('portfolio','المشاريع',4,true),
 ('why','لماذا نماء',5,true),
 ('cta','الدعوة للعمل',6,true),
 ('contact','التواصل',7,true)
on conflict (section_key) do nothing;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('namaa-media','namaa-media',true,10485760,array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 10485760,
  allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif'];

drop policy if exists "Public reads NAMAA media" on storage.objects;
create policy "Public reads NAMAA media" on storage.objects
for select to anon, authenticated using (bucket_id = 'namaa-media');

drop policy if exists "Admins upload NAMAA media" on storage.objects;
create policy "Admins upload NAMAA media" on storage.objects
for insert to authenticated with check (bucket_id = 'namaa-media' and public.is_namaa_admin());

drop policy if exists "Admins update NAMAA media" on storage.objects;
create policy "Admins update NAMAA media" on storage.objects
for update to authenticated using (bucket_id = 'namaa-media' and public.is_namaa_admin())
with check (bucket_id = 'namaa-media' and public.is_namaa_admin());

drop policy if exists "Admins delete NAMAA media" on storage.objects;
create policy "Admins delete NAMAA media" on storage.objects
for delete to authenticated using (bucket_id = 'namaa-media' and public.is_namaa_admin());

-- Public visitors must be able to read the website copy saved by the admin.
drop policy if exists "Public reads NAMAA site content" on public.site_content;
create policy "Public reads NAMAA site content" on public.site_content
for select to anon, authenticated using (true);
