-- =====================================================================
-- FIX: restore table permissions (run in Supabase → SQL Editor).
-- The Lovable backup restore recreated the tables WITHOUT GRANTs, so the
-- website, admin login check and contact form got "permission denied".
-- Safe to run multiple times. Does not change or delete any data.
-- (Row Level Security policies still decide WHICH rows each user may touch.)
-- =====================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Server (service role key): full access — used by contact form + admin tools
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- Roles table: logged-in users may read (policy limits them to their own row)
GRANT SELECT ON public.user_roles TO authenticated;

-- Public portfolio content: anyone reads, logged-in admin writes (policies enforce admin)
GRANT SELECT ON
  public.site_settings, public.nav_items, public.skill_categories, public.skills,
  public.services, public.projects, public.about_highlights, public.footer_links,
  public.page_sections, public.experiences
TO anon, authenticated;

GRANT UPDATE ON public.site_settings TO authenticated;
GRANT INSERT, UPDATE, DELETE ON
  public.nav_items, public.skill_categories, public.skills, public.services,
  public.projects, public.about_highlights, public.footer_links,
  public.page_sections, public.experiences
TO authenticated;

-- Contact form: anyone can submit; only admin reads/updates/deletes (policies enforce)
GRANT INSERT ON public.contact_submissions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_submissions TO authenticated;

-- Email/app settings: admin only (policies enforce), never anon
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_config TO authenticated;

-- Role-check function used by every policy
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;

-- Make sure your account is admin
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users
WHERE lower(email) = 'muhammadshah.10226@gmail.com'
ON CONFLICT DO NOTHING;

-- The backup set the email provider to "lovable", which no longer exists.
-- Switch to Gmail (messages are still saved in Admin → Submissions either way).
UPDATE public.app_config SET value = 'gmail' WHERE key = 'EMAIL_PROVIDER' AND value = 'lovable';
UPDATE public.app_config SET value = 'muhammadshah.10226@gmail.com'
  WHERE key IN ('EMAIL_NOTIFY_TO', 'GMAIL_USER_EMAIL') AND coalesce(value, '') = '';

-- Check: should show your email with role = admin
SELECT u.email, r.role FROM public.user_roles r JOIN auth.users u ON u.id = r.user_id;
