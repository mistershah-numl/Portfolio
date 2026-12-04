-- =====================================================================
-- Email settings for the contact form (run once in Supabase → SQL Editor).
-- Creates the rows that Admin → Email edits. Safe to re-run: existing
-- values are never overwritten.
-- After running, fill in the empty values from the admin panel.
-- =====================================================================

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

-- Check: should list 10 rows
SELECT key, CASE WHEN is_secret AND coalesce(value, '') <> '' THEN '••••••' ELSE value END AS value
FROM public.app_config WHERE category = 'email' ORDER BY key;
