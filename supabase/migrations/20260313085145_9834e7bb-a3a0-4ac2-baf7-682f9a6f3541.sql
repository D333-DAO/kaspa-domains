
-- Fix the security definer view issue
ALTER VIEW public.public_profiles SET (security_invoker = on);
