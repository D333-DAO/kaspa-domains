
DROP POLICY "Sellers can create listings" ON public.listings;

CREATE POLICY "Sellers can create listings" ON public.listings
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = seller_id AND
  EXISTS (
    SELECT 1 FROM public.domains
    WHERE id = domain_id
    AND owner_id = auth.uid()
  )
);
