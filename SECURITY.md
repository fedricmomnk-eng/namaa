# NAMAA Security and Architecture Notes

## Application architecture

NAMAA is a static browser application hosted separately from its Supabase backend.

- `index.html`, `styles.css`, `script.js`, `3d-effects.js`: public landing page and interactions.
- `cms-public.js`: reads published projects and public section settings.
- `page.html` and `page.js`: render published CMS pages.
- `admin.html` and `admin.js`: administrator sign-in, session handling, site content and lead management.
- `cms-admin.js`: project, page, section and media administration.
- `supabase-config.js`: browser-safe project URL and publishable key only.
- `supabase-client.js`: initializes the Supabase browser client.
- `supabase-schema.sql`: core tables, administrator lookup function and policies.
- `cms-upgrade.sql`: CMS tables, policies and public media bucket.
- `security/`: reviewed security changes and repeatable SQL migrations.

The browser communicates directly with Supabase. Therefore, the publishable key is expected to be visible in browser code; it is not an authorization secret. Row Level Security and least-privilege grants are the security boundary. Never place a Supabase secret or service-role key in browser files.

## Data access model

| Resource | Public visitor | Signed-in administrator |
|---|---|---|
| `site_content` | Read public site copy | Read and update |
| `site_sections` | Read display settings | Read and manage |
| `projects` | Read published projects | Read all and manage |
| `cms_pages` | Read published pages | Read all and manage |
| `leads` | Submit a lead only | Read and update leads |
| `admin_users` | No direct table access | No direct table access |
| `storage.objects` in `namaa-media` | Read public media | Upload, update and delete |

Administrator status is checked by `public.is_namaa_admin()`. This function is SECURITY DEFINER because it must check the private membership table without granting direct table access. It uses a restricted `search_path`, schema-qualified object references, and is executable by authenticated users (needed by the admin UI and RLS policies) but not by anon users.

## Security changes in this branch

1. Split public published-content SELECT policies from administrator SELECT policies on `projects` and `cms_pages`. Public queries no longer call the administrator function.
2. Revoke direct table privileges on `admin_users` from `anon` and `authenticated`.
3. Restrict execution of `is_namaa_admin()` to `authenticated` and `service_role`, with a restricted search path.
4. Synchronize the updated policies and function permissions in the setup SQL files.
5. Keep the admin UI synchronized with Supabase sign-out/session changes.

## Verification performed

- Confirmed that an `anon`-role query can read the published-project and published-page paths without a permission error. Current tables contain no published rows, so the verified result is zero rows.
- Confirmed that `anon` and `authenticated` do not have direct SELECT privileges on `admin_users`.
- Confirmed that `anon` cannot execute `is_namaa_admin()`, while `authenticated` can.
- Confirmed the function remains SECURITY DEFINER with `search_path=pg_catalog`.
- Reviewed current RLS policies on projects and pages after applying the migration.

## Remaining review items

- Supabase Auth leaked-password protection is still disabled; enable it in Auth settings after reviewing the impact on password creation and reset flows.
- The SECURITY DEFINER linter warning for `is_namaa_admin()` is intentional: the function is required by RLS policies and the admin login check. Keep its grants narrow and its implementation schema-qualified.
- The `admin_users` no-policy RLS informational finding is intentional defense-in-depth; direct table privileges are revoked and the lookup is performed by the restricted function.
- Add rate limiting and bot protection to public lead submission before significant public traffic.
- Complete browser-level tests for admin login/logout, CRUD, published/draft visibility and media upload.
- Review hosting security headers and dependency versions as a separate deployment task.

## Manual acceptance tests

1. Signed-out visitor can read published projects and pages, but cannot read drafts.
2. Signed-out visitor cannot call `is_namaa_admin()` or read `admin_users`.
3. A non-admin authenticated account cannot create, update or delete CMS content.
4. The configured administrator can log in, read drafts and manage CMS content.
5. Signing out hides the admin interface; a fresh page load does not restore an unauthenticated admin session.
6. Visitors can submit a lead but cannot list or update leads.
