-- =====================================================================
-- Portfolio database setup — run ONCE in Supabase Dashboard → SQL Editor
-- Combines all 9 original migrations (in order) + storage bucket + seeds.
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE / DROP ... IF EXISTS,
-- and seed rows are only inserted when the table is empty.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Roles: enum, user_roles table, has_role() helper
-- ---------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
                 WHERE t.typname = 'app_role' AND n.nspname = 'public') THEN
    CREATE TYPE public.app_role AS ENUM ('admin', 'user');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- SECURITY DEFINER so policies can check roles without recursive RLS
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "users read own roles" ON public.user_roles;
CREATE POLICY "users read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Generic "touch updated_at" trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;


-- ---------------------------------------------------------------------
-- 2. site_settings (single row holding all site-wide settings)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name text NOT NULL DEFAULT '<MisterShah />',
  full_name text NOT NULL DEFAULT 'Muhammad Shah',
  titles text[] NOT NULL DEFAULT ARRAY['Blockchain Expert','Software Engineer','Cybersecurity Analyst','Full-Stack Developer']::text[],
  hero_bio text NOT NULL DEFAULT 'Crafting secure, scalable, and innovative digital solutions that push the boundaries of technology. Specialized in building the future of web with blockchain integration and enterprise-grade security.',
  about_heading text NOT NULL DEFAULT 'Building Tomorrow''s Digital Infrastructure',
  about_body text NOT NULL DEFAULT 'With over 3 years of experience in cutting-edge technology development, I specialize in creating secure, scalable applications that solve complex real-world problems.',
  avatar_url text,
  resume_url text,
  email text NOT NULL DEFAULT 'muhammadshah.10226@gmail.com',
  phone text DEFAULT '+923209700229',
  location text DEFAULT 'Islamabad, Pakistan',
  availability text DEFAULT 'Available 24/7',
  github_url text DEFAULT 'https://github.com/',
  linkedin_url text DEFAULT 'https://linkedin.com/',
  whatsapp_url text,
  footer_tagline text NOT NULL DEFAULT 'Building the future of web with cutting-edge technology and innovative solutions.',
  years_experience int NOT NULL DEFAULT 3,
  projects_count int NOT NULL DEFAULT 10,
  clients_count int NOT NULL DEFAULT 5,
  support text DEFAULT '24/7 Support',
  updated_at timestamptz NOT NULL DEFAULT now()
);
-- Columns added by later migrations
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS projects_columns int NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text,
  ADD COLUMN IF NOT EXISTS seo_og_image text,
  ADD COLUMN IF NOT EXISTS favicon_url text,
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS logo_text text NOT NULL DEFAULT 'MisterShah',
  ADD COLUMN IF NOT EXISTS logo_width_px integer NOT NULL DEFAULT 40,
  ADD COLUMN IF NOT EXISTS logo_show_brackets boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS theme_light jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS theme_dark  jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS navbar      jsonb NOT NULL DEFAULT '{}'::jsonb;

GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
CREATE POLICY "public read settings" ON public.site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "admin update settings" ON public.site_settings;
CREATE POLICY "admin update settings" ON public.site_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS site_settings_touch ON public.site_settings;
CREATE TRIGGER site_settings_touch BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------------------
-- 3. nav_items
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.nav_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  target text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true
);
GRANT SELECT ON public.nav_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.nav_items TO authenticated;
GRANT ALL ON public.nav_items TO service_role;
ALTER TABLE public.nav_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public read nav" ON public.nav_items;
CREATE POLICY "public read nav" ON public.nav_items FOR SELECT USING (true);
DROP POLICY IF EXISTS "admin write nav" ON public.nav_items;
CREATE POLICY "admin write nav" ON public.nav_items FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));


