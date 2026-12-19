-- =====================================================================
-- UPGRADE: layout & spacing options + locked admin accounts
-- Run in Supabase → SQL Editor, after upgrade-awards-carousel.sql.
-- Safe to run more than once. Changes no existing content or accounts.
--
-- Admin rules after this:
--   * No admin yet  → the first person to sign up becomes the admin.
--   * Admin exists  → sign-up is closed. The database refuses new accounts,
--                     except the ones a signed-in admin adds in the admin panel.
-- =====================================================================

BEGIN;

-- ---------- 1. Layout options (awards style, spacing between sections) ----------
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS layout jsonb NOT NULL DEFAULT '{}'::jsonb;

-- ---------- 2. Short-lived passes an admin creates when adding another admin ----------
CREATE TABLE IF NOT EXISTS public.admin_invites (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_invites ENABLE ROW LEVEL SECURITY; -- no policies: nobody but the server can use it
REVOKE ALL ON public.admin_invites FROM anon, authenticated;
GRANT ALL ON public.admin_invites TO service_role;

-- ---------- 3. Lets the login page know whether sign-up is open (yes/no only) ----------
CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin');
$$;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated, service_role;

-- ---------- 4. Refuse new accounts once an admin exists ----------
CREATE OR REPLACE FUNCTION public.guard_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- One at a time, so two people signing up together can't both be "first"
  PERFORM pg_advisory_xact_lock(hashtext('portfolio-first-admin'));
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin')
     AND NOT EXISTS (SELECT 1 FROM public.admin_invites
                     WHERE email = lower(NEW.email) AND created_at > now() - interval '10 minutes') THEN
    RAISE EXCEPTION 'Sign-up is closed. Ask an admin to add you.';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guard_new_user() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS guard_new_user ON auth.users;
CREATE TRIGGER guard_new_user BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.guard_new_user();

-- ---------- 5. Anyone let through becomes an admin, and their pass is used up ----------
CREATE OR REPLACE FUNCTION public.handle_new_user_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin')
     OR EXISTS (SELECT 1 FROM public.admin_invites WHERE email = lower(NEW.email)) THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
    DELETE FROM public.admin_invites WHERE email = lower(NEW.email);
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_admin() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_admin AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_admin();

COMMIT;

NOTIFY pgrst, 'reload schema';

-- Check: your admins (should be just you)
SELECT u.email, r.role FROM public.user_roles r JOIN auth.users u ON u.id = r.user_id;
