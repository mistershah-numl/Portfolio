-- =====================================================================
-- UPGRADE: awards, research (publications & thesis), hero carousel,
--          documents, editable section headings
-- Run in Supabase → SQL Editor. Safe to run more than once.
-- Only ADDS tables / columns / rows. Never deletes or overwrites your data.
-- =====================================================================

BEGIN;

-- ---------- 1. Awards & certifications ----------
CREATE TABLE IF NOT EXISTS public.awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  issuer text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Award',
  date_label text,
  description text NOT NULL DEFAULT '',
  image_url text,
  url text,
  documents jsonb NOT NULL DEFAULT '[]'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- 2. Hero background carousel ----------
CREATE TABLE IF NOT EXISTS public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  light_image_url text,
  caption text,
  focus text NOT NULL DEFAULT 'center',
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- 2b. Publications & thesis ----------
CREATE TABLE IF NOT EXISTS public.publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'Publication',
  title text NOT NULL,
  authors text NOT NULL DEFAULT '',
  venue text NOT NULL DEFAULT '',
  date_label text,
  status text,
  supervisor text,
  abstract text NOT NULL DEFAULT '',
  keywords text[] NOT NULL DEFAULT '{}',
  url text,
  documents jsonb NOT NULL DEFAULT '[]'::jsonb,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- 3. New columns on existing tables ----------
ALTER TABLE public.experiences   ADD COLUMN IF NOT EXISTS documents jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.projects      ADD COLUMN IF NOT EXISTS documents jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS hero_config jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.page_sections
  ADD COLUMN IF NOT EXISTS eyebrow text,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS highlight text,
  ADD COLUMN IF NOT EXISTS subtitle text;

-- ---------- 4. Permissions ----------
GRANT SELECT ON public.awards, public.publications, public.hero_slides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.awards, public.publications, public.hero_slides TO authenticated;
GRANT ALL ON public.awards, public.publications, public.hero_slides TO service_role;

-- ---------- 5. Security: visitors read visible rows, only admin changes anything ----------
ALTER TABLE public.awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read awards" ON public.awards;
CREATE POLICY "public read awards" ON public.awards FOR SELECT TO anon, authenticated USING (enabled);
DROP POLICY IF EXISTS "admin manage awards" ON public.awards;
CREATE POLICY "admin manage awards" ON public.awards FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "public read publications" ON public.publications;
CREATE POLICY "public read publications" ON public.publications FOR SELECT TO anon, authenticated USING (enabled);
DROP POLICY IF EXISTS "admin manage publications" ON public.publications;
CREATE POLICY "admin manage publications" ON public.publications FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "public read hero_slides" ON public.hero_slides;
CREATE POLICY "public read hero_slides" ON public.hero_slides FOR SELECT TO anon, authenticated USING (enabled);
DROP POLICY IF EXISTS "admin manage hero_slides" ON public.hero_slides;
CREATE POLICY "admin manage hero_slides" ON public.hero_slides FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP TRIGGER IF EXISTS trg_awards_updated ON public.awards;
CREATE TRIGGER trg_awards_updated BEFORE UPDATE ON public.awards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_publications_updated ON public.publications;
CREATE TRIGGER trg_publications_updated BEFORE UPDATE ON public.publications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_hero_slides_updated ON public.hero_slides;
CREATE TRIGGER trg_hero_slides_updated BEFORE UPDATE ON public.hero_slides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------- 6. Make the new sections controllable from Admin → Page sections ----------
INSERT INTO public.page_sections (key, label, enabled, sort_order) VALUES
  ('research', 'Research & thesis',      true, 33),
  ('awards',  'Awards & certifications', true, 35),
  ('contact', 'Contact banner',          true, 70)
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.nav_items (label, target, sort_order, enabled)
SELECT 'Awards', 'awards', 25, true
WHERE NOT EXISTS (SELECT 1 FROM public.nav_items WHERE target = 'awards');
INSERT INTO public.nav_items (label, target, sort_order, enabled)
SELECT 'Research', 'research', 22, true
WHERE NOT EXISTS (SELECT 1 FROM public.nav_items WHERE target = 'research');

-- ---------- 7. Starter awards, taken from your résumé (only if the table is empty) ----------
INSERT INTO public.awards (title, issuer, category, date_label, description, featured, sort_order)
SELECT * FROM (VALUES
  ('Mitacs Globalink Research Internship', 'Mitacs, Canada', 'Award', '2026',
   'Fully funded research placement in Canada, hosted at the Université du Québec à Chicoutimi (UQAC).', true, 10),
  ('Prime Minister''s Youth Laptop Scheme', 'Government of Pakistan', 'Award', '2025',
   'Merit-based national award.', true, 20),
  ('Google Cybersecurity Professional Certificate', 'Google', 'Certification', 'Nov 2025', '', true, 30),
  ('Ethical Hacking Essentials (EHE)', 'EC-Council', 'Certification', 'Jun 2025', '', false, 40),
  ('Ethical Hacking Specialization', 'LearnKarts', 'Certification', 'Jun 2025',
   'Includes Advanced Ethical Hacking & Cybersecurity.', false, 50),
  ('DDoS Attacks and Defenses', 'University of Colorado', 'Certification', 'Jun 2025', '', false, 60),
  ('Meta Front-End Developer', 'Meta', 'Certification', '2023 – 2025', 'Includes Version Control.', false, 70),
  ('Full Stack Developer', 'NAVTTC Pakistan', 'Certification', 'Dec 2024', '', false, 80)
) AS v(title, issuer, category, date_label, description, featured, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.awards);

-- ---------- 8. Publication & thesis, taken from your résumé (only if the table is empty) ----------
INSERT INTO public.publications (type, title, authors, venue, date_label, status, supervisor, abstract, keywords, sort_order)
SELECT * FROM (VALUES
  ('Publication',
   'Enterprise Sampling, Web Scraping Pipelines, and Contact Data Acquisition in Organizational Research',
   'M. Shah, M. Ertz, H. Zarea, F. Hammerer', '', '2026', 'Manuscript ready for submission', NULL::text,
   'A pipeline that collects company records from the Quebec Enterprise Register (REQ), adds open-source (OSINT) data, and uses an LLM only as a fallback when structured sources come up empty. Filtering and validation rules make its choices about sources and records explicit and repeatable.',
   ARRAY['OSINT','Data pipelines','LLM','Python']::text[], 10),
  ('Thesis',
   'AffidBlock: Blockchain Affidavit Issuance & Verification',
   'Muhammad Shah', 'Final year project, BS Computer Science, National University of Modern Languages (NUML)',
   'Sep 2024 – Dec 2025', 'Completed', 'Mehwish Sabih, Assistant Professor',
   'Each issued affidavit is recorded on Ethereum through Solidity smart contracts and carries a QR code. Anyone can scan it to check the document against the chain, which makes forged or altered affidavits easy to detect.',
   ARRAY['Solidity','Ethereum','Hardhat','Next.js','MongoDB']::text[], 20)
) AS v(type, title, authors, venue, date_label, status, supervisor, abstract, keywords, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.publications);

COMMIT;

-- Tell the API about the new tables right away
NOTIFY pgrst, 'reload schema';

-- Check: should say 8 awards and 2 publications
SELECT (SELECT count(*) FROM public.awards) AS awards, (SELECT count(*) FROM public.publications) AS publications;
