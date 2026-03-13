-- 1. Remove the public SELECT policy on profiles that exposes wallet_address
DROP POLICY "Public can read basic profile info" ON public.profiles;

-- 2. Fix the self-referential WITH CHECK on offers policy
DROP POLICY "Sellers can respond to offers" ON public.offers;

CREATE POLICY "Sellers can respond to offers"
ON public.offers
FOR UPDATE
TO authenticated
USING (
  (status = 'pending') AND
  (EXISTS (
    SELECT 1 FROM listings
    WHERE listings.id = offers.listing_id AND listings.seller_id = auth.uid()
  ))
)
WITH CHECK (
  status IN ('accepted', 'rejected')
);