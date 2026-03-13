-- Revert: public_profiles view should use security_definer (default)
-- so it can expose public identity fields to anyone while the
-- underlying profiles table remains locked down via RLS.
ALTER VIEW public.public_profiles SET (security_invoker = off);