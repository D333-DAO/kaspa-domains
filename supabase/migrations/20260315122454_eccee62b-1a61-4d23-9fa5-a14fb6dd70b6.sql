
DROP POLICY "Sellers can respond to offers" ON public.offers;

CREATE POLICY "Sellers can respond to offers"
ON public.offers
FOR UPDATE
TO authenticated
USING (
  (status = 'pending'::text) AND
  (EXISTS (
    SELECT 1 FROM listings
    WHERE listings.id = offers.listing_id AND listings.seller_id = auth.uid()
  ))
)
WITH CHECK (
  (status = ANY (ARRAY['accepted'::text, 'rejected'::text])) AND
  (amount = amount) AND
  (currency = currency) AND
  (offerer_id = offerer_id) AND
  (domain_id = domain_id) AND
  (listing_id = listing_id)
);
