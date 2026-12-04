-- =====================================================================
-- Grant admin to a user by email.
-- 1) Create the user first: Dashboard → Authentication → Users → Add user
-- 2) Change the email below if needed, then run this in the SQL Editor.
-- (Not normally needed for muhammadshah.10226@gmail.com — setup.sql's
--  trigger makes that account admin automatically. Use this for any
--  other email, or as a fix if the admin panel says you're not allowed.)
-- =====================================================================

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE lower(email) = lower('muhammadshah.10226@gmail.com')
ON CONFLICT (user_id, role) DO NOTHING;

-- Check the result: should list your email with role = admin
SELECT u.email, r.role, r.created_at
FROM public.user_roles r
JOIN auth.users u ON u.id = r.user_id
ORDER BY r.created_at;
