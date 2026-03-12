
-- Drop FK constraints that reference auth.users so we can seed marketplace data
ALTER TABLE public.domains DROP CONSTRAINT IF EXISTS domains_owner_id_fkey;
ALTER TABLE public.listings DROP CONSTRAINT IF EXISTS listings_seller_id_fkey;
ALTER TABLE public.transactions DROP CONSTRAINT IF EXISTS transactions_buyer_id_fkey;
ALTER TABLE public.transactions DROP CONSTRAINT IF EXISTS transactions_seller_id_fkey;
ALTER TABLE public.offers DROP CONSTRAINT IF EXISTS offers_offerer_id_fkey;