-- ---------------------------------------------------------------------
-- 4. skill_categories + skills
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skill_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text NOT NULL DEFAULT 'code',
  sort_order int NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.skill_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  level int NOT NULL DEFAULT 80 CHECK (level BETWEEN 0 AND 100),
  icon text DEFAULT 'code',
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.skills
  ADD COLUMN IF NOT EXISTS icon_library text NOT NULL DEFAULT 'lucide',
  ADD COLUMN IF NOT EXISTS icon_name    text;

GRANT SELECT ON public.skill_categories, public.skills TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.skill_categories, public.skills TO authenticated;
GRANT ALL ON public.skill_categories, public.skills TO service_role;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public read skill_categories" ON public.skill_categories;
CREATE POLICY "public read skill_categories" ON public.skill_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "admin write skill_categories" ON public.skill_categories;
CREATE POLICY "admin write skill_categories" ON public.skill_categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "public read skills" ON public.skills;
CREATE POLICY "public read skills" ON public.skills FOR SELECT USING (true);
DROP POLICY IF EXISTS "admin write skills" ON public.skills;
CREATE POLICY "admin write skills" ON public.skills FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));


-- ---------------------------------------------------------------------
-- 5. services
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT 'globe',
  starting_price text,
  features text[] NOT NULL DEFAULT ARRAY[]::text[],
  sort_order int NOT NULL DEFAULT 0
);
GRANT SELECT ON public.services TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.services TO authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public read services" ON public.services;
CREATE POLICY "public read services" ON public.services FOR SELECT USING (true);
DROP POLICY IF EXISTS "admin write services" ON public.services;
CREATE POLICY "admin write services" ON public.services FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));


-- ---------------------------------------------------------------------
-- 6. projects
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  url text NOT NULL,
  github_url text,
  thumbnail_url text,
  tags text[] NOT NULL DEFAULT ARRAY[]::text[],
  featured boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS long_description text;

GRANT SELECT ON public.projects TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public read projects" ON public.projects;
CREATE POLICY "public read projects" ON public.projects FOR SELECT USING (true);
DROP POLICY IF EXISTS "admin write projects" ON public.projects;
CREATE POLICY "admin write projects" ON public.projects FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));


-- ---------------------------------------------------------------------
-- 7. contact_submissions (anyone can submit, only admin can read)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  company text,
  phone text,
  services text[] NOT NULL DEFAULT ARRAY[]::text[],
  budget text,
  timeline text,
  subject text NOT NULL,
  details text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_submissions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_submissions TO authenticated;
GRANT ALL ON public.contact_submissions TO service_role;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anyone can submit" ON public.contact_submissions;
CREATE POLICY "anyone can submit" ON public.contact_submissions FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "admin read submissions" ON public.contact_submissions;
CREATE POLICY "admin read submissions" ON public.contact_submissions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "admin update submissions" ON public.contact_submissions;
CREATE POLICY "admin update submissions" ON public.contact_submissions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "admin delete submissions" ON public.contact_submissions;
CREATE POLICY "admin delete submissions" ON public.contact_submissions FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));


-- ---------------------------------------------------------------------
-- 8. Auto-grant admin to the owner email when that user is created
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user_admin()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF lower(NEW.email) = 'muhammadshah.10226@gmail.com' THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_admin
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_admin();


-- ---------------------------------------------------------------------
-- 9. about_highlights
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.about_highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT 'code',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.about_highlights TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.about_highlights TO authenticated;
GRANT ALL ON public.about_highlights TO service_role;
ALTER TABLE public.about_highlights ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read highlights" ON public.about_highlights;
CREATE POLICY "Public can read highlights" ON public.about_highlights FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins can insert highlights" ON public.about_highlights;
CREATE POLICY "Admins can insert highlights" ON public.about_highlights FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins can update highlights" ON public.about_highlights;
CREATE POLICY "Admins can update highlights" ON public.about_highlights FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "Admins can delete highlights" ON public.about_highlights;
CREATE POLICY "Admins can delete highlights" ON public.about_highlights FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
DROP TRIGGER IF EXISTS trg_about_highlights_updated_at ON public.about_highlights;
CREATE TRIGGER trg_about_highlights_updated_at BEFORE UPDATE ON public.about_highlights
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------------------
-- 10. footer_links
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.footer_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  url text NOT NULL,
  icon text NOT NULL DEFAULT 'link',
  color text NOT NULL DEFAULT 'gray',
  sort_order integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.footer_links TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.footer_links TO authenticated;
