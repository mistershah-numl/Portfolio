
-- 1) About highlight cards (Full-Stack Development, Blockchain Solutions, etc.)
CREATE TABLE public.about_highlights (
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
CREATE POLICY "Public can read highlights" ON public.about_highlights FOR SELECT USING (true);
CREATE POLICY "Admins can insert highlights" ON public.about_highlights FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can update highlights" ON public.about_highlights FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can delete highlights" ON public.about_highlights FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_about_highlights_updated_at BEFORE UPDATE ON public.about_highlights FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed defaults matching current hard-coded content
INSERT INTO public.about_highlights (title, description, icon, sort_order) VALUES
  ('Full-Stack Development','Modern web applications with cutting-edge technologies','code',10),
  ('Blockchain Solutions','Smart contracts, DeFi protocols, and Web3 apps','coins',20),
  ('Cybersecurity','Enterprise security audits and penetration testing','shield',30),
  ('Cloud Architecture','Scalable cloud solutions and DevOps practices','cloud',40);

-- 2) projects-per-row setting
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS projects_columns int NOT NULL DEFAULT 3;
