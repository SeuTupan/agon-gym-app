-- Promote the primary AGÔN admin account after signup & migrations.
-- Replace <ADMIN_EMAIL> with your account email (or run your local gitignored supabase/seed_admin.local.sql).
UPDATE public.profiles p
SET role = 'admin'
FROM auth.users u
WHERE p.id = u.id
  AND lower(u.email) = lower('<ADMIN_EMAIL>');