GRANT ALL ON public.footer_links TO service_role;
ALTER TABLE public.footer_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view enabled footer links" ON public.footer_links;
CREATE POLICY "Public can view enabled footer links" ON public.footer_links FOR SELECT
  TO anon, authenticated USING (enabled = true);
DROP POLICY IF EXISTS "Admins can view all footer links" ON public.footer_links;
CREATE POLICY "Admins can view all footer links" ON public.footer_links FOR SELECT
  TO authenticated USING (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can create footer links" ON public.footer_links;
CREATE POLICY "Admins can create footer links" ON public.footer_links FOR INSERT
  TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can update footer links" ON public.footer_links;
CREATE POLICY "Admins can update footer links" ON public.footer_links FOR UPDATE
  TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete footer links" ON public.footer_links;
CREATE POLICY "Admins can delete footer links" ON public.footer_links FOR DELETE
  TO authenticated USING (public.has_role(auth.uid(), 'admin'));
DROP TRIGGER IF EXISTS set_footer_links_updated_at ON public.footer_links;
CREATE TRIGGER set_footer_links_updated_at BEFORE UPDATE ON public.footer_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------------------
-- 11. page_sections (visibility + order of landing page sections)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.page_sections (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key text NOT NULL UNIQUE,
  label text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.page_sections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_sections TO authenticated;
GRANT ALL ON public.page_sections TO service_role;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view page_sections" ON public.page_sections;
CREATE POLICY "Public can view page_sections" ON public.page_sections FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage page_sections" ON public.page_sections;
CREATE POLICY "Admins manage page_sections" ON public.page_sections FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP TRIGGER IF EXISTS trg_page_sections_updated ON public.page_sections;
CREATE TRIGGER trg_page_sections_updated BEFORE UPDATE ON public.page_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------------------
-- 12. experiences
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experiences (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  organization text NOT NULL,
  logo_url text,
  location text,
  employment_type text,
  start_date text,
  end_date text,
  current boolean NOT NULL DEFAULT false,
  description text NOT NULL DEFAULT '',
  long_description text,
  tech_stack text[] NOT NULL DEFAULT '{}',
  url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.experiences TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.experiences TO authenticated;
GRANT ALL ON public.experiences TO service_role;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can view experiences" ON public.experiences;
CREATE POLICY "Public can view experiences" ON public.experiences FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage experiences" ON public.experiences;
CREATE POLICY "Admins manage experiences" ON public.experiences FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP TRIGGER IF EXISTS trg_experiences_updated ON public.experiences;
CREATE TRIGGER trg_experiences_updated BEFORE UPDATE ON public.experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------------------
-- 13. app_config (email settings etc. — admin only, never public)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_config (
  key text PRIMARY KEY,
  value text,
  is_secret boolean NOT NULL DEFAULT false,
  is_locked boolean NOT NULL DEFAULT false,
  category text NOT NULL DEFAULT 'general',
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_config TO authenticated;
GRANT ALL ON public.app_config TO service_role;
ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can read app_config" ON public.app_config;
CREATE POLICY "Admins can read app_config" ON public.app_config FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can insert app_config" ON public.app_config;
CREATE POLICY "Admins can insert app_config" ON public.app_config FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can update app_config" ON public.app_config;
CREATE POLICY "Admins can update app_config" ON public.app_config FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete unlocked app_config" ON public.app_config;
CREATE POLICY "Admins can delete unlocked app_config" ON public.app_config FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') AND is_locked = false);
DROP TRIGGER IF EXISTS app_config_set_updated_at ON public.app_config;
CREATE TRIGGER app_config_set_updated_at BEFORE UPDATE ON public.app_config
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ---------------------------------------------------------------------
-- 14. Storage: private "portfolio" bucket (images, resume, logos)
--     Files are served with long-lived signed URLs created by the admin panel.
-- ---------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio', 'portfolio', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Admins manage portfolio bucket" ON storage.objects;
CREATE POLICY "Admins manage portfolio bucket" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'portfolio' AND public.has_role(auth.uid(), 'admin'));


-- ---------------------------------------------------------------------
-- 15. Seed data (only inserted when the table is empty)
-- ---------------------------------------------------------------------
-- The admin panel can only UPDATE site_settings, so exactly one row must exist.
INSERT INTO public.site_settings (brand_name)
SELECT '<MisterShah />'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

INSERT INTO public.page_sections (key, label, enabled, sort_order) VALUES
  ('hero',       'Hero',       true, 10),
  ('about',      'About',      true, 20),
  ('skills',     'Skills',     true, 30),
  ('experience', 'Experience', true, 40),
  ('projects',   'Projects',   true, 50),
  ('services',   'Services',   true, 60)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.about_highlights (title, description, icon, sort_order)
SELECT * FROM (VALUES
  ('Full-Stack Development','Modern web applications with cutting-edge technologies','code',10),
  ('Blockchain Solutions','Smart contracts, DeFi protocols, and Web3 apps','coins',20),
  ('Cybersecurity','Enterprise security audits and penetration testing','shield',30),
  ('Cloud Architecture','Scalable cloud solutions and DevOps practices','cloud',40)
) AS v(title, description, icon, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.about_highlights);

INSERT INTO public.nav_items (label, target, sort_order, enabled)
SELECT * FROM (VALUES
  ('About',      'about',      10, true),
  ('Skills',     'skills',     20, true),
  ('Experience', 'experience', 30, true),
  ('Projects',   'projects',   40, true),
  ('Services',   'services',   50, true),
  ('Contact',    'contact',    60, true)
) AS v(label, target, sort_order, enabled)
WHERE NOT EXISTS (SELECT 1 FROM public.nav_items);


-- Email settings rows edited in Admin → Email (values filled in from the admin panel)
INSERT INTO public.app_config (key, value, is_secret, is_locked, category, description) VALUES
  ('EMAIL_PROVIDER',      'gmail',                         false, true, 'email', 'gmail | resend | none'),
  ('EMAIL_NOTIFY_TO',     'muhammadshah.10226@gmail.com',  false, true, 'email', 'Inbox that receives contact-form notifications'),
  ('GMAIL_USER_EMAIL',    'muhammadshah.10226@gmail.com',  false, true, 'email', 'Gmail address the notification is sent from'),
  ('GMAIL_CLIENT_ID',     '',                              false, true, 'email', 'Google Cloud OAuth client ID'),
  ('GMAIL_CLIENT_SECRET', '',                              true,  true, 'email', 'Google Cloud OAuth client secret'),
  ('GMAIL_REFRESH_TOKEN', '',                              true,  true, 'email', 'OAuth refresh token from OAuth Playground'),
  ('EMAIL_FROM_ADDRESS',  '',                              false, true, 'email', 'Resend: sender on your verified domain'),
  ('EMAIL_FROM_NAME',     'Muhammad Shah',                 false, true, 'email', 'Sender display name'),
  ('EMAIL_REPLY_TO',      '',                              false, true, 'email', 'Optional fixed Reply-To (default: the visitor)'),
  ('EMAIL_API_KEY',       '',                              true,  true, 'email', 'Resend API key (re_...)')
ON CONFLICT (key) DO NOTHING;


-- ---------------------------------------------------------------------
-- 16. If your admin user ALREADY existed before this script ran,
--     the trigger didn't fire for it — this line grants admin anyway.
-- ---------------------------------------------------------------------
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users
WHERE lower(email) = 'muhammadshah.10226@gmail.com'
ON CONFLICT DO NOTHING;

-- Done. You should see "Success. No rows returned".
