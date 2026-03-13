
DROP POLICY "Buyers can create transactions" ON public.transactions;

CREATE POLICY "Buyers can create transactions" ON public.transactions
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = buyer_id AND status = 'pending'
);
