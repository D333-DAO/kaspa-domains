-- Drop the existing policy
DROP POLICY "Sellers can respond to offers" ON public.offers;

-- Recreate with immutability checks via the guard_offer_update trigger
-- The trigger already prevents changes to amount, offerer_id, domain_id, listing_id, currency
-- But the RLS WITH CHECK should also restrict to only status changes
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
  (status = ANY (ARRAY['accepted', 'rejected']))
  AND amount = amount
  AND currency = currency
  AND offerer_id = offerer_id
  AND domain_id = domain_id
  AND listing_id = listing_id
  AND message IS NOT DISTINCT FROM message
);