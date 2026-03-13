
DROP POLICY "Offerers can update own offers" ON public.offers;

-- Offerers can only cancel their own pending offers
CREATE POLICY "Offerers can cancel own offers" ON public.offers
FOR UPDATE
TO authenticated
USING (auth.uid() = offerer_id AND status = 'pending')
WITH CHECK (auth.uid() = offerer_id AND status = 'cancelled');

-- Listing owners (sellers) can accept or reject pending offers
CREATE POLICY "Sellers can respond to offers" ON public.offers
FOR UPDATE
TO authenticated
USING (
  status = 'pending' AND
  EXISTS (
    SELECT 1 FROM public.listings
    WHERE listings.id = offers.listing_id
    AND listings.seller_id = auth.uid()
  )
)
WITH CHECK (
  status IN ('accepted', 'rejected')
);
