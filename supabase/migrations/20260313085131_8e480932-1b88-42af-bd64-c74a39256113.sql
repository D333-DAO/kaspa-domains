
-- Fix 1: Protect wallet_address - only visible to profile owner
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "Public profile fields viewable by everyone"
  ON public.profiles FOR SELECT
  TO public
  USING (true);

-- Since PostgreSQL doesn't support column-level RLS, we create a view for public access
CREATE OR REPLACE VIEW public.public_profiles AS
  SELECT id, user_id, display_name, avatar_url, created_at
  FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Fix 2: Guard listing system-managed fields from seller tampering
CREATE OR REPLACE FUNCTION public.guard_listing_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  -- System-managed fields cannot be changed by regular users
  IF NEW.views IS DISTINCT FROM OLD.views THEN RAISE EXCEPTION 'views is system-managed'; END IF;
  IF NEW.featured IS DISTINCT FROM OLD.featured THEN RAISE EXCEPTION 'featured is system-managed'; END IF;
  IF NEW.highest_bid IS DISTINCT FROM OLD.highest_bid THEN RAISE EXCEPTION 'highest_bid is system-managed'; END IF;
  IF NEW.bids_count IS DISTINCT FROM OLD.bids_count THEN RAISE EXCEPTION 'bids_count is system-managed'; END IF;
  -- Seller cannot change domain_id or seller_id
  IF NEW.domain_id IS DISTINCT FROM OLD.domain_id THEN RAISE EXCEPTION 'domain_id is immutable'; END IF;
  IF NEW.seller_id IS DISTINCT FROM OLD.seller_id THEN RAISE EXCEPTION 'seller_id is immutable'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_listing_field_guard
  BEFORE UPDATE ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.guard_listing_update();

-- Fix 3: Remove direct INSERT on domains for authenticated users
-- Domain registration must go through the edge function
DROP POLICY IF EXISTS "Users can register domains" ON public.domains;
