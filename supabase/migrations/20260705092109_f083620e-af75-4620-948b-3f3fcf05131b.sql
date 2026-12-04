
-- Branding, theme, navbar
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS logo_text text NOT NULL DEFAULT 'MisterShah',
  ADD COLUMN IF NOT EXISTS logo_width_px integer NOT NULL DEFAULT 40,
  ADD COLUMN IF NOT EXISTS logo_show_brackets boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS theme_light jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS theme_dark  jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS navbar      jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Skill icons
ALTER TABLE public.skills
  ADD COLUMN IF NOT EXISTS icon_library text NOT NULL DEFAULT 'lucide',
  ADD COLUMN IF NOT EXISTS icon_name    text;
