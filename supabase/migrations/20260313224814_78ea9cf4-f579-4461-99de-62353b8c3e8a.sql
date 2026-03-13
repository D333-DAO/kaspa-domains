-- Make the view use the caller's permissions (security invoker)
-- so it respects RLS on the underlying profiles table
ALTER VIEW public.public_profiles SET (security_invoker = on);