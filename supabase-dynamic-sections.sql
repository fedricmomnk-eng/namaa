-- NAMAA dynamic sections support. Run once in Supabase SQL Editor.
-- Existing seven homepage sections remain intact and keep their current settings.
alter table public.site_sections
  add column if not exists is_custom boolean not null default false,
  add column if not exists content jsonb not null default '{}'::jsonb;

comment on column public.site_sections.is_custom is
  'True for user-created homepage sections rendered by cms-public.js.';
comment on column public.site_sections.content is
  'JSON content for custom sections: title, description, body.';

-- Keep all existing rows classified as built-in sections.
update public.site_sections
set is_custom = false
where section_key in ('hero','services','packages','portfolio','why','cta','contact');
