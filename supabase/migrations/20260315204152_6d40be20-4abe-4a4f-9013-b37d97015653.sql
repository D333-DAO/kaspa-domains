
DROP POLICY "Sellers can respond to offers" ON public.offers;

CREATE POLICY "Sellers can respond to offers"
ON public.offers
FOR UPDATE
TO authenticated
USING (
  (status = 'pending'::text)
  AND EXISTS (
    SELECT 1 FROM listings
    WHERE listings.id = offers.listing_id
      AND listings.seller_id = auth.uid()
  )
)
WITH CHECK (
  (status = ANY (ARRAY['accepted'::text, 'rejected'::text]))
  AND amount = (SELECT o.amount FROM offers o WHERE o.id = offers.id)
  AND currency = (SELECT o.currency FROM offers o WHERE o.id = offers.id)
  AND offerer_id = (SELECT o.offerer_id FROM offers o WHERE o.id = offers.id)
  AND domain_id = (SELECT o.domain_id FROM offers o WHERE o.id = offers.id)
  AND listing_id = (SELECT o.listing_id FROM offers o WHERE o.id = offers.id)
);
