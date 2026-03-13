-- 1. Set the view to security_invoker so it respects caller's RLS
ALTER VIEW public.public_profiles SET (security_invoker = on);

-- 2. Add a public SELECT policy on profiles for the columns exposed by the view
-- This allows anyone to read basic public identity info
CREATE POLICY "Public can read basic profile info"
ON public.profiles
FOR SELECT
TO public
USING (true);