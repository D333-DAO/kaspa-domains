
-- Fix: Restrict profiles SELECT to owner only; public lookups use public_profiles view
DROP POLICY IF EXISTS "Public profile fields viewable by everyone" ON public.profiles;

CREATE POLICY "Owner reads own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
